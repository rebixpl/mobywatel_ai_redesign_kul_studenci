import { screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('otwarcie pisma zdejmuje je z licznika', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka, 1 nieprzeczytana/ }));
  expect(screen.getByRole('button', { name: /Decyzja o stypendium rektora/ })).toHaveTextContent('nieprzeczytane');
  await user.click(screen.getByRole('button', { name: /Decyzja o stypendium rektora/ }));
  await user.keyboard('{Escape}');
  expect(screen.getByRole('button', { name: /Decyzja o stypendium rektora/ })).not.toHaveTextContent('nieprzeczytane');
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('button', { name: 'Skrzynka, brak nieprzeczytanych' })).toBeInTheDocument();
});

test('pisma są od najnowszego, a pismo ze sprawą prowadzi do niej', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  const rows = within(screen.getByRole('list')).getAllByRole('button');
  expect(rows[0]).toHaveTextContent('Wezwanie do przedłożenia dokumentów');
  expect(rows[1]).toHaveTextContent('Decyzja podatkowa 2026');
  await user.click(rows[0]!);
  await user.click(screen.getByRole('button', { name: 'Przejdź do sprawy' }));
  expect(screen.getByRole('heading', { level: 1, name: /Urząd prosi o 3 faktury/ })).toBeInTheDocument();
});

test('przełączniki wyglądu zmieniają tryb aplikacji', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: /Profil: Ewa Nowak/ }));
  const dialog = screen.getByRole('dialog', { name: 'Twój profil' });
  expect(within(dialog).getByText('Ewa Nowak')).toBeInTheDocument();
  expect(within(dialog).getByText(/^PESEL ••••••• \d{4}$/)).toBeInTheDocument();
  expect(within(dialog).queryByText(/Lublin|57 lat|nauczycielka/)).not.toBeInTheDocument();
  await user.click(screen.getByRole('switch', { name: 'Większy tekst' }));
  expect(container.querySelector('.app')).toHaveAttribute('data-large', 'on');
  expect(screen.getByRole('switch', { name: 'Większy tekst' })).toHaveAttribute('aria-checked', 'true');
});

test('„O prototypie” mówi wprost, czym prototyp nie jest', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: /Profil: Jan Wiśniewski/ }));
  await user.click(screen.getByRole('button', { name: 'O prototypie' }));
  expect(screen.getByRole('heading', { level: 1, name: 'O prototypie' })).toBeInTheDocument();
  expect(screen.getByText(/To nie jest aplikacja mObywatel ani usługa administracji publicznej/)).toBeInTheDocument();
  expect(screen.getByText(/Nic nie jest wysyłane do urzędów/)).toBeInTheDocument();
});

test('stare pismo pokazuje datę zamiast „200 dni temu”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  const old = screen.getByRole('button', { name: /Decyzja podatkowa 2026/ });
  expect(old).toHaveTextContent('01.05.2026');
  expect(old).not.toHaveTextContent('dni temu');
  expect(screen.getByRole('button', { name: /Wezwanie do przedłożenia/ })).toHaveTextContent('wczoraj');
});
