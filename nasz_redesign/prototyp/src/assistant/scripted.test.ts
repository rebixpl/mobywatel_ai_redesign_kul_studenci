import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { PersonaId } from '../domain/types';
import { initialAppState } from '../state/appReducer';
import type { AssistantContext } from '../state/types';
import { DOC_SUGGESTIONS, matchRule } from './rules';
import { docHelp, docQuestion, type DocAction } from '../domain/docHelp';
import { scriptedProvider } from './scripted';
import type { AssistantInput } from './types';

const base = (persona: PersonaId, text: string, context?: AssistantContext): AssistantInput => ({
  persona: PERSONAS[persona], caseStates: initialAppState(persona).byPersona[persona].cases,
  context, history: [], text, now: new Date(2026, 10, 17) });

test.each([
  ['marta', 'Co to za pismo z Urzędu Skarbowego?', 'case-what'],
  ['marta', 'co bedzie jesli nie odpowiem w terminie', 'case-ignore'],
  ['kacper', 'ILE MAM PUNKTÓW KARNYCH?', 'points'],
  ['jan', 'Kiedy kończy się OC Transportera?', 'oc'],
  ['ewa', 'Dostałam dziwnego SMS-a', 'sms'],
  ['jan', 'Zgubiłem portfel', 'lost'],
  ['marta', 'jaka będzie jutro pogoda', 'fallback'],
  ['jan', 'Czego chce ode mnie Urząd Skarbowy?', 'case-what'],
  ['ewa', 'Mój dowód traci ważność, co mam zrobić?', 'case-how'],
  ['ewa', 'Kiedy mam badanie techniczne?', 'inspection'],
  ['jan', 'Ile mam do zapłaty w ZUS?', 'zus'],
  ['marta', 'Ile mam do zapłaty w ZUS?', 'fallback'],
  ['kacper', 'Do kiedy ważna jest legitymacja?', 'student'],
  ['marta', 'Do kiedy ważny jest mój dowód?', 'id-valid'],
  ['marta', 'Dzień dobry', 'hello'],
  ['marta', 'Potrzebuję pomocy z dociepleniem', 'fallback'],
  ['kacper', 'Co zrobić, gdy zgubię legitymację?', 'lost'],
  ['marta', 'Do kiedy jest ważna Karta Dużej Rodziny?', 'kdr-valid'],
] as const)('%s: „%s” → %s', (p, text, rule) => expect(matchRule(base(p, text))).toBe(rule));

test('kontekst sprawy wystarcza do pytania o sprawę', () =>
  expect(matchRule(base('kacper', 'o co chodzi?', { caseId: 'kacper-mandat' }))).toBe('case-what'));

test('odpowiedź o punktach bierze dane właściwej osoby', async () => {
  const k = await scriptedProvider.reply(base('kacper', 'ile mam punktów?'));
  expect(k.text).toMatch(/3/); expect(k.text).toMatch(/20/);
  // Punkty są w ewidencji kierowców i w usłudze „Punkty karne”, nie na karcie prawa jazdy.
  expect(k.actions).toEqual([{ kind: 'openService', serviceId: 'punkty-karne', label: 'Przejdź do usługi: Punkty karne' }]);
  expect(k.sources).toEqual([{ label: 'Ewidencja kierowców', icon: 'db' }]);
  const m = await scriptedProvider.reply(base('marta', 'ile mam punktów?'));
  expect(m.text).toMatch(/5/); expect(m.text).not.toMatch(/20/);
});

test('pytanie o legitymację u osoby bez legitymacji', async () => {
  const r = await scriptedProvider.reply(base('marta', 'do kiedy ważna jest legitymacja?'));
  expect(r.text).toBe('Nie widzę legitymacji studenckiej w Twoich dokumentach.');
  expect(r.actions).toEqual([]);
});

test('odpowiedź zastępcza nie udaje wiedzy', async () => {
  const r = await scriptedProvider.reply(base('marta', 'jaka będzie pogoda'));
  expect(r.text).toBe('Na to pytanie nie umiem odpowiedzieć. Zapytaj o swoją sprawę, dokumenty lub terminy albo poszukaj w Usługach.');
  expect(r.mode).toBe('scripted');
  expect(r.actions).toContainEqual({ kind: 'openTab', tab: 'services', label: 'Otwórz Usługi' });
});

test('skrót sprawy: termin stoi na karcie nad tekstem, więc tekst go nie powtarza; są źródła', async () => {
  const r = await scriptedProvider.reply(base('marta', 'Co to za pismo z Urzędu Skarbowego?'));
  expect(r.text).toMatch(/faktury za docieplenie domu/);
  expect(r.stat).toEqual({ kind: 'figure', label: 'Termin', value: 'pon.\u00a023.11', due: 'zostało 6 dni', tone: 'warn' });
  expect(r.text).not.toMatch(/Termin|23\.11|6 dni/);
  expect(r.sources).toContainEqual({
    label: 'Pismo z e‑Doręczeń',
    detail: 'Odebrano pon. 16.11',
    icon: 'mail',
    link: { letter: 'marta-us-wezwanie' },
  });
  expect(r.actions).toEqual([{ kind: 'openCase', caseId: 'marta-us', label: 'Otwórz sprawę' }]);
});

test('osobiste podpowiedzi każdej osoby mają przygotowaną odpowiedź', () => {
  for (const p of PERSONA_ORDER) {
    for (const s of PERSONAS[p].assistantSuggestions) expect([p, s, matchRule(base(p, s))]).not.toContain('fallback');
  }
});

test('po wysłaniu sprawy asystent mówi, co dalej, zamiast o terminie', async () => {
  const input = base('kacper', 'co bedzie jesli nie zaplace?');
  const sent = { ...input.caseStates['kacper-mandat']!, status: 'sent' as const };
  const r = await scriptedProvider.reply({ ...input, caseStates: { ...input.caseStates, 'kacper-mandat': sent } });
  expect(r.text).toMatch(/^Zapłacone\. Teraz nie musisz nic robić/);
  expect(r.text).not.toMatch(/Termin mija/);
});

test('OC każdego pojazdu osoby', async () => {
  const r = await scriptedProvider.reply(base('jan', 'kiedy konczy sie oc?'));
  // Lista pojazdów jest nad tekstem; tekst mówi tylko, co wymaga uwagi.
  expect(r.text).toBe('OC pojazdu VW Transporter 2.0 TDI kończy się 03.12.2026 (zostało 16 dni). Pozostałe pojazdy mają ważne OC.');
  expect(r.actions).toEqual([{ kind: 'openDocument', documentId: 'pojazd-transporter', label: 'Pokaż dokument' }]);
});

test('podpowiedzi przy dokumencie mają przygotowaną odpowiedź u każdej osoby z tym dokumentem', () => {
  for (const p of PERSONA_ORDER) {
    for (const d of PERSONAS[p].documents) {
      for (const s of DOC_SUGGESTIONS[d.kind]) expect([p, s, matchRule(base(p, s, { documentId: d.id }))]).not.toContain('fallback');
    }
  }
});

test('KDR: ważność karty rodzica i dzieci, przedłużenie i ulgi', async () => {
  const kdr = { documentId: 'kdr' };
  // „ulgi” (nie „zniżki”) też prowadzi do odpowiedzi o zniżkach.
  for (const q of ['Jakie ulgi mam z kartą?', 'Jakie mam ulgi?']) expect(matchRule(base('marta', q, kdr))).toBe('kdr-discounts');
  const valid = await scriptedProvider.reply(base('marta', 'Do kiedy jest ważna karta?', kdr));
  expect(valid.text).toMatch(/Twoja karta jest ważna bezterminowo/);
  expect(valid.text).toMatch(/Najwcześniej kończy się karta: Zofia, \d\d\.\d\d\.\d{4}/);
  expect(valid.actions).toContainEqual({ kind: 'openDocument', documentId: 'kdr', label: 'Pokaż dokument' });
  const extend = await scriptedProvider.reply(base('marta', 'Jak przedłużyć kartę dziecka?', kdr));
  expect(extend.text).toMatch(/25/);
  expect(extend.text).toMatch(/Zofia/);
  const discounts = await scriptedProvider.reply(base('jan', 'Jakie mam zniżki z kartą?', kdr));
  expect(discounts.text).toMatch(/37%/);
  expect(discounts.text).toMatch(/parków narodowych/);
});

test('zgubiona legitymacja: zgłoszenie na uczelni, nie zastrzeganie', async () => {
  const r = await scriptedProvider.reply(base('kacper', 'Co zrobić, gdy zgubię legitymację?'));
  expect(r.text).toMatch(/dziekanacie/);
  expect(r.actions).toEqual([]);
});

test('pytanie z „Zapytaj asystenta” w arkuszu pod dokumentem dostaje te same kroki co arkusz', async () => {
  const actions: (DocAction | 'discounts')[] = ['lost', 'renew', 'pesel', 'crash', 'sell', 'discounts'];
  // Bez Ewy: jej „Nowy dowód” otwiera jej sprawę, nie arkusz.
  for (const p of ['jan', 'kacper', 'marta', 'zuzanna', 'bartek'] as const) {
    for (const d of PERSONAS[p].documents) {
      for (const a of actions) {
        if (a === 'renew' && d.kind === 'pojazd') continue;
        if (a === 'discounts' && d.kind !== 'legitymacja' && d.kind !== 'kdr') continue;
        const input = base(p, docQuestion(d.kind, a), { documentId: d.id });
        const r = await scriptedProvider.reply(input);
        expect([p, d.kind, a, matchRule(input)]).not.toContain('fallback');
        const help = a === 'discounts' ? undefined : docHelp(d.kind, a);
        // KDR: przedłużenie ma własną, dłuższą odpowiedź (z datą karty, która kończy się najwcześniej).
        if (help && !(d.kind === 'kdr' && a === 'renew')) expect(r.text).toContain(help.steps[0]!.title);
      }
    }
  }
});

test.each([
  ['ewa', 'Muszę wyrobić nowy dowód', 'ewa-dowod'],
  ['kacper', 'Zapłać mandat', 'kacper-mandat'],
  ['jan', 'Odpowiedz urzędowi', 'jan-vat'],
  ['marta', 'Odpowiedz urzędowi w sprawie faktur', 'marta-us'],
] as const)('%s: „%s” zaczyna sprawę w rozmowie', async (persona, text, caseId) => {
  expect(matchRule(base(persona, text))).toBe('case-start');
  const reply = await scriptedProvider.reply(base(persona, text));
  expect(reply.agent).toEqual({ kind: 'intro', caseId });
  expect(reply.text).toMatch(/Przygotuję to za Ciebie/);
});

test('pytanie „jak zapłacić mandat” to dalej wyjaśnienie, a fraza cudzej sprawy nie zaczyna niczego', () => {
  expect(matchRule(base('kacper', 'Jak zapłacić mandat?'))).toBe('case-how');
  expect(matchRule(base('jan', 'Muszę wyrobić nowy dowód'))).not.toBe('case-start');
});

test.each([
  ['ewa', 'Pokaż kod QR dowodu', 'qr'],
  ['jan', 'Zapłać składkę ZUS', 'zus-pay'],
  ['jan', 'Ile mam zapłacić ZUS?', 'zus'],
  ['marta', 'Zapłać ZUS', 'zus-pay'],
] as const)('czynność: %s „%s” → %s', (p, text, rule) => expect(matchRule(base(p, text))).toBe(rule));

test('„Pokaż kod QR dowodu” daje przycisk otwierający kod QR mDowodu', async () => {
  const r = await scriptedProvider.reply(base('ewa', 'Pokaż kod QR dowodu'));
  expect(r.actions).toContainEqual({ kind: 'openQr', documentId: 'mdowod', label: 'Pokaż kod QR' });
});

test('„Sprawdź OC Transportera” odpowiada o VW Transporter ze źródłem UFG', async () => {
  const r = await scriptedProvider.reply(base('jan', 'Sprawdź OC Transportera'));
  expect(r.text).toMatch(/VW Transporter/);
  expect(r.sources.map((s) => s.label)).toContain('Rejestr pojazdów (UFG)');
});

test('„Zapłać składkę ZUS” u Jana wskazuje pozycję do zapłaty; zapłaconej już nie', async () => {
  const r = await scriptedProvider.reply(base('jan', 'Zapłać składkę ZUS'));
  expect(r.agent).toEqual({ kind: 'payment', itemId: 'jan-zus' });
  const again = await scriptedProvider.reply({ ...base('jan', 'Zapłać składkę ZUS'), paid: ['jan-zus'] });
  expect(again.agent).toBeUndefined();
  expect(again.text).toBe('Składki są zapłacone.');
  const asked = await scriptedProvider.reply({ ...base('jan', 'Ile mam zapłacić ZUS?'), paid: ['jan-zus'] });
  expect(asked.text).toBe('Składki są zapłacone.');
});

test('„Zapłać ZUS” u osoby bez składek odpowiada bez karty płatności', async () => {
  const r = await scriptedProvider.reply(base('marta', 'Zapłać ZUS'));
  expect(r.agent).toBeUndefined();
  expect(r.text).toMatch(/Nie widzę składek ZUS/);
});

test('każda osoba ma w podpowiedziach zdanie, które zaczyna jej sprawę w rozmowie', () => {
  for (const p of PERSONA_ORDER) {
    expect([p, PERSONAS[p].assistantSuggestions.map((s) => matchRule(base(p, s)))]).toEqual([p, expect.arrayContaining(['case-start'])]);
  }
});

test('„Załatw to za mnie” w kontekście sprawy zaczyna tę sprawę', async () => {
  const r = await scriptedProvider.reply(base('kacper', 'Załatw to za mnie', { caseId: 'kacper-mandat' }));
  expect(r.agent).toEqual({ kind: 'intro', caseId: 'kacper-mandat' });
});

test('prośba o załatwienie wysłanej sprawy mówi, co dalej, zamiast odpowiadać „nie wiem”', async () => {
  const input = base('marta', 'Odpowiedz urzędowi za mnie');
  const sent = { ...input.caseStates['marta-us']!, status: 'sent' as const };
  const r = await scriptedProvider.reply({ ...input, caseStates: { ...input.caseStates, 'marta-us': sent } });
  expect(r.agent).toBeUndefined();
  expect(r.text).toMatch(/Wysłane/);
  expect(r.actions).toEqual([{ kind: 'openCase', caseId: 'marta-us', label: 'Otwórz sprawę' }]);
});

test('w rozmowie prowadzonej przez agenta „o co chodzi w tej sprawie?” dotyczy prowadzonej sprawy', async () => {
  const input: AssistantInput = {
    ...base('jan', 'O co chodzi w tej sprawie?'),
    history: [{ id: 'g1', role: 'assistant', text: '', at: '', agent: { kind: 'step', caseId: 'jan-vat', stepId: 'firma' } }],
  };
  expect(matchRule(input)).toBe('case-what');
  expect((await scriptedProvider.reply(input)).stat).toMatchObject({ label: 'Termin' });
});

test('odpowiedzi z liczbą albo datą niosą ją osobno, do pokazania wizualnie', async () => {
  const stat = async (p: PersonaId, text: string) => (await scriptedProvider.reply(base(p, text))).stat;
  // Kacper ma okres próbny (limit 20), Marta nie (limit 24).
  expect(await stat('kacper', 'Ile mam punktów karnych?')).toEqual({ kind: 'meter', value: 3, max: 20, tone: 'ok' });
  expect(await stat('marta', 'Ile mam punktów karnych?')).toEqual({ kind: 'meter', value: 5, max: 24, tone: 'ok' });
  // Do końca mniej niż rok: „zostało X dni”; dalej sam kolor.
  expect(await stat('kacper', 'Do kiedy ważna jest legitymacja?')).toEqual({ kind: 'figure', label: 'Ważna do', value: '31.03.2027', due: 'zostały 134 dni', tone: 'ok' });
  expect(await stat('marta', 'Do kiedy ważny jest mój dowód?')).toEqual({ kind: 'figure', label: 'Ważny do', value: '20.05.2031', tone: 'ok' });
  expect(await stat('jan', 'Ile mam do zapłaty w ZUS?')).toMatchObject({ kind: 'figure', label: 'Do zapłaty', value: expect.stringMatching(/zł$/), due: 'zostały 3 dni', tone: 'warn' });
  // Kwota i dni są na karcie; tekst dodaje tylko, za co i do kiedy.
  expect((await scriptedProvider.reply(base('jan', 'Ile mam do zapłaty w ZUS?'))).text).toBe('Składki ZUS za październik. Termin: pt.\u00a020.11.');
  expect(await stat('marta', 'Dzień dobry')).toBeUndefined();
});

test('OC i badanie techniczne: lista pojazdów z datą, dniami do końca i kolorem (bliski termin bursztynowy)', async () => {
  const stat = async (p: PersonaId, text: string) => (await scriptedProvider.reply(base(p, text))).stat;
  expect(await stat('jan', 'Kiedy kończy się OC?')).toEqual({ kind: 'list', label: 'Ubezpieczenie OC', rows: [
    { title: 'Skoda Octavia Combi 1.5 TSI', detail: 'KR 7G210', note: 'PZU', value: '02.03.2027', days: 105, due: 'zostało 105 dni', tone: 'ok' },
    { title: 'VW Transporter 2.0 TDI', detail: 'KR 2M884', note: 'Allianz', value: '03.12.2026', days: 16, due: 'zostało 16 dni', tone: 'warn' },
  ] });
  expect(await stat('ewa', 'Kiedy mam badanie techniczne?')).toEqual({ kind: 'list', label: 'Badanie techniczne', rows: [
    { title: 'Fiat Panda 1.2', detail: 'LU 5521P', value: '08.12.2026', days: 21, due: 'zostało 21 dni', tone: 'warn' },
  ] });
});

test('tekst o OC i badaniu: gdy nic się nie kończy, jedno zdanie; jeden pojazd z datą', async () => {
  const text = async (p: PersonaId, q: string) => (await scriptedProvider.reply(base(p, q))).text;
  expect(await text('jan', 'Kiedy mam badanie techniczne?')).toBe('Wszystkie Twoje pojazdy mają ważne badanie techniczne.');
  expect(await text('ewa', 'Kiedy kończy się OC?')).toBe('OC pojazdu Fiat Panda 1.2 jest ważne do 14.06.2027.');
});

test('pytanie o sprawę pokazuje termin z dniami i kolorem; karty bliskich KDR jako lista', async () => {
  const stat = async (p: PersonaId, text: string) => (await scriptedProvider.reply(base(p, text))).stat;
  expect(await stat('kacper', 'O co chodzi z tym mandatem?')).toEqual({ kind: 'figure', label: 'Termin', value: 'niedz.\u00a022.11', due: 'zostało 5 dni', tone: 'warn' });
  const kdr = await scriptedProvider.reply(base('marta', 'Do kiedy jest ważna karta?', { documentId: 'kdr' }));
  expect(kdr.stat).toMatchObject({ kind: 'list', label: 'Karty bliskich' });
  const rows = kdr.stat?.kind === 'list' ? kdr.stat.rows : [];
  expect(rows.map((r) => [r.title, r.note])).toEqual([['Tomasz', 'Mąż'], ['Zofia', 'Córka'], ['Antoni', 'Syn'], ['Helena', 'Córka']]);
  expect(rows[0]).toMatchObject({ value: 'bezterminowo' });
  expect(rows.slice(1).every((r) => r.tone === 'ok' && !r.due)).toBe(true);
  // Daty kart są na liście; tekst mówi o własnej karcie i o tej, która kończy się najwcześniej.
  expect(kdr.text).not.toMatch(/•/);
  expect(kdr.text).toMatch(/Najwcześniej kończy się karta: Zofia/);
});

test('rady o zgubionym dokumencie i podejrzanym SMS-ie mówią, gdzie to załatwić, bez przycisku do niedostępnej usługi', async () => {
  const lost = await scriptedProvider.reply(base('jan', 'Zgubiłem portfel'));
  expect(lost.text).toBe('Najpierw zastrzeż dokument i PESEL. Zrobisz to w każdym urzędzie gminy albo w swoim banku.');
  expect(lost.actions).toEqual([]);
  const sms = await scriptedProvider.reply(base('ewa', 'Dostałam dziwnego SMS-a'));
  expect(sms.text).toBe('Nie klikaj linków z wiadomości. Podejrzany SMS przekaż bezpłatnie na numer 8080, do zespołu CERT Polska.');
  expect(sms.actions).toEqual([]);
});

test('pytanie z działającego ekranu usługi (Rodzina, Historia pojazdu) nie mówi, że usługa jest niedostępna', async () => {
  for (const serviceId of ['rodzina', 'historia-pojazdu']) {
    const r = await scriptedProvider.reply(base('marta', 'Co mogę tu załatwić?', { serviceId }));
    expect(r.text).not.toMatch(/niedostępna/);
    expect(r.actions).toEqual([]);
  }
  const r = await scriptedProvider.reply(base('marta', 'Co mogę tu załatwić?', { serviceId: 'paszport' }));
  expect(r.text).toMatch(/Ta usługa jest teraz niedostępna/);
});

test('zaświadczenie o niekaralności: bez sądu, 20 zł, a gdy jest wydane, PDF w sprawie dla pracodawcy', async () => {
  expect(matchRule(base('zuzanna', 'Potrzebuję zaświadczenia o niekaralności'))).toBe('case-start');
  const ask = await scriptedProvider.reply(base('zuzanna', 'Czy muszę iść do sądu po zaświadczenie o niekaralności?'));
  expect(ask.text).toMatch(/^Nie musisz iść do sądu\..*20 zł/);
  expect(ask.actions).toContainEqual({ kind: 'openCase', caseId: 'zuzanna-krk', label: 'Otwórz sprawę' });
  const input = base('zuzanna', 'Jak pokazać zaświadczenie pracodawcy?');
  const ready = { ...input.caseStates['zuzanna-krk']!, status: 'delivered' as const, answers: { forma: { kind: 'choice' as const, optionId: 'elektroniczne' } } };
  const show = await scriptedProvider.reply({ ...input, caseStates: { ...input.caseStates, 'zuzanna-krk': ready } });
  expect(show.text).toMatch(/^Zaświadczenie w PDF jest w sprawie/);
  expect(show.actions).toContainEqual({ kind: 'openCase', caseId: 'zuzanna-krk', label: 'Otwórz sprawę' });
});

test('potwierdzenie wieku przy kasie: kod QR z mDowodu, kasa dostaje tylko odpowiedź', async () => {
  const r = await scriptedProvider.reply(base('bartek', 'Jak potwierdzić wiek przy kasie?'));
  expect(r.text).toMatch(/kod QR z mDowodu.*czy masz 18 lat/);
  expect(r.actions).toContainEqual({ kind: 'openQr', documentId: 'mdowod', label: 'Pokaż kod QR' });
});

test.each(['co mozesz zrboic?', 'Co potrafisz?', 'what can you do?', 'чим можеш допомогти?'])('pytanie o możliwości: %s', async text => {
  const reply = await scriptedProvider.reply(base('marta', text));
  expect(reply.text).toContain(text.startsWith('what') ? 'I can explain' : text.startsWith('чим') ? 'Я можу' : 'wyjaśnić pismo');
  expect(reply.actions).toEqual([]);
  expect(reply.agent).toBeUndefined();
});

test('sam skrót PKK przy ukraińskim interfejsie daje wyjaśnienie po ukraińsku', async () => {
  const reply = await scriptedProvider.reply({ ...base('bartek', 'PKK?'), lang: 'uk' });
  expect(reply.text).toContain('профіль кандидата');
  expect(reply.agent).toBeUndefined();
});
