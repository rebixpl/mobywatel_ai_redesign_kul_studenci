import { act, render, screen, waitFor } from '@testing-library/react';
import { AppProvider, useApp, useCase, withCaseProgress } from './AppProvider';
import { PERSONAS } from '../domain/personas';
import { CASES } from '../domain/cases';
import { initialCaseState } from '../domain/caseEngine';
import { STORAGE_KEY, loadState, saveState } from './persistence';
import { appReducer, initialAppState } from './appReducer';
import { memoryStorage } from '../test/render';
import { makeId, makeReference } from './effects';

function Probe() {
  const { state, persona, now, dispatch } = useApp();
  const { state: c, send } = useCase(persona.heroCaseId);
  return (
    <div>
      <p data-testid="persona">{persona.firstName}</p>
      <p data-testid="status">{c.status}</p>
      <p data-testid="step">{c.stepIndex}</p>
      <p data-testid="year">{now.getFullYear()}</p>
      <p data-testid="stack">{state.nav.stack.length}</p>
      <button onClick={() => send({ type: 'start', at: 'x' })}>start</button>
      <button onClick={() => dispatch({ type: 'push', screen: { name: 'inbox' } })}>ekran-z-probe</button>
      <button onClick={() => dispatch({ type: 'hideItem', itemId: 'x' })}>ukryj</button>
    </div>
  );
}

const fixedNow = () => new Date(2026, 10, 17, 9, 41);

afterEach(() => window.history.replaceState(null, '', '/'));

test('uszkodzony zapis: start czysty, bez błędu', () => {
  const st = memoryStorage();
  st.setItem(STORAGE_KEY, '{zepsute');
  render(<AppProvider storage={st} now={fixedNow}><Probe /></AppProvider>);
  expect(screen.getByTestId('persona')).toHaveTextContent('Marta');
  expect(screen.getByTestId('status')).toHaveTextContent('new');
  expect(screen.getByTestId('year')).toHaveTextContent('2026');
});

test('brak pamięci: aplikacja działa w pamięci', () => {
  render(<AppProvider storage={null} now={fixedNow}><Probe /></AppProvider>);
  act(() => screen.getByText('start').click());
  expect(screen.getByTestId('status')).toHaveTextContent('draft');
});

test('po „odświeżeniu” szkic wraca', () => {
  const st = memoryStorage();
  const first = render(<AppProvider storage={st} now={fixedNow} initialPersona="jan"><Probe /></AppProvider>);
  act(() => screen.getByText('start').click());
  first.unmount();
  render(<AppProvider storage={st} now={fixedNow}><Probe /></AppProvider>);
  expect(screen.getByTestId('persona')).toHaveTextContent('Jan');
  expect(screen.getByTestId('status')).toHaveTextContent('draft');
});

test('parametr ?osoba= ma pierwszeństwo przed zapisem', () => {
  const st = memoryStorage();
  const first = render(<AppProvider storage={st} now={fixedNow} initialPersona="jan"><Probe /></AppProvider>);
  first.unmount();
  window.history.replaceState(null, '', '/?osoba=kacper');
  render(<AppProvider storage={st} now={fixedNow}><Probe /></AppProvider>);
  expect(screen.getByTestId('persona')).toHaveTextContent('Kacper');
});

test('numery i identyfikatory', () => {
  expect(makeReference('ED', new Date(2026, 10, 17), () => 0.3471)).toBe('ED-2026-4123');
  expect(makeReference('MP', new Date(2027, 0, 2), () => 0)).toBe('MP-2027-1000');
  expect(makeId(() => 0.5)).toMatch(/^[a-z0-9]{6,}$/);
});

// ——— historia przeglądarki ———

function NavProbe() {
  const { state, dispatch } = useApp();
  return (
    <div>
      <p data-testid="nav">{state.nav.stack.length}{state.nav.sheet ? '+arkusz' : ''}</p>
      <button onClick={() => dispatch({ type: 'push', screen: { name: 'inbox' } })}>ekran</button>
      <button onClick={() => dispatch({ type: 'openSheet', sheet: { name: 'profile' } })}>arkusz</button>
      <button onClick={() => dispatch({ type: 'pop' })}>wstecz</button>
    </div>
  );
}

/** Przejścia po historii w jsdom są asynchroniczne. */
const settle = () => act(() => new Promise((r) => setTimeout(r, 30)));
const click = (name: string) => act(() => screen.getByText(name).click());

test('Wstecz w przeglądarce zamyka arkusz, potem ekran', async () => {
  render(<AppProvider storage={null} now={fixedNow}><NavProbe /></AppProvider>);
  click('ekran');
  click('arkusz');
  act(() => window.history.back());
  await waitFor(() => expect(screen.getByTestId('nav')).toHaveTextContent(/^1$/));
  act(() => window.history.back());
  await waitFor(() => expect(screen.getByTestId('nav')).toHaveTextContent(/^0$/));
});

test('Wstecz w aplikacji zdejmuje też wpis historii, bez pustych naciśnięć', async () => {
  window.history.replaceState({ test: 'start' }, '');
  render(<AppProvider storage={null} now={fixedNow}><NavProbe /></AppProvider>);
  click('ekran');
  click('arkusz');
  click('wstecz');
  click('wstecz');
  await settle();
  expect(window.history.state?.test).toBe('start');
});

test('po odświeżeniu w głębi aplikacji start niczego nie cofa, a Wstecz przeskakuje wpisy starej sesji', async () => {
  // Poprzednia sesja (inny sid) zostawiła wpis startowy i dwa wpisy ekranów, a strona odświeżyła się na ostatnim.
  window.history.replaceState({ sdz: 0, sid: 'stara' }, '');
  window.history.pushState({ sdz: 1, sid: 'stara' }, '');
  window.history.pushState({ sdz: 2, sid: 'stara' }, '');
  const before = window.history.length;
  render(<AppProvider storage={null} now={fixedNow}><NavProbe /></AppProvider>);
  await settle();
  // Start nie rusza historii (nie może wyjść poza aplikację).
  expect(window.history.length).toBe(before);
  expect(window.history.state?.sid).not.toBe('stara');
  // Wstecz z nowo otwartego ekranu zamyka ekran.
  click('ekran');
  act(() => window.history.back());
  await waitFor(() => expect(screen.getByTestId('nav')).toHaveTextContent(/^0$/));
  // Kolejne Wstecz nie zatrzymuje się na pustych wpisach starej sesji.
  act(() => window.history.back());
  await waitFor(() => expect(window.history.state?.sid).not.toBe('stara'));
});

test('Dalej w przeglądarce nie zamyka ekranu', async () => {
  render(<AppProvider storage={null} now={fixedNow}><NavProbe /></AppProvider>);
  click('ekran');
  click('arkusz');
  act(() => window.history.back());
  await waitFor(() => expect(screen.getByTestId('nav')).toHaveTextContent(/^1$/));
  act(() => window.history.forward());
  await settle();
  expect(screen.getByTestId('nav')).toHaveTextContent(/^1$/);
});

// ——— dwie karty ———

test('zmiana samej nawigacji niczego nie zapisuje', () => {
  const st = memoryStorage();
  const setItem = vi.spyOn(st, 'setItem');
  render(<AppProvider storage={st} now={fixedNow}><NavProbe /></AppProvider>);
  setItem.mockClear();
  click('ekran');
  click('arkusz');
  expect(setItem).not.toHaveBeenCalled();
});

test('zmiana z drugiej karty trafia do tej, bez zmiany osoby i bez zapisu echem', () => {
  const st = memoryStorage();
  render(<AppProvider storage={st} now={fixedNow}><Probe /></AppProvider>);
  click('ekran-z-probe');
  expect(screen.getByTestId('stack')).toHaveTextContent('1');
  // Druga karta: Jan na wierzchu, Marta zaczęła swoją sprawę.
  let other = initialAppState('jan');
  other = appReducer(other, { type: 'selectPersona', personaId: 'marta' });
  other = appReducer(other, { type: 'case', caseId: 'marta-us', action: { type: 'start', at: 'x' } });
  other = appReducer(other, { type: 'selectPersona', personaId: 'jan' });
  saveState(st, other);
  const setItem = vi.spyOn(st, 'setItem');
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY })); });
  expect(screen.getByTestId('persona')).toHaveTextContent('Marta');
  expect(screen.getByTestId('status')).toHaveTextContent('draft');
  expect(screen.getByTestId('stack')).toHaveTextContent('1');
  expect(setItem).not.toHaveBeenCalled();
  // Następna zmiana w tej karcie zapisuje już dane z obu kart.
  click('ukryj');
  const saved = loadState(st)!;
  expect(saved.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(saved.byPersona.marta.hiddenItems).toEqual(['x']);
  expect(saved.personaId).toBe('marta');
});

test('zegar aplikacji idzie sam, bez klikania: po pełnej minucie `now` pokazuje nową minutę', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 10, 17, 9, 41, 30));
  function Minute() { return <p data-testid="min">{useApp().now.getMinutes()}</p>; }
  try {
    render(<AppProvider storage={memoryStorage()}><Minute /></AppProvider>);
    expect(screen.getByTestId('min')).toHaveTextContent('41');
    act(() => { vi.advanceTimersByTime(31_000); });
    expect(screen.getByTestId('min')).toHaveTextContent('42');
    act(() => { vi.advanceTimersByTime(60_000); });
    expect(screen.getByTestId('min')).toHaveTextContent('43');
  } finally {
    vi.useRealTimers();
  }
});

test('po zapłacie mandatu prawo jazdy wychodzi z „Wymaga uwagi”, punkty zostają w statusie; alarm dowodu Ewy zostaje', () => {
  const kacper = PERSONAS.kacper;
  const paid = { 'kacper-mandat': { ...initialCaseState(CASES['kacper-mandat']!), status: 'sent' as const } };
  const licence = (p: typeof kacper) => p.documents.find((d) => d.kind === 'prawo-jazdy')!.status;
  expect(licence(withCaseProgress(kacper, {}))).toEqual({ tone: 'warn', text: '3 z 20 punktów' });
  expect(licence(withCaseProgress(kacper, paid))).toEqual({ tone: 'ok', text: '3 z 20 punktów' });
  const ewa = PERSONAS.ewa;
  const sent = { 'ewa-dowod': { ...initialCaseState(CASES['ewa-dowod']!), status: 'sent' as const } };
  expect(withCaseProgress(ewa, sent).documents.find((d) => d.kind === 'mdowod')!.status.tone).toBe('alert');
});

test('pismo z KRK z PDF przychodzi dopiero po zakończeniu sprawy i tylko przy zaświadczeniu elektronicznym', () => {
  const z = PERSONAS.zuzanna;
  const def = CASES['zuzanna-krk']!;
  const has = (p: typeof z) => p.inbox.some((l) => l.id === 'zuzanna-krk-gotowe');
  const at = (status: 'sent' | 'delivered', optionId: string) => ({ 'zuzanna-krk': { ...initialCaseState(def), status, answers: { forma: { kind: 'choice' as const, optionId } } } });
  expect(has(withCaseProgress(z, {}))).toBe(false);
  expect(has(withCaseProgress(z, at('sent', 'elektroniczne')))).toBe(false);
  expect(has(withCaseProgress(z, at('delivered', 'elektroniczne')))).toBe(true);
  expect(has(withCaseProgress(z, at('delivered', 'poczta')))).toBe(false);
  // Zaświadczenie nie jest dokumentem w Dokumentach, tylko plikiem PDF.
  expect(withCaseProgress(z, at('delivered', 'elektroniczne')).documents.map((d) => d.kind)).toEqual(['mdowod', 'prawo-jazdy']);
});
