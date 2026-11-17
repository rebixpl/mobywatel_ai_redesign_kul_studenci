import { act, screen } from '@testing-library/react';
import { Shell, useAnnounce } from './Shell';
import { renderWithApp } from '../test/render';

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
