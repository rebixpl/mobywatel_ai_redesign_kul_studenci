import { act, render, screen } from '@testing-library/react';
import { AppProvider, useApp, useCase } from './AppProvider';
import { STORAGE_KEY } from './persistence';
import { memoryStorage } from '../test/render';
import { makeId, makeReference } from './effects';

function Probe() {
  const { state, persona, now } = useApp();
  const { state: c, send } = useCase(persona.heroCaseId);
  return (
    <div>
      <p data-testid="persona">{persona.firstName}</p>
      <p data-testid="status">{c.status}</p>
      <p data-testid="step">{c.stepIndex}</p>
      <p data-testid="year">{now.getFullYear()}</p>
      <p data-testid="stack">{state.nav.stack.length}</p>
      <button onClick={() => send({ type: 'start', at: 'x' })}>start</button>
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
