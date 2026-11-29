import { appReducer, initialAppState } from './appReducer';
import { LEGACY_KEY, STORAGE_KEY, loadState, saveState } from './persistence';
import { safeLocalStorage } from '../lib/storage';

const mem = (): Storage => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), key: () => null,
    get length() { return m.size; },
  } as Storage;
};

test('zapis i odczyt zachowuje szkic, a nie nawigację', () => {
  const st = mem();
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at: 'x' } });
  s = appReducer(s, { type: 'push', screen: { name: 'flow', caseId: 'marta-us' } });
  saveState(st, s);
  const back = loadState(st)!;
  expect(back.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(back.nav.stack).toEqual([]);
  expect(back.personaId).toBe('marta');
});

test('archiwum Skrzynki i schowane przypomnienia przeżywają odświeżenie', () => {
  const st = mem();
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'archiveLetter', letterId: 'pismo-1', archived: true });
  s = appReducer(s, { type: 'hideItem', itemId: 'marta-oc' });
  saveState(st, s);
  const back = loadState(st)!;
  expect(back.byPersona.marta.archivedLetters).toEqual(['pismo-1']);
  expect(back.byPersona.marta.hiddenItems).toEqual(['marta-oc']);
});

test('uszkodzony zapis i zła wersja dają null', () => {
  const st = mem();
  st.setItem(STORAGE_KEY, '{nie json');
  expect(loadState(st)).toBeNull();
  st.setItem(STORAGE_KEY, JSON.stringify({ version: 0 }));
  expect(loadState(st)).toBeNull();
});

test('zła sprawa jednej osoby zeruje tylko tę osobę; reszta postępu i ustawienia zostają', () => {
  const st = mem();
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at: 'x' } });
  s = appReducer(s, { type: 'setLang', lang: 'uk' });
  const broken = { ...s, byPersona: { ...s.byPersona, jan: { ...s.byPersona.jan, cases: {} } } };
  saveState(st, broken);
  const back = loadState(st)!;
  expect(back.byPersona.jan).toEqual(initialAppState().byPersona.jan);
  expect(back.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(back.settings.lang).toBe('uk');
});

test('brak pamięci nie rzuca', () => {
  expect(loadState(null)).toBeNull();
  expect(() => saveState(null, initialAppState())).not.toThrow();
  const throwing = { ...mem(), setItem: () => { throw new Error('quota'); } } as Storage;
  expect(() => saveState(throwing, initialAppState())).not.toThrow();
  const throwingRead = { ...mem(), getItem: () => { throw new Error('denied'); } } as Storage;
  expect(loadState(throwingRead)).toBeNull();
});

test('safeLocalStorage zwraca null, gdy dostęp rzuca', () => {
  const spy = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('SecurityError'); });
  expect(safeLocalStorage()).toBeNull();
  const working = mem();
  spy.mockImplementation(() => working);
  expect(safeLocalStorage()).toBe(working);
  spy.mockRestore();
});

describe('sprawa o złym kształcie wraca do początku, reszta zostaje', () => {
  const withMartaCase = (patch: Record<string, unknown>) => {
    const st = mem();
    let s = initialAppState('marta');
    s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at: 'x' } });
    s = appReducer(s, { type: 'markLetterRead', letterId: 'marta-us-wezwanie' });
    s = appReducer(s, { type: 'selectPersona', personaId: 'jan' });
    s = appReducer(s, { type: 'case', caseId: 'jan-vat', action: { type: 'start', at: 'x' } });
    const raw = JSON.parse(JSON.stringify({ ...s, nav: undefined }));
    Object.assign(raw.byPersona.marta.cases['marta-us'], patch);
    st.setItem(STORAGE_KEY, JSON.stringify(raw));
    return loadState(st)!;
  };

  test.each([
    ['answers: null', { answers: null }],
    ['stepIndex poza zakresem', { stepIndex: 99 }],
    ['nieznany status', { status: 'zgubione' }],
    ['odpowiedź na nieistniejące pytanie', { answers: { stareId: { kind: 'confirm', value: true } }, stepIndex: 1 }],
    ['odpowiedź złego rodzaju', { answers: { potwierdzenie: { kind: 'text', value: 'x', edited: false } }, stepIndex: 1 }],
    ['pytanie przed bieżącym bez odpowiedzi', { stepIndex: 2, answers: {} }],
    ['wysłane bez numeru', { status: 'sent', stepIndex: 3, reference: undefined }],
    ['log nie jest listą', { log: 'x' }],
  ])('%s', (_name, patch) => {
    const back = withMartaCase(patch);
    expect(back).not.toBeNull();
    expect(back.byPersona.marta.cases['marta-us']!.status).toBe('new');
    expect(back.byPersona.marta.readLetters).toContain('marta-us-wezwanie');
    expect(back.byPersona.jan.cases['jan-vat']!.status).toBe('draft');
  });

  test('poprawny szkic zostaje bez zmian', () => {
    const back = withMartaCase({});
    expect(back.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  });
});

test('język zapisuje się, a nieznany wraca do polskiego', () => {
  const st = mem();
  saveState(st, appReducer(initialAppState('marta'), { type: 'setLang', lang: 'uk' }));
  expect(loadState(st)!.settings.lang).toBe('uk');
  const raw = JSON.parse(st.getItem(STORAGE_KEY)!);
  raw.settings.lang = 'de';
  st.setItem(STORAGE_KEY, JSON.stringify(raw));
  expect(loadState(st)!.settings.lang).toBe('pl');
});

test('motyw zapisuje się, a nieznany wraca do automatycznego', () => {
  const st = mem();
  saveState(st, appReducer(initialAppState('marta'), { type: 'setTheme', theme: 'dark' }));
  expect(loadState(st)!.settings.theme).toBe('dark');
  const raw = JSON.parse(st.getItem(STORAGE_KEY)!);
  raw.settings.theme = 'sepia';
  st.setItem(STORAGE_KEY, JSON.stringify(raw));
  expect(loadState(st)!.settings.theme).toBe('auto');
});

test('wiadomości agenta każdego rodzaju przeżywają zapis; uszkodzone odpadają; stary zapis bez „paid” daje pustą listę', () => {
  const st = mem();
  let s = initialAppState('jan');
  const agents = [
    { kind: 'intro', caseId: 'jan-vat' }, { kind: 'step', caseId: 'jan-vat', stepId: 'kwota' }, { kind: 'consent', caseId: 'jan-vat' },
    { kind: 'answer', caseId: 'jan-vat', stepId: 'kwota' }, { kind: 'paused', caseId: 'jan-vat' }, { kind: 'payment', itemId: 'jan-zus' },
  ] as const;
  agents.forEach((agent, i) => {
    s = appReducer(s, { type: 'chatAppend', message: { id: `m${i}`, role: i === 3 ? 'user' : 'assistant', text: 't', at: 'x', agent } });
  });
  saveState(st, s);
  const raw = JSON.parse(st.getItem(STORAGE_KEY)!);
  raw.byPersona.jan.chat.push(
    { id: 'bad1', role: 'assistant', text: 't', at: 'x', agent: { kind: 'step', caseId: 'jan-vat' } },
    { id: 'bad2', role: 'assistant', text: 't', at: 'x', agent: { kind: 'nieznany', caseId: 'jan-vat' } },
    { id: 'bad3', role: 'assistant', text: '', at: 'x', agent: { kind: 'intro', caseId: 'jan-vat' } },
  );
  delete raw.byPersona.jan.paid;
  st.setItem(STORAGE_KEY, JSON.stringify(raw));
  const back = loadState(st)!;
  expect(back.byPersona.jan.chat.map((m) => m.agent)).toEqual(agents);
  expect(back.byPersona.jan.paid).toEqual([]);
});

test.each([false, true])('usunięcie pisma przeżywa odświeżenie (w archiwum: %s)', archived => {
  const st = mem();
  const action = { type: 'deleteLetter', letterId: 'pismo-1' } as const;
  let s = appReducer(initialAppState('marta'), { type: 'archiveLetter', letterId: action.letterId, archived });
  s = appReducer(s, action);
  s = appReducer(s, action);
  saveState(st, s);
  const saved = loadState(st)!.byPersona.marta;
  expect(saved.archivedLetters).toEqual([]);
  expect(saved.deletedLetters).toEqual([action.letterId]);
});

test('zachowuje postęp po zmianie nazwy aplikacji', () => {
  const st = mem();
  const state = initialAppState('jan');
  st.setItem(LEGACY_KEY, JSON.stringify(state));
  const loaded = loadState(st)!;
  expect(loaded.personaId).toBe('jan');
  saveState(st, loaded);
  expect(st.getItem(LEGACY_KEY)).toBeNull();
  expect(loadState(st)).toEqual(loaded);
});
