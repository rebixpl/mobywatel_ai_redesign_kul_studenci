import { appReducer, initialAppState } from './appReducer';

const at = '2026-11-17T09:41:00.000Z';

test('stan początkowy', () => {
  const s = initialAppState('ewa');
  expect(s.personaId).toBe('ewa');
  expect(s.nav).toEqual({ tab: 'today', stack: [], sheet: null });
  expect(s.byPersona.marta.readLetters).toEqual(['marta-decyzja-podatkowa']);
  expect(s.byPersona.ewa.cases['ewa-dowod']!.status).toBe('new');
  expect(s.settings).toEqual({ contrast: false, largeText: false, simulateOffline: false, lang: 'pl', theme: 'auto' });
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
