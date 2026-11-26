import { act, fireEvent, render, screen } from '@testing-library/react';
import { FACE_ID_MS } from './FaceId';
import { HoldButton } from './HoldButton';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('potwierdza dopiero po pełnym przytrzymaniu, tylko raz', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Podpisz i wyślij" holdLabel="Przytrzymaj, żeby podpisać" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Podpisz i wyślij/ });
  fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(1199));
  expect(onConfirm).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  // Najpierw Face ID, dopiero po nim potwierdzenie.
  expect(screen.getByRole('status')).toHaveTextContent('Face ID');
  expect(onConfirm).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(FACE_ID_MS));
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('status')).toBeNull();
  fireEvent.pointerUp(b); fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(2000 + FACE_ID_MS));
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

test('puszczenie przed czasem anuluje', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Zapłać/ });
  fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(600)); fireEvent.pointerUp(b);
  act(() => vi.advanceTimersByTime(2000));
  expect(onConfirm).not.toHaveBeenCalled();
});

test('wyjście wskaźnika i utrata fokusu anulują', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Zapłać/ });
  fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(600)); fireEvent.pointerLeave(b);
  fireEvent.keyDown(b, { key: 'Enter' }); act(() => vi.advanceTimersByTime(600)); fireEvent.blur(b);
  act(() => vi.advanceTimersByTime(2000));
  expect(onConfirm).not.toHaveBeenCalled();
});

test('działa z klawiatury', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Zapłać/ });
  fireEvent.keyDown(b, { key: ' ' }); fireEvent.keyDown(b, { key: ' ', repeat: true });
  act(() => vi.advanceTimersByTime(1200 + FACE_ID_MS));
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

test('pod przyciskiem jest stała podpowiedź', () => {
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj, żeby zapłacić" onConfirm={() => {}} />);
  expect(screen.getByText('Przytrzymaj, żeby zapłacić')).toBeInTheDocument();
});

test('czytnik ekranu: aktywacja bez przytrzymania (samo kliknięcie) potwierdza raz', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Zapłać/ });
  fireEvent.click(b);
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(b).toBeDisabled();
});

test('krótkie kliknięcie myszą lub palcem nadal nie potwierdza', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Zapłać/ });
  fireEvent.pointerDown(b); fireEvent.pointerUp(b); fireEvent.click(b);
  act(() => vi.advanceTimersByTime(2000));
  expect(onConfirm).not.toHaveBeenCalled();
});
