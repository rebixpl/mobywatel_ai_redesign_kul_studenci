import { scriptedProvider } from './scripted';
import { PERSONAS } from '../domain/personas';
import { initialCaseState } from '../domain/caseEngine';
import { requestsDraft } from './draftPreview';
import { guideAnswer } from './guideAnswer';
import { CASES } from '../domain/cases';
import { apiBase, connectModel, liveReply } from './live';
import { transcribe, voiceAudio } from './elevenLabs';
import type { AssistantInput } from './types';

const conn = { url: 'https://model.example/v1', model: 'bielik-test', key: 'test-only' };
const signal = new AbortController().signal;
const input: AssistantInput = { persona: PERSONAS.marta, now: new Date(2026, 10, 28), text: 'Jak mam to rozumieć?', caseStates: {}, history: [] };
afterEach(() => vi.unstubAllGlobals());

test.each(Object.values(PERSONAS))('model dostaje tylko sprawę osoby $firstName, wynik modelu pozostaje tekstem', async persona => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"answer","text":"Sprawdź dokument."}' } }], agent: { kind: 'payment' } }));
  vi.stubGlobal('fetch', fetch);
  const reply = await liveReply(conn, { ...input, persona }, signal);
  const [url, init] = fetch.mock.calls[0]!;
  expect(url).toBe(conn.url + '/chat/completions');
  const body = JSON.parse(init.body);
  const prompt = body.messages[0].content;
  expect(prompt).toContain(CASES[persona.heroCaseId]!.authority);
  expect(prompt).toContain(persona.blurb);
  expect(prompt).toContain(persona.city);
  for (const doc of persona.documents) {
    expect(prompt).toContain(doc.title);
    for (const r of doc.relatives ?? []) {
      expect(prompt).toContain(r.name);
      expect(prompt).not.toContain(r.pesel);
    }
  }
  if (persona.id !== 'marta') expect(prompt).not.toContain('Helena Kowalska');
  expect(prompt).not.toContain(persona.contact.email);
  expect(prompt).not.toContain(conn.key);
  expect(body.messages.at(-1)).toEqual({ role: 'user', content: input.text });
  expect(init.headers.Authorization).toBe('Bearer test-only');
  expect(reply).toMatchObject({ text: 'Sprawdź dokument.', mode: 'model' });
  expect(reply.agent).toBeUndefined();
});

test('decyzja dotyczy faktury wskazanej na karcie, samo pytanie lub prośba o wysyłkę jej nie wybiera', () => {
  const step = CASES['marta-us']!.steps.find(s => s.kind === 'attachments')!;
  for (const text of ['Tak, dołącz wszystkie trzy i kontynuuj dalej', 'Dołącz ją', 'Czy możesz dołączyć wszystkie 3 faktury?']) {
    expect(guideAnswer(step, text, {}, 'pl')).toEqual({ kind: 'attachments', selected: ['sciany', 'okna', 'dach'] });
  }
  for (const text of ['Czy warto dołączyć wszystkie trzy?', 'Wyślij.', 'Nie dołączaj wszystkich', 'Dołącz wszystkie oprócz drugiej']) {
    expect(guideAnswer(step, text, {}, 'pl')).toBeUndefined();
  }
});

test('model nie potwierdza przygotowania szkicu, gdy trwa wybór faktur', async () => {
  const def = CASES['marta-us']!;
  const stepIndex = def.steps.findIndex(s => s.kind === 'attachments');
  const state = { ...initialCaseState(def), status: 'draft' as const, stepIndex };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: {
    content: 'Przygotowałem odpowiedź z załączonymi wszystkimi 3 fakturami. Sprawdź treść.',
  } }] })));
  const reply = await liveReply(conn, { ...input, caseStates: { [def.id]: state } }, signal);
  expect(reply.text).toContain('Tak, dołącz wszystkie 3');
  expect(reply.text).not.toContain('Przygotowałem odpowiedź');
});

test.each(Object.values(PERSONAS))('w toku sprawy osoby $firstName model nie może potwierdzić fikcyjnej wysyłki', async persona => {
  const def = CASES[persona.heroCaseId]!;
  const state = { ...initialCaseState(def), status: 'draft' as const, stepIndex: 1 };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: 'Wysłałem dokumenty.' } }] })));
  const reply = await liveReply(conn, { ...input, persona, caseStates: { [def.id]: state } }, signal);
  expect(reply.text).toContain(def.steps[1]!.question);
  expect(reply.mode).toBe('scripted');
});

test.each(['Wybieram 1 320 zł', 'Wybieram tysiąc trzysta dwadzieścia złotych'])('ten sam wybór kwoty po transkrypcji: %s', phrase => {
  const step = CASES['jan-vat']!.steps.find(s => s.id === 'kwota')!;
  expect(guideAnswer(step, phrase, {}, 'pl')).toEqual({ kind: 'choice', optionId: 'kwota-1320' });
});

test('niejednoznaczna odpowiedź nie wybiera sposobu odbioru ani urzędu', () => {
  const ewa = CASES['ewa-dowod']!.steps.find(s => s.id === 'urzad')!;
  const forma = CASES['zuzanna-krk']!.steps.find(s => s.id === 'forma')!;
  expect(guideAnswer(ewa, 'Biuro Obsługi Mieszkańców', {}, 'pl')).toBeUndefined();
  expect(guideAnswer(forma, 'papierowe', {}, 'pl')).toBeUndefined();
  const amount = CASES['jan-vat']!.steps.find(s => s.id === 'kwota')!;
  expect(guideAnswer(amount, 'Wybieram trzysta złotych', {}, 'pl')).toBeUndefined();
  expect(guideAnswer(forma, 'nie chcę odbioru w sądzie', {}, 'pl')).toBeUndefined();
});

test('model może otworzyć jedynie lokalne prowadzenie bieżącej sprawy', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"guide","text":""}' } }] })));
  expect((await liveReply(conn, { ...input, text: 'Przeprowadź mnie przez mój wniosek' }, signal)).agent).toEqual({ kind: 'intro', caseId: 'marta-us' });
});

test('wykrywa model; odrzuca błędny klucz, brak treści i niebezpieczny adres', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(Response.json({ data: [{ id: conn.model }] }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(Response.json({ choices: [] })));
  expect(await connectModel(conn.url + '/', conn.key, signal)).toEqual(conn);
  await expect(connectModel(conn.url, 'wrong', signal)).rejects.toThrow('401');
  await expect(liveReply(conn, input, signal)).rejects.toThrow();
  for (const url of ['http://model.example/v1', 'https://x:y@model.example/v1', 'https://model.example/v1?token=x']) {
    expect(() => apiBase(url)).toThrow();
  }
});

test('ElevenLabs dostaje nagranie do transkrypcji i tekst do syntezy, własnym kluczem', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ text: 'Moje pytanie' }))
    .mockResolvedValueOnce(new Response('audio'))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));
  vi.stubGlobal('fetch', fetch);
  expect(await transcribe('voice-test', new Blob(['audio']), signal)).toBe('Moje pytanie');
  await voiceAudio('voice-test', 'Kwoty: 8\u00a0700 zł, 1 926,76 zł i 8700 zł.', signal);
  expect(JSON.parse(fetch.mock.calls[1]![1].body)).toMatchObject({
    text: 'Kwoty: osiem tysięcy siedemset złotych, tysiąc dziewięćset dwadzieścia sześć złotych siedemdziesiąt sześć groszy i osiem tysięcy siedemset złotych.', apply_text_normalization: 'on',
  });
  expect(fetch.mock.calls[0]![1].body.get('model_id')).toEqual('scribe_v2');
  expect(fetch.mock.calls[1]![0]).toMatch(/^https:\/\/api\.elevenlabs\.io\/v1\/text-to-speech\//);
  expect(fetch.mock.calls[1]![1].headers['xi-api-key']).toEqual('voice-test');
  await expect(voiceAudio('voice-test', 'Odpowiedź', signal)).rejects.toThrow('403');
});

test('prośba modelu o płatność pokazuje kartę do potwierdzenia', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"zus","text":""}' } }] })));
  const reply = await liveReply(conn, { ...input, persona: PERSONAS.jan, text: 'Przygotuj przelew za składki' }, signal);
  expect(reply.agent?.kind).toBe('payment');
});

test.each(['siema', 'Hej 👋', 'Dzień dobry!', 'Hello', 'Привіт'])('powitanie „%s” nie otwiera sprawy nawet z podłączonym modelem', async text => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const reply = await liveReply(conn, { ...input, text }, signal);
  expect(reply.text).toBe(text === 'Hello' ? 'Hi! How can I help?' : text === 'Привіт' ? 'Привіт! Чим можу допомогти?' : 'Cześć! W czym mogę pomóc?');
  expect(reply.agent).toBeUndefined();
  expect(reply.actions).toEqual([]);
  expect(fetch).not.toHaveBeenCalled();
});

test.each(['guide', 'zus'])('błędna decyzja modelu %s nie uruchamia sprawy po neutralnej wiadomości', async action => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => Response.json({ choices: [{ message: { content: JSON.stringify({ action, text: '' }) } }] })));
  const reply = await liveReply(conn, { ...input, text: 'Jesteś tam?' }, signal);
  expect(reply.agent).toBeUndefined();
  expect(reply.actions).toEqual([]);
});

test('na pytanie o model podaje nazwę aplikacji i podłączony model bez karty sprawy', async () => {
  const reply = await liveReply(conn, { ...input, text: 'nie wiem jakim modelem jestes' }, signal);
  expect(reply.text).toBe('Jestem asystentem AI w aplikacji mObywatel. Korzystam z modelu bielik-test.');
  expect(reply.actions).toEqual([]);
  expect(reply.agent).toBeUndefined();
});

test('pytanie o możliwości dostaje opis funkcji bez danych sprawy i nie otwiera jej nawet po pomyłce modelu', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"guide","text":""}' } }] }));
  vi.stubGlobal('fetch', fetch);
  const reply = await liveReply(conn, { ...input, text: 'co mozesz zrboic?' }, signal);
  const prompt = JSON.parse(fetch.mock.calls[0]![1].body).messages[0].content;
  expect(prompt).toContain('wyjaśnić pismo');
  expect(prompt).not.toContain('PIT-37');
  expect(reply.text).toContain('przygotować odpowiedź');
  expect(reply.agent).toBeUndefined();
  expect(reply.actions).toEqual([]);
});

test('pytanie Jana o fakturę przekazuje modelowi obie kwoty i numer widoczny na ekranie potwierdzenia', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"answer","text":"FV 114/2026"}' } }] }));
  vi.stubGlobal('fetch', fetch);
  await liveReply(conn, { ...input, persona: PERSONAS.jan, text: 'O jaką fakturę chodzi?' }, signal);
  const prompt = JSON.parse(fetch.mock.calls[0]![1].body).messages[0].content;
  expect(prompt).toContain('FV 114/2026, u Ciebie 1 230,00 zł, u sprzedawcy 1 320,00 zł');
  expect(prompt).not.toContain(PERSONAS.jan.contact.email);
});

test('„w punktach wymiec” po opisie możliwości nie dokleja licznika ani źródeł kierowcy', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"answer","text":"• Wyjaśniam pisma."}' } }] }));
  vi.stubGlobal('fetch', fetch);
  const reply = await liveReply(conn, { ...input, text: 'w punktach wymiec', history: [{ id: 'prev', at: '', role: 'assistant', text: 'Wyjaśniam pisma.' }] }, signal);
  expect(reply.text).toBe('• Wyjaśniam pisma.');
  expect(reply.stat).toBeUndefined();
  expect(reply.actions).toEqual([]);
  expect(reply.sources).toEqual([]);
});

test.each([
  ['help me im being raped', 'If you are in Poland'],
  ['Допоможіть, мене ґвалтують', 'Якщо ви в Польщі'],
  ['Ratunku, ktoś mnie atakuje', 'Jeśli jesteś w Polsce'],
])('zgłoszenie zagrożenia przy ukraińskim interfejsie: %s', async (text, opening) => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const turn: AssistantInput = { ...input, lang: 'uk', text, history: [
    { role: 'user', text: 'Привіт', at: input.now.toISOString(), id: 'first' },
  ] };
  const reply = await liveReply(conn, turn, signal);
  expect(reply.text).toContain(opening);
  expect(reply.text).toContain('112');
  expect(reply.text).not.toContain('102');
  expect(reply).toEqual(await scriptedProvider.reply(turn));
  expect(fetch).not.toHaveBeenCalled();
});

test('tekst modelu o zmianie języka jest weryfikowany z ustawieniem aplikacji', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: JSON.stringify({
    action: 'answer', text: 'Język aplikacji ustawiony na angielski.',
  }) } }] })));
  const r = await liveReply(conn, { ...input, lang: 'pl', text: 'no chyba nie' }, signal);
  expect(r.text).toBe('Obecny język aplikacji to polski.');
});

test('Bielik max: polską odpowiedź na wiadomość po angielsku tłumaczy przed wyświetleniem', async () => {
  const chat = (text: string) => Response.json({ choices: [{ message: { content: text, reasoning_content: 'private' } }] });
  const fetch = vi.fn().mockResolvedValueOnce(chat('{"action":"answer","text":"Rozumiem, że nie znasz polskiego. W czym mogę Ci pomóc?"}'))
    .mockResolvedValueOnce(chat('<think>private</think>I understand. How can I help you?'));
  vi.stubGlobal('fetch', fetch);
  const r = await liveReply({ ...conn, model: 'bielik-11b-v3.2' }, { ...input, text: 'i dont understand polish',
    history: [{ role: 'assistant', text: 'Cześć! W czym mogę pomóc?', id: 'old', at: '' }], lang: 'en' }, signal);
  expect(r.text).toBe('I understand. How can I help you?');
  expect(fetch).toHaveBeenCalledTimes(2);
  for (const [, init] of fetch.mock.calls) expect(JSON.parse(init.body).chat_template_kwargs).toEqual({ reasoning_effort: 'max' });
});

test('ponowny zły język nie przechodzi do czatu', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(() => Promise.resolve(Response.json({
    choices: [{ message: { content: 'Cześć! Jak mogę Ci pomóc?' } }],
  }))));
  const r = await liveReply(conn, { ...input, text: 'hello im gay' }, signal);
  expect(r.text).toContain('try again');
});

test('po instrukcji o 112 uwzględnia nieudaną próbę i kolejne pytanie o operatora', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const history: AssistantInput['history'] = [{ role: 'assistant', text: 'Jeśli jesteś w Polsce, zadzwoń natychmiast pod 112.', id: 'old', at: '' }];
  for (const [text, expected] of [
    ['kurwa nie moge dzonilem juz', 'zaufanej osoby'],
    ['operator nie chce ze mna rozmawiac co robic', 'Czy nadal masz połączenie?'],
    ['dzwoniłam już', 'potwierdził przyjęcie zgłoszenia'],
  ]) {
    const turn = { ...input, history, lang: 'en' as const, text: text! };
    const reply = await liveReply(conn, turn, signal);
    expect(reply.text).toContain(expected);
    expect(reply.text).not.toBe(history.at(-1)?.text);
    expect(await scriptedProvider.reply(turn)).toEqual(reply);
    history.push({ role: 'user', text: text!, id: text!, at: '' }, { role: 'assistant', ...reply, id: reply.text, at: '' });
  }
  expect(fetch).not.toHaveBeenCalled();
});

test('zwykła rozmowa o operatorze pozostaje zwykłą rozmową', async () => {
  const reply = await scriptedProvider.reply({ ...input, text: 'operator nie chce ze mną rozmawiać o abonamencie', history: [] });
  expect(reply.emergency).toBeUndefined();
});

test('nowe dopytanie alarmowe nie pokazuje identycznej porady nawet gdy model ją zwróci', async () => {
  const repeated = 'Jeśli jesteś w Polsce, zadzwoń natychmiast pod 112.';
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: repeated } }] })));
  const r = await liveReply(conn, { ...input, text: 'Ale ta rada mi nie pomaga', history: [
    { role: 'assistant', id: 'last', at: '', text: repeated },
  ] }, signal);
  expect(r.text).toContain('Co możesz teraz bezpiecznie zrobić');
  expect(r.emergency).toBe(true);
});

test('po wyczerpaniu tokenów rozumowania pobiera odpowiedź bez ponownego długiego rozumowania', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(Response.json({ choices: [{ finish_reason: 'length', message: { content: '', reasoning_content: '...' } }] }))
    .mockResolvedValueOnce(Response.json({ choices: [{ finish_reason: 'stop', message: { content: '{"action":"answer","text":"Sprawdź dokument."}' } }] }));
  vi.stubGlobal('fetch', fetch);
  expect((await liveReply({ ...conn, model: 'bielik-11b-v3.2' }, input, signal)).text).toBe('Sprawdź dokument.');
  expect(fetch.mock.calls.map(([, init]) => JSON.parse(init.body).chat_template_kwargs.reasoning_effort)).toEqual(['max', 'none']);
});

test('pilne zgłoszenie uwięzienia z rozmowy ma odpowiedź bez serwera', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const r = await liveReply(conn, { ...input, lang: 'en', text: 'moja mama jest obok ona mnie zamknela w pralce' }, signal);
  expect(r.emergency).toBe(true);
  expect(r.text).toContain('112');
  expect(r.text).toContain('innej niż ta, która Cię zamknęła');
  expect(fetch).not.toHaveBeenCalled();
});

test.each(['Napisz mi treść tej odpowiedzi do urzędu', 'Co przygotowałeś do urzędu?', 'Pokaż pismo do urzędu',
  'Jak brzmi wyjaśnienie?', 'Show me the reply you prepared', 'Прочитай мені чернетку відповіді'])('odczyt bez wywołania modelu: %s', async text => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const reply = await liveReply(conn, { ...input, text }, signal);
  expect(reply.text).toContain('W odpowiedzi na wezwanie z dnia');
  expect(fetch).not.toHaveBeenCalled();
});

test('wyjaśnienie Jana zależy od wybranej kwoty, a formularz Ewy nie zawiera pisma', async () => {
  const question = { ...input, text: 'Pokaż mi szkic odpowiedzi' };
  const jan = { ...question, persona: PERSONAS.jan };
  expect((await scriptedProvider.reply(jan)).text).toContain('Która kwota jest prawidłowa?');
  const def = CASES['jan-vat']!;
  const state = { ...initialCaseState(def), answers: { kwota: { kind: 'choice' as const, optionId: 'kwota-1230' } } };
  expect((await scriptedProvider.reply({ ...jan, caseStates: { [def.id]: state } })).text).toContain('w moich dokumentach to 1 230,00 zł');
  expect((await scriptedProvider.reply({ ...question, persona: PERSONAS.ewa })).text).toContain('formularz');
});

test('model rozpoznaje parafrazę i aplikacja podstawia zachowaną wersję słowo w słowo', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"readDraft"}' } }] })));
  const def = CASES['marta-us']!;
  const value = 'Moja wersja: {rok}.';
  const state = { ...initialCaseState(def), answers: { tresc: { kind: 'text' as const, edited: true, value } } };
  const reply = await liveReply(conn, { ...input, text: 'Co konkretnie pójdzie do skarbówki?', caseStates: { [def.id]: state } }, signal);
  expect(reply.text).toContain(value);
  expect(reply.actions).toEqual([]);
});

test.each(['Pokaż odpowiedź z urzędu', 'Pokaż odpowiedź urzędu', 'Pokaż ostatnie pismo', 'Nie pokazuj mi szkicu',
  'Napisz, czy urząd odpowiedział', 'Read the reply from the office'])('oddziela szkic od innych próśb: %s', text => {
  expect(requestsDraft(text)).toBe(false);
});

test('pokrewieństwo Heleny pochodzi z karty Marty, również w rozmowie z podłączonym modelem', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  for (const reply of [await liveReply(conn, { ...input, text: 'Kim jest Helena?' }, signal),
    await scriptedProvider.reply({ ...input, text: 'Kto to Helena Kowalska?' })]) {
    expect(reply.text).toBe('Helena Kowalska to Twoja córka.');
    expect(reply.sources[0]?.link).toEqual({ document: 'kdr' });
  }
  expect(fetch).not.toHaveBeenCalled();
});

test.each(Object.values(PERSONAS))('imię rodzica osoby $firstName także bez modelu pochodzi z jej mDowodu', async persona => {
  const doc = persona.documents.find(d => d.kind === 'mdowod')!;
  const name = doc.fields.find(f => f.label === 'Imię matki')!.value;
  const reply = await scriptedProvider.reply({ ...input, persona, text: 'Jak ma na imię moja mama?' });
  expect(reply.text).toContain(name);
  expect(reply.sources[0]?.link).toEqual({ document: doc.id });
});

test.each(['guide', 'zus', 'answer'])('odzyskuje odpowiedź po błędnym %s zamiast powtarzać powitanie', async action => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: JSON.stringify({ action, text: 'W czym pomóc?' }) } }] }))
    .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: '{"action":"answer","text":"Jesteś mamą trójki dzieci."}' } }] }));
  vi.stubGlobal('fetch', fetch);
  const reply = await liveReply(conn, { ...input, text: 'Opowiedz trochę o mojej rodzinie' }, signal);
  expect(reply.text).toBe('Jesteś mamą trójki dzieci.');
  expect(reply.agent).toBeUndefined();
  expect(fetch).toHaveBeenCalledTimes(2);
});

test('ukraińskie podsumowanie podatku zachowuje walutę z danych osoby', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: {
    content: '{"action":"answer","text":"Податок на нерухомість становить 210 грн. Утеплення даху коштує 8 700 гривень."}',
  } }] })));
  const reply = await liveReply(conn, { ...input, text: 'Які справи в мене сьогодні?', lang: 'uk' }, signal);
  expect(reply.text).toBe('Податок на нерухомість становить 210 PLN. Утеплення даху коштує 8 700 PLN.');
});

test.each([
  ['dopisek po obiekcie', '{"action":"answer","text":"Sprawdź dokument."}\nMam nadzieję, że to pomoże.'],
  ['wstęp przed obiektem', 'Oto odpowiedź: {"action":"answer","text":"Sprawdź dokument."}'],
  ['blok kodu z dopiskiem', '```json\n{"action":"answer","text":"Sprawdź dokument."}\n```\nGotowe.'],
])('odpowiedź modelu z tekstem wokół JSON-u (%s) daje samą treść', async (_name, content) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content } }] })));
  expect(await liveReply(conn, input, signal)).toMatchObject({ text: 'Sprawdź dokument.', mode: 'model' });
});

test('urwany JSON od modelu to błąd, a nie surowy tekst w dymku', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: '{"action":"answer","text":"Sprawdź' } }] })));
  await expect(liveReply(conn, input, signal)).rejects.toThrow('Niepoprawna odpowiedź modelu.');
});
