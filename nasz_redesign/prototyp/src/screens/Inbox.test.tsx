import { fireEvent, screen, waitFor, within } from '@testing-library/react';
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
  expect(screen.queryByRole('heading', { name: 'Do odpowiedzi' })).not.toBeInTheDocument();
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

test('przesunięcie pisma w lewo przenosi je do Archiwum (z „Cofnij”), a w Archiwum pismo da się przywrócić przyciskiem', async () => {
  Element.prototype.setPointerCapture ??= () => {};
  // jsdom nie ma PointerEvent: bez tego zdarzenie nie niesie clientX.
  (window as { PointerEvent?: unknown }).PointerEvent ??= class extends MouseEvent {};
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  const row = () => screen.queryByRole('button', { name: /Decyzja podatkowa 2026/ })?.closest<HTMLElement>('.n-swipe-fg') ?? null;
  const el = row()!;
  fireEvent.pointerDown(el, { clientX: 300, clientY: 10, button: 0 });
  fireEvent.pointerMove(el, { clientX: 290, clientY: 10 });
  fireEvent.pointerMove(el, { clientX: 160, clientY: 10 });
  fireEvent.pointerUp(el, { clientX: 160, clientY: 10 });
  await waitFor(() => expect(row()).toBeNull());
  expect(screen.getByText('Pismo jest w Archiwum.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Cofnij' }));
  expect(row()).toBeInTheDocument();

  // Bez gestu: przycisk w piśmie, potem Archiwum w prawym górnym rogu.
  await user.click(screen.getByRole('button', { name: /Decyzja podatkowa 2026/ }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Przenieś do Archiwum' }));
  await waitFor(() => expect(row()).toBeNull());
  await user.click(screen.getByRole('button', { name: 'Archiwum' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Archiwum' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Decyzja podatkowa 2026/ }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Przywróć do Skrzynki' }));
  await waitFor(() => expect(screen.getByText(/Archiwum jest puste/)).toBeInTheDocument());
});

test('zarchiwizowane nieprzeczytane pismo nie liczy się na ikonie Skrzynki', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka, 1 nieprzeczytana/ }));
  // Przesunięcie (bez otwierania, więc pismo zostaje nieprzeczytane).
  const el = screen.getByRole('button', { name: /Decyzja o stypendium rektora/ }).closest<HTMLElement>('.n-swipe-fg')!;
  fireEvent.pointerDown(el, { clientX: 300, clientY: 10, button: 0 });
  fireEvent.pointerMove(el, { clientX: 290, clientY: 10 });
  fireEvent.pointerMove(el, { clientX: 160, clientY: 10 });
  fireEvent.pointerUp(el, { clientX: 160, clientY: 10 });
  await waitFor(() => expect(screen.queryByRole('button', { name: /Decyzja o stypendium rektora/ })).toBeNull());
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('button', { name: 'Skrzynka, brak nieprzeczytanych' })).toBeInTheDocument();
});

test('przesunięcie w prawo w Skrzynce wymaga potwierdzenia usunięcia', async () => {
  Element.prototype.setPointerCapture ??= () => {};
  (window as { PointerEvent?: unknown }).PointerEvent ??= class extends MouseEvent {};
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  const swipeRight = () => {
    const row = screen.getByRole('button', { name: /Decyzja o stypendium/ }).closest<HTMLElement>('.n-swipe-fg')!;
    fireEvent.pointerDown(row, { clientX: 30, clientY: 10, button: 0 });
    fireEvent.pointerMove(row, { clientX: 165, clientY: 10 });
    fireEvent.pointerUp(row, { clientX: 165, clientY: 10 });
  };
  swipeRight();
  await user.click(screen.getByRole('button', { name: 'Anuluj' }));
  swipeRight();
  await user.click(screen.getByRole('button', { name: 'Usuń na stałe' }));
  expect(screen.getByText('Skrzynka jest pusta.')).toBeInTheDocument();
});
