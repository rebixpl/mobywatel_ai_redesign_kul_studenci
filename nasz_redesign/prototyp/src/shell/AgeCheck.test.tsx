import { act, screen, within } from '@testing-library/react';
import { renderWithApp } from '../test/render';
import { kiosk } from '../state/kiosk';
import { Shell } from './Shell';
import { DemoPanel } from './DemoPanel';

afterEach(() => { act(() => { kiosk.reset(); kiosk.setFaceMismatch(false); }); });

// W jsdom nie ma aparatu, więc pokaz idzie na zdjęciu z mDowodu (przy „Twarz się nie zgadza” innej osoby); wynik po ok. 3 s.
const scanAndWait = async (title: RegExp, still = 'Bez aparatu: pokaz na zdjęciu z mDowodu.') => {
  act(() => kiosk.scan());
  const dialog = screen.getByRole('dialog', { name: 'Sprawdzam, czy to Ty' });
  expect(within(dialog).getByText(still)).toBeInTheDocument();
  return screen.findByRole('dialog', { name: title }, { timeout: 4000 });
};

test('kasa skanuje kod Kacpra (20 lat): telefon potwierdza twarz, kasa dostaje „pełnoletni”', async () => {
  const { user } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'kacper' });
  const dialog = await scanAndWait(/^To Ty$/);
  expect(within(dialog).getByRole('status')).toHaveTextContent('Kasa dostała odpowiedź: pełnoletni. Możesz zapłacić.');
  expect(screen.getByText('Pełnoletność potwierdzona. Możesz zapłacić.')).toBeInTheDocument();
  await user.click(within(dialog).getByRole('button', { name: 'Gotowe' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('17-latek: tożsamość się zgadza, ale kasa dostaje „niepełnoletni” i wstrzymuje sprzedaż', async () => {
  renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'bartek' });
  const dialog = await scanAndWait(/nie masz jeszcze 18 lat/);
  expect(within(dialog).getByRole('status')).toHaveTextContent('niepełnoletni');
  expect(screen.getByText('Sprzedaż wstrzymana: klient nie ma 18 lat.')).toBeInTheDocument();
});

test('twarz się nie zgadza: kasa nic nie dostaje, można spróbować ponownie', async () => {
  const { user } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'kacper' });
  await user.click(screen.getByRole('switch', { name: /Twarz się nie zgadza/ }));
  const dialog = await scanAndWait(/To nie wygląda na Ciebie/, 'Bez aparatu: pokaz na zdjęciu innej osoby.');
  expect(within(dialog).getByRole('button', { name: 'Spróbuj ponownie' })).toBeInTheDocument();
  expect(screen.getByText('Tożsamość niepotwierdzona. Wezwano obsługę.')).toBeInTheDocument();
});

test('przycisk kasy działa dopiero, gdy telefon pokazuje kod QR', async () => {
  const { user } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'kacper' });
  expect(screen.getByRole('button', { name: 'Kasa skanuje kod' })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Kod QR' }));
  await user.click(screen.getByRole('button', { name: 'Pokaż kod QR' }));
  expect(screen.getByRole('button', { name: 'Kasa skanuje kod' })).toBeEnabled();
});

test('kasa skanuje kod z odwróconej karty w Dokumentach', async () => {
  const { user, container } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'marta' });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  const scan = screen.getByRole('button', { name: 'Kasa skanuje kod' });
  const card = within(container.querySelector<HTMLElement>('.n-card.front')!);
  expect(scan).toBeDisabled();
  await user.click(card.getByText('Marta Kowalska'));
  expect(scan).toBeEnabled();
  await user.click(card.getByRole('button', { name: 'Wróć do dokumentu' }));
  expect(scan).toBeDisabled();
  await user.click(card.getByText('Marta Kowalska'));
  await user.click(scan);
  expect(screen.getByRole('dialog', { name: 'Sprawdzam, czy to Ty' })).toBeInTheDocument();
});
