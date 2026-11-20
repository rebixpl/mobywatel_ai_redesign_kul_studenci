import { render, screen } from '@testing-library/react';
import { Timeline } from './Timeline';
import { StageBar } from './StageBar';
import { ProgressBar } from './ProgressBar';
import { TabBar } from './TabBar';

test('oś podaje stan etapów tekstem', () => {
  render(<Timeline stages={[{ label: 'Pismo odebrane', state: 'done' }, { label: 'Doręczenie', state: 'now' }, { label: 'Decyzja', state: 'todo' }]} />);
  expect(screen.getByText('Pismo odebrane').closest('li')).toHaveTextContent('zakończone');
  expect(screen.getByText('Doręczenie').closest('li')).toHaveTextContent('w toku');
  expect(screen.getByText('Decyzja').closest('li')).toHaveTextContent('przed nami');
});

test('pasek etapów i postęp mają opis dla czytników', () => {
  render(<StageBar stages={[{ short: 'Pismo', state: 'done' }, { short: 'Odpowiedź', state: 'now' }, { short: 'Wysyłka', state: 'todo' }]} />);
  expect(screen.getByText('Odpowiedź, w toku')).toHaveClass('sr-only');
  expect(screen.getByText('Krok 2 z 3: Odpowiedź, potem wysyłka')).toBeInTheDocument();
  render(<StageBar detail="pytanie 2 z 5" stages={[{ short: 'Pismo', state: 'done' }, { short: 'Odpowiedź', state: 'now' }, { short: 'Wysyłka', state: 'todo' }]} />);
  expect(screen.getByText('Odpowiedź: pytanie 2 z 5, potem wysyłka')).toBeInTheDocument();
  render(<ProgressBar current={2} total={4} />);
  expect(screen.getByRole('progressbar', { name: 'Pytanie 2 z 4' })).toBeInTheDocument();
});

test('pasek zakładek to nawigacja z aktywną pozycją i przyciskiem asystenta', () => {
  render(<TabBar tab="documents" onTab={() => {}} onAssistant={() => {}} />);
  expect(screen.getByRole('navigation', { name: 'Główna' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Dokumenty' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('button', { name: 'Dziś' })).not.toHaveAttribute('aria-current');
  expect(screen.getByRole('button', { name: 'Asystent' })).toBeInTheDocument();
});
