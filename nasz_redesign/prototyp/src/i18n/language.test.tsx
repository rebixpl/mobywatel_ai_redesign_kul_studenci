import { screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

async function openLanguage(user: ReturnType<typeof renderWithApp>['user']) {
  await user.click(screen.getByRole('button', { name: 'Profil: Marta Kowalska' }));
  await user.click(within(screen.getByRole('dialog', { name: 'Twój profil' })).getByRole('button', { name: /^Język/ }));
}

test('wybór języka z profilu: angielski zmienia ekran Dziś i atrybut lang', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await openLanguage(user);
  const dialog = screen.getByRole('dialog', { name: 'Język' });
  expect(within(dialog).getByRole('radio', { name: 'Polski' })).toHaveAttribute('aria-checked', 'true');
  await user.click(within(dialog).getByRole('radio', { name: 'English' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.documentElement.lang).toBe('en');
  expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Upcoming deadlines' })).toBeInTheDocument();
  expect(screen.getByText('Reply needed')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Do it with the assistant' })).toBeInTheDocument();
});

test('po ukraińsku pasek zakładek i kafel sprawy są przetłumaczone', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await openLanguage(user);
  await user.click(screen.getByRole('radio', { name: 'Українська' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Сьогодні' })).toBeInTheDocument();
  expect(screen.getByText('Потрібна відповідь')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Документи' })).toBeInTheDocument();
  expect(screen.getByText('Залишилося 6 днів')).toBeInTheDocument();
});

test('w profilu jest wiersz języka, który otwiera wybór', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Profil: Marta Kowalska' }));
  const profile = screen.getByRole('dialog', { name: 'Twój profil' });
  await user.click(within(profile).getByRole('button', { name: /^Język/ }));
  expect(screen.getByRole('dialog', { name: 'Język' })).toBeInTheDocument();
});

test('pasek u góry to godło, tytuł ekranu, Skrzynka i profil, bez flagi języka', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  const bar = screen.getByRole('heading', { level: 1, name: 'Dziś' }).closest('.n-top')!;
  expect(bar).not.toBeNull();
  expect(within(bar as HTMLElement).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
    'Strona główna', 'Skrzynka, 1 nieprzeczytana', 'Profil: Marta Kowalska',
  ]);
});

test('„Wstecz” w wyborze języka wraca do profilu, z którego go otwarto', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await openLanguage(user);
  await user.click(within(screen.getByRole('dialog', { name: 'Język' })).getByRole('button', { name: 'Wstecz' }));
  expect(await screen.findByRole('dialog', { name: 'Twój profil' })).toBeInTheDocument();
});
