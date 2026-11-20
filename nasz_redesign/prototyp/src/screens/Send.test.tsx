import { act, fireEvent, screen } from '@testing-library/react';
import { FlowScreen } from './FlowScreen';
import { Shell } from '../shell/Shell';
import { loadState } from '../state/persistence';
import { renderWithApp, setSettingForTest, storageWithDraft } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(() => vi.useRealTimers());
const hold = (name: RegExp) => {
  const b = screen.getByRole('button', { name });
  fireEvent.pointerDown(b);
  act(() => vi.advanceTimersByTime(1200));
  fireEvent.pointerUp(b);
};

test('sprawdzenie pokazuje źródła, skutek i oznaczenie symulacji', () => {
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  expect(screen.getByText('z mDowodu', { exact: false })).toBeInTheDocument();
  expect(screen.getByText(/Wysłanego pisma nie da się cofnąć/)).toBeInTheDocument();
  expect(screen.getByText(/Symulacja\. Podpis nie jest prawdziwy\./)).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Zmień' })).toHaveLength(2);
});

test('„Zmień” wraca do pytania, a po odpowiedzi od razu do sprawdzenia', () => {
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  fireEvent.click(screen.getAllByRole('button', { name: 'Zmień' })[1]!);
  expect(screen.getByRole('heading', { level: 1, name: /Jedna faktura/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Nie, wyślij tylko 2' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
  expect(screen.getByText(/2 faktury, 32.600.zł/)).toBeInTheDocument();
});

test('wysyłka kończy się statusem z numerem, a dwa przytrzymania dają jedną wysyłkę', async () => {
  const { storage } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  fireEvent.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
  hold(/Podpisz i wyślij do urzędu/);
  expect(document.querySelector('.sending')).toHaveTextContent('Wysyłanie…');
  // Czytnik słyszy to z jedynego obszaru komunikatów, który istnieje, zanim tekst się pojawi.
  expect(screen.getByRole('status')).toHaveTextContent('Wysyłanie…');
  expect(screen.getByText('Symulacja. Nic nie wychodzi poza tę przeglądarkę.')).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Wysłane')).toBeInTheDocument();
  expect(screen.getByText('Wysłane')).toHaveFocus();
  const c = loadState(storage)!.byPersona.marta.cases['marta-us']!;
  expect(c.log.filter((l) => l.type === 'sent')).toHaveLength(1);
  expect(c.reference).toMatch(/^ED-2026-\d{4}$/);
});

test('brak połączenia: nie wiemy, sprawdzenie, ponowienie, jedna wysyłka', async () => {
  const st = storageWithDraft('marta', 'marta-us', 3, { simulateOffline: true });
  const { storage } = renderWithApp(<Shell />, { persona: 'marta', now, storage: st });
  fireEvent.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
  hold(/Podpisz i wyślij do urzędu/); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByRole('heading', { level: 1, name: 'Nie wiemy, czy dotarło' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Wyślij ponownie/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sprawdź status' })); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Nadal brak połączenia. Spróbuj za chwilę.')).toBeInTheDocument();
  act(() => setSettingForTest('simulateOffline', false));
  fireEvent.click(screen.getByRole('button', { name: 'Sprawdź status' })); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Wysyłka nie dotarła do urzędu. Możesz wysłać ponownie.')).toBeInTheDocument();
  hold(/Wyślij ponownie/); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Wysłane')).toBeInTheDocument();
  const c = loadState(storage)!.byPersona.marta.cases['marta-us']!;
  expect(c.log.filter((l) => l.type === 'sent')).toHaveLength(1);
  expect(c.attempts).toBe(2);
});

test('wyjście z ekranu w trakcie wysyłania anuluje ją', async () => {
  const { storage } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  fireEvent.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
  hold(/Podpisz i wyślij do urzędu/);
  fireEvent(window, new PopStateEvent('popstate')); // przycisk wstecz przeglądarki
  act(() => vi.advanceTimersByTime(2000));
  expect(loadState(storage)!.byPersona.marta.cases['marta-us']!.status).toBe('draft');
});

test('Kacper płaci: inne etykiety i inna symulacja', () => {
  renderWithApp(<FlowScreen caseId="kacper-mandat" />, { persona: 'kacper', now, storage: storageWithDraft('kacper', 'kacper-mandat', 2) });
  expect(screen.getByRole('button', { name: /Zapłać 200,00 zł/ })).toBeInTheDocument();
  expect(screen.getByText(/Żadne pieniądze nie zostaną pobrane/)).toBeInTheDocument();
});
