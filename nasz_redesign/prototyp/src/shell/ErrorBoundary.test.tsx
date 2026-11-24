import { fireEvent, render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';

test('błąd ekranu pokazuje komunikat z „Zacznij od nowa” zamiast pustej strony', () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  let broken = true;
  function Boom() {
    if (broken) throw new Error('zły zapis');
    return <p>Aplikacja działa</p>;
  }
  const onReset = vi.fn(() => { broken = false; });
  render(<ErrorBoundary onReset={onReset}><Boom /></ErrorBoundary>);
  expect(screen.getByRole('alert')).toHaveTextContent('Coś poszło nie tak');
  fireEvent.click(screen.getByRole('button', { name: 'Zacznij od nowa' }));
  expect(onReset).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Aplikacja działa')).toBeInTheDocument();
  quiet.mockRestore();
});
