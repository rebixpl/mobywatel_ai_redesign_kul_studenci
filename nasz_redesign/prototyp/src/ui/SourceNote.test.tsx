import { screen, within } from '@testing-library/react';
import { SourceNote } from './SourceNote';
import { renderWithApp } from '../test/render';

test('każde źródło to wiersz z ikoną, nazwą i rodzajem źródła; nagłówek tylko dla czytnika', () => {
  const { container } = renderWithApp(<SourceNote sources={[
    { label: 'Rejestr pojazdów (UFG)', icon: 'db' },
    { label: 'Pismo z e‑Doręczeń', detail: 'Odebrano wczoraj', icon: 'mail' },
    { label: 'Zeznanie PIT-37 za 2025 rok' },
  ]} />);
  const list = screen.getByRole('list', { name: 'Na podstawie' });
  expect(container.querySelector('.src-note small')).toHaveClass('sr-only');
  const rows = within(list).getAllByRole('listitem');
  expect(rows[0]!.querySelector('.src-ic .ic')).not.toBeNull();
  expect(rows[0]).toHaveTextContent('Rejestr pojazdów (UFG)Rejestr państwowy');
  // Własny opis źródła (data odbioru) ma pierwszeństwo przed rodzajem.
  expect(rows[1]).toHaveTextContent('Pismo z e‑DoręczeńOdebrano wczoraj');
  expect(rows[2]).toHaveTextContent(/^Zeznanie PIT-37 za 2025 rok$/);
});

test('w arkuszu nagłówek „Na podstawie” jest widoczny', () => {
  const { container } = renderWithApp(<SourceNote heading sources={[{ label: 'Rejestr pojazdów (UFG)', icon: 'db' }]} />);
  expect(container.querySelector('.src-note small')).not.toHaveClass('sr-only');
  expect(screen.getByRole('list', { name: 'Na podstawie' })).toBeInTheDocument();
});
