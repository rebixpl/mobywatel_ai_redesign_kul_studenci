import { appReducer, initialAppState } from './appReducer';
import { STORAGE_KEY, loadState, saveState } from './persistence';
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

test('uszkodzony zapis i zła wersja dają null', () => {
  const st = mem();
  st.setItem(STORAGE_KEY, '{nie json');
  expect(loadState(st)).toBeNull();
  st.setItem(STORAGE_KEY, JSON.stringify({ version: 0 }));
  expect(loadState(st)).toBeNull();
});

test('zapis bez sprawy którejś osoby daje null', () => {
  const st = mem();
  const s = initialAppState('marta');
  const broken = { ...s, byPersona: { ...s.byPersona, jan: { ...s.byPersona.jan, cases: {} } } };
  saveState(st, broken);
  expect(loadState(st)).toBeNull();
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
