import { act, screen, within } from '@testing-library/react';
import { Connections } from '../assistant/Connections';
import { Shell } from '../shell/Shell';
import { loadState } from '../state/persistence';
import { holdConfirm, renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

/** Rozpoznawanie mowy przeglądarki na niby: test sam „mówi” przez `say` i kończy przez `end`. */
class FakeRec {
  static last: FakeRec | undefined;
  lang = ''; continuous = false; interimResults = false;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  constructor() { FakeRec.last = this; }
  start() {}
  stop() { this.onend?.(); }
  abort() {}
  say(text: string, isFinal = true) { this.onresult?.({ results: [{ isFinal, 0: { transcript: text } }] }); }
  end() { this.onend?.(); }
}
function speakIn(dialog: ReturnType<typeof within>, user: ReturnType<typeof renderWithApp>['user']) {
  return async (text: string) => {
    const interrupt = dialog.queryByRole('button', { name: 'Przerwij odpowiedź' });
    if (interrupt) await user.click(interrupt);
    act(() => { FakeRec.last!.say(text); FakeRec.last!.end(); });
  };
}

const w = window as unknown as { webkitSpeechRecognition?: unknown };
beforeEach(() => { w.webkitSpeechRecognition = FakeRec; FakeRec.last = undefined; });
afterEach(() => { delete w.webkitSpeechRecognition; });

test('mikrofon dyktuje do pola, a puste pole zamiast „Wyślij” ma rozmowę głosową', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.getByRole('button', { name: 'Rozmowa głosowa' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Wyślij' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Dyktuj' }));
  expect(FakeRec.last!.lang).toBe('pl-PL');
  act(() => FakeRec.last!.say('Kiedy kończy się', false));
  expect(screen.getByRole('textbox', { name: 'Twoje pytanie' })).toHaveValue('Kiedy kończy się');
  await user.click(screen.getByRole('button', { name: 'Zatrzymaj dyktowanie' }));
  expect(screen.getByRole('button', { name: 'Dyktuj' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('button', { name: 'Wyślij' })).toBeEnabled();
});

test('rozmowa głosowa: słucha, wysyła pytanie do czatu, mówi odpowiedź; Escape zamyka tylko ją', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const voice = screen.getByRole('dialog', { name: 'Rozmowa głosowa' });
  expect(within(voice).getByRole('status')).toHaveTextContent('Słucham…');
  act(() => { FakeRec.last!.say('Kiedy kończy się OC?'); FakeRec.last!.end(); });
  expect(within(voice).getByRole('status')).toHaveTextContent('Myślę…');
  expect(within(screen.getByRole('log')).getByText('Kiedy kończy się OC?')).toBeInTheDocument();
  expect(await within(voice).findByText('Mówię…', {}, { timeout: 5000 })).toBeInTheDocument();
  const result = within(voice).getByRole('article');
  expect(result).toHaveTextContent(/OC/);
  expect(within(result).getByRole('list', { name: 'Na podstawie' })).toBeVisible();
  expect(result.querySelector('.chat-stat')).toBeInTheDocument();
  await user.click(within(voice).getByRole('button', { name: 'Wycisz mikrofon' }));
  expect(within(voice).getByRole('button', { name: 'Wycisz mikrofon' })).toHaveAttribute('aria-pressed', 'true');
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog', { name: 'Rozmowa głosowa' })).toBeNull();
  expect(screen.getByRole('textbox', { name: 'Twoje pytanie' })).toBeInTheDocument();
});

test('bez rozpoznawania mowy (Firefox) nie ma mikrofonu ani rozmowy głosowej', async () => {
  delete w.webkitSpeechRecognition;
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.queryByRole('button', { name: 'Dyktuj' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Wyślij' })).toBeDisabled();
});

test('Brave (rozpoznawanie bez usługi, błąd „network”) mówi, czemu mikrofon nie działa, zamiast po cichu gasnąć', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Dyktuj' }));
  act(() => { FakeRec.last!.onerror?.({ error: 'network' }); FakeRec.last!.end(); });
  expect(document.querySelector('.chat-note')).toHaveTextContent('Ta przeglądarka nie rozpoznaje mowy Otwórz prototyp w Chrome albo Edge.');
  await user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  act(() => { FakeRec.last!.onerror?.({ error: 'network' }); FakeRec.last!.end(); });
  expect(within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' })).getByRole('status'))
    .toHaveTextContent('Ta przeglądarka nie rozpoznaje mowy');
});

test('polecenie głosowe zwiększa tekst i otwiera ostatnie pismo', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  act(() => { FakeRec.last!.say('Збільш текст і покажи останній лист'); FakeRec.last!.end(); });
  expect(await screen.findByRole('heading', { name: 'Wezwanie do przedłożenia dokumentów' })).toBeVisible();
  expect(container.querySelector('[data-large="on"]')).toBeInTheDocument();
});

test.each([
  ['Wyślij tylko dwie faktury.', ['sciany', 'okna']],
  ['Tak, dołącz ją do pozostałych i pokaż mi treść odpowiedzi.', ['sciany', 'okna', 'dach']],
] as const)('Marta mówi „%s”, widzi szkic, a Dziś pamięta podpisaną wysyłkę', async (choice, selected) => {
  const app = renderWithApp(<Shell />, { persona: 'marta', now });
  await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
  await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
  const speak = speakIn(dialog, app.user);
  expect(dialog.getByRole('button', { name: 'Tak, to moja sprawa' })).toBeVisible();
  await speak("I don't see the content");
  const readback = await dialog.findByRole('article');
  expect(readback).toHaveTextContent('Addressee: Marta Kowalska');
  expect(readback).toHaveTextContent('invoices for insulating the house');
  expect(dialog.getByRole('button', { name: 'Tak, to moja sprawa' })).toBeVisible();
  await speak('[sniffs]');
  expect(screen.queryByText('[sniffs]')).toBeNull();
  await speak('Tak, to moja sprawa.');
  expect(dialog.getByRole('region', { name: /Krok 2 z 4: Faktury/ })).toBeVisible();
  expect(dialog.getByText('Docieplenie dachu')).toBeVisible();
  await speak(choice);
  expect(loadState(app.storage)!.byPersona.marta.cases['marta-us']!.answers.zalaczniki)
    .toEqual({ kind: 'attachments', selected });
  expect(dialog.queryByRole('button', { name: 'Tak, dołącz wszystkie 3' })).toBeNull();
  expect(dialog.getByText('Szkic asystenta')).toBeVisible();
  await app.user.click(dialog.getByRole('button', { name: 'Popraw treść' }));
  const editor = dialog.getByRole('textbox', { name: 'Treść odpowiedzi' });
  await app.user.clear(editor);
  await app.user.type(editor, 'Przekazuję wybrane faktury.');
  await speak('Tak, pokaż mi szkic.');
  expect(await dialog.findByRole('article')).toHaveTextContent('Przekazuję wybrane faktury.');
  expect(loadState(app.storage)!.byPersona.marta.cases['marta-us']!.stepIndex).toBe(2);
  await speak('Tak, jest w porządku.');
  const review = dialog.getByRole('group', { name: 'Gotowe do wysłania' });
  expect(review).toHaveTextContent(selected.length + ' faktury');
  expect(review).toHaveTextContent('Przekazuję wybrane faktury.');
  if (selected.length === 2) {
    await speak('Jednak dołącz tę trzecią fakturę, o której była wcześniej mowa.');
    expect(dialog.getByRole('group', { name: 'Gotowe do wysłania' })).toHaveTextContent('3 faktury, 41 300 zł');
    expect(dialog.getByRole('article')).toHaveTextContent('Docieplenie dachu');
    const revised = loadState(app.storage)!.byPersona.marta.cases['marta-us']!;
    expect(revised.answers.zalaczniki).toEqual({ kind: 'attachments', selected: ['sciany', 'okna', 'dach'] });
    expect(revised.answers.tresc).toMatchObject({ value: 'Przekazuję wybrane faktury.' });
    expect(revised.attempts).toBe(0);
  }
  await speak('Wyślij to');
  expect(review).toHaveTextContent('Przytrzymaj, żeby podpisać');
  expect(loadState(app.storage)!.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  vi.useFakeTimers();
  try { await holdConfirm(); } finally { vi.useRealTimers(); }
  const sent = loadState(app.storage)!.byPersona.marta.cases['marta-us']!;
  expect(sent.status).toBe('sent');
  expect(sent.attempts).toBe(1);
  expect(dialog.getByRole('group', { name: 'Wysłane' })).toHaveTextContent(sent.reference!);
  await app.user.click(dialog.getByRole('button', { name: 'Zakończ rozmowę głosową' }));
  expect(within(screen.getByRole('log')).getByRole('group', { name: 'Wysłane' })).toHaveTextContent(sent.reference!);
  app.unmount();
  renderWithApp(<Shell />, { persona: 'marta', storage: app.storage, now });
  expect(screen.getByRole('button', { name: /Najbliższy termin/ })).toBeVisible();
  expect(screen.queryByRole('button', { name: /Dokończ z asystentem/ })).toBeNull();
});

test.each([
  ['jan', 'jan-vat', ['Tak', 'Wybieram 1320 zł', 'Dołącz tylko potwierdzenie przelewu', 'Zostaw tę treść']],
  ['ewa', 'ewa-dowod', ['Tak', 'Dodaj zdjęcie', 'Wybieram Filaretów 44']],
  ['kacper', 'kacper-mandat', ['Tak', 'Płacę blikiem']],
  ['zuzanna', 'zuzanna-krk', ['Tak', 'Praca z dziećmi', 'Odbiór w sądzie', 'Płacę przelewem']],
  ['bartek', 'bartek-pkk', ['Tak', 'Dodaj orzeczenie lekarskie', 'Dodaj zdjęcie', 'Mama']],
] as const)('%s przechodzi głosowo od pierwszego pytania do podsumowania', async (persona, caseId, phrases) => {
  const app = renderWithApp(<Shell />, { persona, now });
  await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
  await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
  const speak = speakIn(dialog, app.user);
  for (const [index, phrase] of phrases.entries()) {
    await speak(phrase);
    const saved = loadState(app.storage)!.byPersona[persona].cases[caseId]!;
    expect(saved.stepIndex, phrase).toBe(index + 1);
    expect(Object.keys(saved.answers)).toHaveLength(index + 1);
    expect(saved.attempts).toBe(0);
  }
  expect(dialog.getByRole('group', { name: /Gotowe do/ })).toBeVisible();
  const changes = {
    jan: ['Jednak wybieram 1230 zł', 'kwota', 'kwota-1230'],
    ewa: ['Wolę Wieniawska 14', 'urzad', 'wieniawska'],
    kacper: ['Zmień na przelew', 'platnosc', 'przelew'],
    zuzanna: ['Zmień na BLIK', 'platnosc', 'blik'],
    bartek: ['Jednak wybieram tata', 'zgoda', 'tata'],
  } as const;
  const [request, field, optionId] = changes[persona];
  await app.user.click(dialog.getByRole('button', { name: 'Zakończ rozmowę głosową' }));
  await app.user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), request);
  await app.user.click(screen.getByRole('button', { name: 'Wyślij' }));
  const edited = loadState(app.storage)!.byPersona[persona].cases[caseId]!;
  expect(edited.answers[field]).toEqual({ kind: 'choice', optionId });
  expect(edited.attempts).toBe(0);
  if (persona === 'jan') expect(edited.answers.tresc).toBeUndefined();

});

test.each(['jednym zdaniem', 'najpierw faktury', 'potwierdzenie przyciskiem'])('głos pokazuje treść szkicu po wyborze trzech faktur: %s', async variant => {
  const app = renderWithApp(<Shell />, { persona: 'marta', now });
  await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
  await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
  const speak = speakIn(dialog, app.user);
  if (variant === 'jednym zdaniem') {
    await speak('Tak, to pismo dotyczy mnie i tej ulgi. Dołącz wszystkie trzy faktury i pokaż szkic.');
  } else {
    await speak('Dołącz wszystkie trzy faktury');
    expect(dialog.getByRole('button', { name: 'Tak, to moja sprawa' })).toBeVisible();
    expect(loadState(app.storage)!.byPersona.marta.cases['marta-us']!.stepIndex).toBe(0);
    if (variant === 'najpierw faktury') await speak('Tak, to moja sprawa');
    else await app.user.click(dialog.getByRole('button', { name: 'Tak, to moja sprawa' }));
  }
  expect(dialog.getByText(/W odpowiedzi na wezwanie z dnia/)).toBeVisible();
  expect(dialog.queryByRole('button', { name: 'Tak, to moja sprawa' })).toBeNull();
  const state = loadState(app.storage)!.byPersona.marta.cases['marta-us']!;
  expect(state.answers.zalaczniki).toEqual({ kind: 'attachments', selected: ['sciany', 'okna', 'dach'] });
  expect(state.stepIndex).toBe(2);
  expect(state.attempts).toBe(0);
});

test('swobodna wypowiedź rozpoznana przez model zmienia widoczną kartę, tekst obiecujący szkic jej nie zastępuje', async () => {
  sessionStorage.setItem('mobywatel.model.session', JSON.stringify({ model: 'bielik-test', url: 'https://model.example/v1', key: '' }));
  const replies = ['Jedna faktura jest na Jana Kowalskiego. Dołączyć ją?', '{"action":"choose","label":"Tak, to moja sprawa"}',
    'Dobrze. Dołączę wszystkie 3 faktury. Teraz przygotuję odpowiedź do sprawdzenia.', '{"action":"choose","label":"Tak, dołącz wszystkie 3"}'];
  const fetch = vi.fn(async () => Response.json({ choices: [{ message: { content: replies.shift() } }] }));
  vi.stubGlobal('fetch', fetch);
  try {
    const app = renderWithApp(<Connections><Shell /></Connections>, { persona: 'marta', now });
    await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
    await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
    const speak = speakIn(dialog, app.user);
    await speak('Moment, zastanawiam się');
    expect(await dialog.findByRole('article')).toHaveTextContent('Czy to pismo dotyczy Ciebie i tej ulgi?');
    expect(dialog.queryByText('Jedna faktura jest na Jana Kowalskiego. Dołączyć ją?')).toBeNull();
    await speak('Zgadza się, urząd pisze właśnie do mnie w sprawie mojego odliczenia');
    expect(await dialog.findByRole('button', { name: 'Tak, dołącz wszystkie 3' })).toBeVisible();
    await speak('Chwileczkę');
    expect(await dialog.findByRole('article')).toHaveTextContent('Jedna faktura jest na Jana Kowalskiego');
    expect(dialog.queryByText(/Teraz przygotuję/)).toBeNull();
    await speak('Proszę wziąć cały komplet, także tę wystawioną na Jana');
    expect(await dialog.findByText(/W odpowiedzi na wezwanie z dnia/)).toBeVisible();
    expect(dialog.queryByRole('button', { name: 'Tak, dołącz wszystkie 3' })).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(4);
  } finally {
    sessionStorage.removeItem('mobywatel.model.session');
    vi.unstubAllGlobals();
  }
});

test.each([
  ['jan', 'jan-vat', 'Tak, to moja firma i wybieram 1320 zł', 'kwota', 'kwota-1320'],
  ['kacper', 'kacper-mandat', 'Tak, mój. Płacę blikiem', 'platnosc', 'blik'],
] as const)('%s może potwierdzić i wybrać następną opcję w jednej wypowiedzi', async (persona, caseId, phrase, stepId, optionId) => {
  const app = renderWithApp(<Shell />, { persona, now });
  await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
  await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
  await speakIn(dialog, app.user)(phrase);
  const state = loadState(app.storage)!.byPersona[persona].cases[caseId]!;
  expect(state.stepIndex).toBe(2);
  expect(state.answers[stepId]).toEqual({ kind: 'choice', optionId });
  expect(state.attempts).toBe(0);
});

test('na pierwszej karcie głos pokazuje dokładną treść pisma bez potwierdzania sprawy', async () => {
  const app = renderWithApp(<Shell />, { persona: 'marta', now });
  await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
  await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
  await speakIn(dialog, app.user)('Napisz mi treść tej odpowiedzi do urzędu, którą przygotowałeś.');
  const result = await dialog.findByRole('article');
  expect(result).toHaveTextContent('W odpowiedzi na wezwanie z dnia 12.11.2026');
  expect(result).toHaveTextContent('przy ul. Kwiatowej 12 w Warszawie');
  expect(loadState(app.storage)!.byPersona.marta.cases['marta-us']).toMatchObject({ stepIndex: 0, answers: {}, attempts: 0 });
  await app.user.click(dialog.getByRole('button', { name: 'Zakończ rozmowę głosową' }));
  const chat = loadState(app.storage)!.byPersona.marta.chat;
  expect(chat.at(-1)).toMatchObject({ role: 'assistant', casePreview: true });
  expect(chat.filter(m => m.agent?.kind === 'step')).toHaveLength(1);
  expect(screen.getByRole('log')).toHaveTextContent('przy ul. Kwiatowej 12 w Warszawie');
});

test('dwa kolejne nagrania dostają odpowiedzi na swoje pytania mimo błędnej akcji modelu', async () => {
  sessionStorage.setItem('mobywatel.model.session', JSON.stringify({ model: 'bielik-test', url: 'https://model.example/v1', key: '' }));
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ choices: [{ message: { content: '{"action":"guide","text":""}' } }] })));
  try {
    const app = renderWithApp(<Connections><Shell /></Connections>, { persona: 'marta', now });
    await app.user.click(screen.getByRole('button', { name: 'Asystent' }));
    await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
    const speak = speakIn(dialog, app.user);
    await speak('Ile mam punktów karnych?');
    expect(await dialog.findByRole('article')).toHaveTextContent('5');
    await speak('Kim jest Helena?');
    expect(await dialog.findByRole('article')).toHaveTextContent('Helena Kowalska to Twoja córka.');
  } finally {
    sessionStorage.removeItem('mobywatel.model.session');
    vi.unstubAllGlobals();
  }
});

test.each(['głosem', 'przyciskiem'])('z otwartej rozmowy do działających kart sprawy: %s', async route => {
  sessionStorage.setItem('mobywatel.model.session', JSON.stringify({ model: 'bielik-test', url: 'https://model.example/v1', key: '' }));
  const fetch = vi.fn(async () => Response.json({ choices: [{ message: { content: '{"action":"answer","text":"Urząd prosi o trzy faktury."}' } }] }));
  vi.stubGlobal('fetch', fetch);
  try {
    const app = renderWithApp(<Connections><Shell /></Connections>, { persona: 'marta', now });
    await app.user.click(screen.getByRole('button', { name: 'Asystent' }));
    await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
    const speak = speakIn(dialog, app.user);
    await speak('Czego chce urząd?');
    const start = await dialog.findByRole('button', { name: 'Odpowiedz urzędowi za mnie' });
    if (route === 'głosem') await speak('Pomóż mi z tą sprawą');
    else await app.user.click(start);
    expect(await dialog.findByRole('button', { name: 'Tak, to moja sprawa' })).toBeVisible();
    await speak('Tak, to moja sprawa');
    expect(await dialog.findByRole('button', { name: 'Tak, dołącz wszystkie 3' })).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(1);
  } finally {
    sessionStorage.removeItem('mobywatel.model.session');
    vi.unstubAllGlobals();
  }
});

test.each(['jednak nie trzeba', 'jednak adres się nie zmienił', 'wróć do pytania'])('Ewa wycofuje zmianę adresu: %s', async correction => {
  const app = renderWithApp(<Shell />, { persona: 'ewa', now });
  await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
  await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
  const speak = speakIn(dialog, app.user);
  await speak('Adres się zmienił');
  expect(dialog.getByRole('button', { name: 'Wróć do pytania' })).toBeVisible();
  await speak(correction);
  expect(dialog.queryByRole('button', { name: 'Wróć do pytania' })).toBeNull();
  if (correction === 'wróć do pytania') {
    expect(dialog.getByRole('button', { name: 'Tak, są aktualne' })).toBeVisible();
    await speak('Tak, są aktualne');
  }
  expect(dialog.getByRole('region', { name: /Zdjęcie/ })).toBeVisible();
  await speak('Dodaj zdjęcie');
  await speak('Wybieram Kleeberga 12a');
  expect(dialog.getByRole('group', { name: /Gotowe do/ })).toHaveTextContent('Kleeberga 12a');
  expect(loadState(app.storage)!.byPersona.ewa.cases['ewa-dowod']!.attempts).toBe(0);
});

test('wstrzymana sprawa Ewy: wybór urzędu czeka, a swobodne sprostowanie przywraca pytanie', async () => {
  sessionStorage.setItem('mobywatel.model.session', JSON.stringify({ model: 'bielik-test', url: 'https://model.example/v1', key: '' }));
  const fetch = vi.fn(async () => Response.json({ choices: [{ message: { content: '{"action":"reopen"}' } }] }));
  vi.stubGlobal('fetch', fetch);
  try {
    const app = renderWithApp(<Connections><Shell /></Connections>, { persona: 'ewa', now });
    await app.user.click(screen.getByRole('button', { name: /z asystentem/i }));
    await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
    const speak = speakIn(dialog, app.user);
    await speak('Adres się zmienił');
    await speak('Wybieram Kleeberga 12a');
    expect(await dialog.findByRole('article')).toHaveTextContent('Wróć do pytania');
    expect(fetch).not.toHaveBeenCalled();
    await speak('Źle to powiedziałam, cofnijmy moją poprzednią decyzję');
    expect(await dialog.findByRole('button', { name: 'Tak, są aktualne' })).toBeVisible();
    expect(loadState(app.storage)!.byPersona.ewa.cases['ewa-dowod']!.answers).toEqual({});
  } finally {
    sessionStorage.removeItem('mobywatel.model.session');
    vi.unstubAllGlobals();
  }
});

test.each(['Przedłuż mi dowód osobisty', 'Czy możesz mi pomóc w odnowieniu dowodu?', 'Chcę przedłużyć ważność mojego dowodu'])('Ewa zaczyna wniosek z rozmowy głosowej: %s', async phrase => {
  sessionStorage.setItem('mobywatel.model.session', JSON.stringify({ model: 'bielik-test', url: 'https://model.example/v1', key: '' }));
  const fetch = vi.fn(async () => Response.json({ choices: [{ message: { content: 'Możesz złożyć wniosek.' } }] }));
  vi.stubGlobal('fetch', fetch);
  try {
    const app = renderWithApp(<Connections><Shell /></Connections>, { persona: 'ewa', now });
    await app.user.click(screen.getByRole('button', { name: 'Asystent' }));
    await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
    const speak = speakIn(dialog, app.user);
    await speak(phrase);
    expect(await dialog.findByRole('button', { name: 'Tak, są aktualne' })).toBeVisible();
    await speak('Tak, są aktualne');
    expect(dialog.getByRole('region', { name: /Zdjęcie/ })).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    sessionStorage.removeItem('mobywatel.model.session');
    vi.unstubAllGlobals();
  }
});

test('ukraińska prośba przy polskim interfejsie otwiera ukraińską kartę także w głosie', async () => {
  const app = renderWithApp(<Shell />, { persona: 'marta', now });
  await app.user.click(screen.getByRole('button', { name: 'Asystent' }));
  await app.user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' }));
  await speakIn(dialog, app.user)('Дайте відповідь установі за мене');
  expect(await dialog.findByRole('button', { name: 'Так, це моя справа' })).toBeVisible();
  expect(dialog.getByText('Відправник')).toBeVisible();
});

test('odrzucony klucz modelu: komunikat o błędzie podaje kod HTTP', async () => {
  sessionStorage.setItem('mobywatel.model.session', JSON.stringify({ model: 'bielik-test', url: 'https://model.example/v1', key: 'zly' }));
  vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 401 })));
  try {
    const app = renderWithApp(<Connections><Shell /></Connections>, { persona: 'marta', now });
    await app.user.click(screen.getByRole('button', { name: 'Asystent' }));
    await app.user.type(screen.getByRole('textbox', { name: /pytanie/i }), 'Kiedy mija termin odpowiedzi?{Enter}');
    expect(await screen.findByText(/Model nie odpowiedział.*\(HTTP 401\)/)).toBeInTheDocument();
  } finally {
    vi.unstubAllGlobals();
    sessionStorage.removeItem('mobywatel.model.session');
  }
});
