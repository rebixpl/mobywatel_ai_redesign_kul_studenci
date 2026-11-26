import { screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp, storageWithSentCase } from '../test/render';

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

test('pismo, na które trzeba odpowiedzieć, stoi na górze z terminem, reszta niżej; pismo ze sprawą prowadzi do niej', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  const todo = within(screen.getByRole('group', { name: 'Do odpowiedzi' })).getAllByRole('button');
  expect(todo).toHaveLength(1);
  expect(todo[0]).toHaveTextContent('Wezwanie do przedłożenia dokumentów');
  expect(todo[0]).toHaveTextContent('Zostało 6 dni');
  expect(todo[0]).toHaveTextContent('pon. 23.11');
  const rest = within(screen.getByRole('group', { name: 'Pozostałe pisma' })).getAllByRole('button');
  expect(rest).toHaveLength(1);
  expect(rest[0]).toHaveTextContent('Decyzja podatkowa 2026');
  expect(rest[0]).not.toHaveTextContent('Zostało');
  const rows = todo;
  await user.click(rows[0]!);
  await user.click(screen.getByRole('button', { name: 'Przejdź do sprawy' }));
  expect(screen.getByRole('heading', { level: 1, name: /Urząd prosi o 3 faktury/ })).toBeInTheDocument();
});

test('przełączniki wyglądu zmieniają tryb aplikacji', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: /Profil: Ewa Nowak/ }));
  const dialog = screen.getByRole('dialog', { name: 'Twój profil' });
  expect(within(dialog).getByText('Ewa Nowak')).toBeInTheDocument();
  expect(within(dialog).getByText(/^PESEL \d{11}$/)).toBeInTheDocument();
  expect(within(dialog).queryByText(/57 lat|nauczycielka/)).not.toBeInTheDocument();
  await user.click(screen.getByRole('switch', { name: 'Większy tekst' }));
  expect(container.querySelector('.app')).toHaveAttribute('data-large', 'on');
  expect(screen.getByRole('switch', { name: 'Większy tekst' })).toHaveAttribute('aria-checked', 'true');
});

test('„O aplikacji” mówi, czym jest aplikacja i co w niej jest', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: /Profil: Jan Wiśniewski/ }));
  await user.click(screen.getByRole('button', { name: /O aplikacji/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'O aplikacji' })).toBeInTheDocument();
  expect(screen.getByText(/Koncepcja nowego mObywatela z asystentem AI/)).toBeInTheDocument();
  expect(screen.getByText(/Osoby, pisma i numery w pokazie są fikcyjne/)).toBeInTheDocument();
  expect(within(screen.getByRole('group', { name: 'Co znajdziesz w aplikacji' })).getByText('Asystent AI')).toBeInTheDocument();
  expect(screen.queryByText('Czego nie robi')).toBeNull();
});

test('stare pismo pokazuje datę zamiast „200 dni temu”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  const old = screen.getByRole('button', { name: /Decyzja podatkowa 2026/ });
  expect(old).toHaveTextContent('01.05.2026');
  expect(old).not.toHaveTextContent('dni temu');
  expect(screen.getByRole('button', { name: /Wezwanie do przedłożenia/ })).toHaveTextContent('wczoraj');
});

test('po wysłaniu odpowiedzi pismo wraca do zwykłej listy, bez terminu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  expect(screen.queryByRole('group', { name: 'Do odpowiedzi' })).toBeNull();
  expect(screen.queryByRole('group', { name: 'Pozostałe pisma' })).toBeNull();
  const rows = within(screen.getByRole('list')).getAllByRole('button');
  expect(rows.map((r) => r.querySelector('b')?.textContent)).toEqual(['Wezwanie do przedłożenia dokumentów', 'Decyzja podatkowa 2026']);
  expect(rows[0]).not.toHaveTextContent('Zostało');
});

test('skrzynka bez pism do odpowiedzi to jedna lista bez nagłówków', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  expect(screen.queryByText('Do odpowiedzi')).toBeNull();
  expect(screen.queryByText('Pozostałe pisma')).toBeNull();
  expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(1);
});

test('tytuł stoi obok przycisku wstecz, bez podtytułu z licznikiem', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  const title = screen.getByRole('heading', { level: 1, name: 'Skrzynka' });
  expect(title.parentElement).toContainElement(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.queryByText(/nieprzeczytane pismo|Wszystko przeczytane/)).toBeNull();
});

test('pismo zostaje w „Do odpowiedzi”, gdy nie wiadomo, czy odpowiedź dotarła', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us', false) });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  expect(within(screen.getByRole('group', { name: 'Do odpowiedzi' })).getByRole('button')).toHaveTextContent('Zostało 6 dni');
});
