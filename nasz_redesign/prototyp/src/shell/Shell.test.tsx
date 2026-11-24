import { act, screen } from '@testing-library/react';
import { Shell, useAnnounce } from './Shell';
import { renderWithApp, setSettingForTest } from '../test/render';
import { useApp } from '../state/AppProvider';

test('powłoka ustawia tryby na kontenerze aplikacji', async () => {
  const { container } = renderWithApp(<Shell />);
  const app = container.querySelector('.app')!;
  expect(app).toHaveAttribute('data-contrast', 'off');
  expect(app).toHaveAttribute('data-large', 'off');
  expect(screen.getByRole('main')).toBeInTheDocument();
});

test('pasek stanu w ramce pokazuje godzinę z zegara aplikacji', () => {
  renderWithApp(<Shell />, { now: new Date(2026, 10, 17, 9, 41) });
  expect(screen.getByText('9:41')).toBeInTheDocument();
});

test('jeden globalny obszar komunikatów, który znika po 4 s', () => {
  vi.useFakeTimers();
  let announce: (t: string) => void = () => {};
  function Grab() { announce = useAnnounce(); return null; }
  renderWithApp(<Shell><Grab /></Shell>);
  expect(screen.getAllByRole('status')).toHaveLength(1);
  act(() => announce('Szkic zapisany.'));
  expect(screen.getByRole('status')).toHaveTextContent('Szkic zapisany.');
  act(() => { vi.advanceTimersByTime(4100); });
  expect(screen.getByRole('status')).toHaveTextContent('');
  vi.useRealTimers();
});

test('zmiana osoby czyści komunikat poprzedniej osoby', () => {
  let announce: (t: string) => void = () => {};
  let dispatch: ReturnType<typeof useApp>['dispatch'] = () => {};
  function Grab() { announce = useAnnounce(); dispatch = useApp().dispatch; return null; }
  renderWithApp(<Shell><Grab /></Shell>, { persona: 'jan' });
  act(() => announce('Szkic zapisany. Wróć, gdy sprawdzisz fakturę.'));
  act(() => dispatch({ type: 'selectPersona', personaId: 'marta' }));
  expect(screen.getByRole('status')).toHaveTextContent('');
});

test('data-nav opisuje ostatnią zmianę widoku (dla animacji przejść)', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta' });
  const app = container.querySelector('.app')!;
  expect(app).toHaveAttribute('data-nav', 'none');
  await user.click(screen.getByRole('button', { name: /^Skrzynka/ }));
  expect(app).toHaveAttribute('data-nav', 'push');
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(app).toHaveAttribute('data-nav', 'pop');
  await user.click(screen.getByRole('button', { name: /^Dokumenty/ }));
  expect(app).toHaveAttribute('data-nav', 'tab');
  // Kierunek wsunięcia: zakładka dalej na pasku wjeżdża z prawej, wcześniejsza z lewej.
  expect(app).toHaveAttribute('data-dir', 'next');
  await user.click(screen.getByRole('button', { name: /^Dziś/ }));
  expect(app).toHaveAttribute('data-dir', 'prev');
  await user.click(screen.getByRole('button', { name: /^Profil/ }));
  expect(app).toHaveAttribute('data-nav', 'none');
});

test('symulowany brak połączenia widać w telefonie na każdym ekranie', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta' });
  expect(screen.queryByText('Brak połączenia')).not.toBeInTheDocument();
  act(() => setSettingForTest('simulateOffline', true));
  // Poza paskiem stanu, bo ten na telefonie jest ukryty.
  expect(screen.getByText('Brak połączenia').closest('.sb')).toBeNull();
  await user.click(screen.getByRole('button', { name: /^Skrzynka/ }));
  expect(screen.getByText('Brak połączenia')).toBeInTheDocument();
  act(() => setSettingForTest('simulateOffline', false));
  expect(screen.queryByText('Brak połączenia')).not.toBeInTheDocument();
});
