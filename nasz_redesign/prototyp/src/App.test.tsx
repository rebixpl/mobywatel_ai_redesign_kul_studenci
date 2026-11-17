import { render, screen } from '@testing-library/react';
import App from './App';

test('aplikacja ma główny obszar treści', () => {
  render(<App />);
  expect(screen.getByRole('main')).toBeInTheDocument();
});
