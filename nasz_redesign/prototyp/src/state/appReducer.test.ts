import { appReducer, initialAppState } from './appReducer';

const at = '2026-11-17T09:41:00.000Z';

test('stan początkowy', () => {
  const s = initialAppState('ewa');
  expect(s.personaId).toBe('ewa');
  expect(s.nav).toEqual({ tab: 'today', stack: [], sheet: null });
  expect(s.byPersona.marta.readLetters).toEqual(['marta-decyzja-podatkowa']);
  expect(s.byPersona.ewa.cases['ewa-dowod']!.status).toBe('new');
  expect(s.settings).toEqual({ contrast: false, largeText: false, simulateOffline: false, lang: 'pl', theme: 'auto', docLayout: 'karuzela' });
});

test('zmiana osoby zeruje nawigację i nie rusza szkiców', () => {
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at } });
  s = appReducer(s, { type: 'push', screen: { name: 'flow', caseId: 'marta-us' } });
  s = appReducer(s, { type: 'openSheet', sheet: { name: 'profile' } });
  s = appReducer(s, { type: 'selectPersona', personaId: 'jan' });
  expect(s.nav).toEqual({ tab: 'today', stack: [], sheet: null });
  expect(s.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(s.byPersona.jan.cases['jan-vat']!.status).toBe('new');
});

test('akcja na cudzej sprawie nic nie zmienia', () => {
  const s = initialAppState('jan');
  expect(appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at } })).toBe(s);
});

test('wstecz najpierw zamyka arkusz', () => {
  let s = appReducer(initialAppState(), { type: 'push', screen: { name: 'inbox' } });
  s = appReducer(s, { type: 'openSheet', sheet: { name: 'profile' } });
  s = appReducer(s, { type: 'pop' });
  expect(s.nav.sheet).toBeNull();
  expect(s.nav.stack).toHaveLength(1);
  s = appReducer(s, { type: 'pop' });
  expect(s.nav.stack).toHaveLength(0);
});

test('zmiana zakładki czyści stos i arkusz', () => {
  let s = appReducer(initialAppState(), { type: 'push', screen: { name: 'inbox' } });
  s = appReducer(s, { type: 'openSheet', sheet: { name: 'profile' } });
  s = appReducer(s, { type: 'selectTab', tab: 'documents' });
  expect(s.nav).toEqual({ tab: 'documents', stack: [], sheet: null });
});

test('reset osoby nie rusza innych osób ani ustawień', () => {
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'setSetting', key: 'contrast', value: true });
  s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at } });
  s = appReducer(s, { type: 'selectPersona', personaId: 'jan' });
  s = appReducer(s, { type: 'case', caseId: 'jan-vat', action: { type: 'start', at } });
  s = appReducer(s, { type: 'resetPersona' });
  expect(s.byPersona.jan.cases['jan-vat']!.status).toBe('new');
  expect(s.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(s.settings.contrast).toBe(true);
});

test('pismo przeczytane, pozycja ukryta, rozmowa', () => {
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'markLetterRead', letterId: 'marta-us-wezwanie' });
  s = appReducer(s, { type: 'markLetterRead', letterId: 'marta-us-wezwanie' });
  expect(s.byPersona.marta.readLetters.filter((l) => l === 'marta-us-wezwanie')).toHaveLength(1);
  s = appReducer(s, { type: 'hideItem', itemId: 'marta-oc' });
  expect(s.byPersona.marta.hiddenItems).toEqual(['marta-oc']);
  s = appReducer(s, { type: 'chatAppend', message: { id: 'm1', role: 'user', text: 'hej', at } });
  expect(s.byPersona.marta.chat).toHaveLength(1);
  s = appReducer(s, { type: 'chatClear' });
  expect(s.byPersona.marta.chat).toHaveLength(0);
});

test('payItem dopisuje raz, reset osoby czyści; chatAppend z tym samym id dodaje jedną wiadomość', () => {
  let s = initialAppState('jan');
  s = appReducer(s, { type: 'payItem', itemId: 'jan-zus' });
  s = appReducer(s, { type: 'payItem', itemId: 'jan-zus' });
  expect(s.byPersona.jan.paid).toEqual(['jan-zus']);
  const message = { id: 'guide:x', role: 'assistant' as const, text: 't', at: 'x' };
  s = appReducer(s, { type: 'chatAppend', message });
  s = appReducer(s, { type: 'chatAppend', message });
  expect(s.byPersona.jan.chat).toHaveLength(1);
  s = appReducer(s, { type: 'resetPersona' });
  expect(s.byPersona.jan.paid).toEqual([]);
});

test('historia rozmów: „Nowa” odkłada bieżącą z tytułem pierwszego pytania, otwarcie zamienia miejscami, zostaje najwyżej 20', () => {
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'chatNew', id: 'empty', at });
  expect(s.byPersona.marta.chats).toEqual([]);
  s = appReducer(s, { type: 'chatAppend', message: { id: 'a1', role: 'user', text: 'Kiedy kończy się OC?', at } });
  s = appReducer(s, { type: 'chatAppend', message: { id: 'a2', role: 'assistant', text: 'Za 12 dni.', at } });
  s = appReducer(s, { type: 'chatNew', id: 'c1', at });
  expect(s.byPersona.marta.chat).toEqual([]);
  expect(s.byPersona.marta.chats.map((c) => [c.id, c.title, c.messages.length])).toEqual([['c1', 'Kiedy kończy się OC?', 2]]);
  s = appReducer(s, { type: 'chatAppend', message: { id: 'b1', role: 'user', text: 'Ile mam punktów?', at } });
  s = appReducer(s, { type: 'chatOpen', id: 'c1', newId: 'c2', at });
  expect(s.byPersona.marta.chat.map((m) => m.id)).toEqual(['a1', 'a2']);
  expect(s.byPersona.marta.chats.map((c) => c.title)).toEqual(['Ile mam punktów?']);
  for (let i = 0; i < 25; i++) {
    s = appReducer(s, { type: 'chatAppend', message: { id: `x${i}`, role: 'user', text: `pytanie ${i}`, at } });
    s = appReducer(s, { type: 'chatNew', id: `n${i}`, at });
  }
  expect(s.byPersona.marta.chats).toHaveLength(20);
  expect(s.byPersona.marta.chats[0]!.id).toBe('n24');
});

test('ponowienie dotyczy tylko ostatniego błędu i zachowuje oryginalne pytanie', () => {
  const ask = { id: 'q', role: 'user' as const, at, text: 'Kiedy?' };
  const question = appReducer(initialAppState('marta'), { type: 'chatAppend', message: ask });
  const failed = appReducer(question, { type: 'chatAppend', message: { id: 'err', role: 'assistant', text: 'Błąd', at, error: true } });
  expect(appReducer(failed, { type: 'chatRetry', errorId: 'older' }).byPersona.marta.chat).toHaveLength(2);
  const retried = appReducer(failed, { type: 'chatRetry', errorId: 'err' });
  expect(retried.byPersona.marta.chat).toEqual([ask]);
  expect(appReducer(retried, { type: 'chatRetry', errorId: 'err' }).byPersona.marta.chat).toEqual([ask]);
});
