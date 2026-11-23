import { screen, within } from '@testing-library/react';
import { renderWithApp, storageWithDraft, storageWithSentCase } from '../test/render';
import { DemoPanel } from './DemoPanel';
import { Shell } from './Shell';

const now = new Date(2026, 10, 17, 9, 41);
const app = () => <><Shell /><DemoPanel variant="side" /></>;

test('zmiana osoby podmienia całą aplikację i wskazówki', async () => {
  const { user } = renderWithApp(app(), { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Kacper/ }));
  expect(screen.getByRole('button', { name: 'Mandat 200 zł do zapłaty' })).toBeInTheDocument();
  expect(screen.queryByText(/Marto|Kowalska|PIT-37/)).not.toBeInTheDocument();
  expect(screen.getByText(/Zapłać mandat i zobacz różnicę/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^Kacper/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /^Marta/ })).toHaveAttribute('aria-pressed', 'false');
});

test('zmiana osoby w połowie sprawy nie gubi szkicu', async () => {
  const { user } = renderWithApp(app(), { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 2) });
  await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
  await user.click(screen.getByRole('button', { name: /Jan/ }));
  expect(screen.getByRole('button', { name: /^Profil: Jan/ })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Marta/ }));
  expect(screen.getByText(/Zostało 1 pytanie\./)).toBeInTheDocument();
});

test('„Urząd potwierdził odbiór” jest aktywne dopiero po wysłaniu', async () => {
  const { user } = renderWithApp(app(), { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  const b = screen.getByRole('button', { name: 'Urząd potwierdził odbiór' });
  expect(b).toBeEnabled();
  await user.click(b);
  expect(b).toBeDisabled();
});

test('przed wysłaniem „Urząd potwierdził odbiór” jest nieaktywne', () => {
  renderWithApp(app(), { persona: 'jan', now });
  expect(screen.getByRole('button', { name: 'Urząd potwierdził odbiór' })).toBeDisabled();
});

test('reset czyści tylko wybraną osobę', async () => {
  const { user } = renderWithApp(app(), { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  await user.click(screen.getByRole('button', { name: 'Zacznij tę osobę od nowa' }));
  expect(screen.getByRole('button', { name: 'Wypełnij samodzielnie' })).toBeInTheDocument();
});

test('reset jednej osoby nie rusza szkicu innej', async () => {
  const { user } = renderWithApp(app(), { persona: 'marta', now, storage: storageWithDraft('jan', 'jan-vat', 1) });
  await user.click(screen.getByRole('button', { name: 'Zacznij tę osobę od nowa' }));
  await user.click(screen.getByRole('button', { name: /Jan/ }));
  expect(screen.getByText(/Zostały 3 pytania\./)).toBeInTheDocument();
});

test('przełączniki panelu zmieniają ustawienia aplikacji', async () => {
  const { user, container } = renderWithApp(app(), { persona: 'marta', now });
  await user.click(screen.getByRole('switch', { name: 'Większy tekst' }));
  expect(container.querySelector('.app')).toHaveAttribute('data-large', 'on');
  await user.click(screen.getByRole('switch', { name: 'Symuluj brak połączenia' }));
  expect(screen.getByRole('switch', { name: 'Symuluj brak połączenia' })).toHaveAttribute('aria-checked', 'true');
});

test('adres z ?osoba= idzie za wyborem osoby', async () => {
  window.history.replaceState(null, '', '/?osoba=marta');
  try {
    const { user } = renderWithApp(app(), { now });
    await user.click(screen.getByRole('button', { name: /Kacper/ }));
    expect(window.location.search).toBe('?osoba=kacper');
  } finally {
    window.history.replaceState(null, '', '/');
  }
});

describe('wybór osoby w panelu obok telefonu nie zabiera fokusu', () => {
  test('przy otwartym ekranie', async () => {
    const { user } = renderWithApp(app(), { persona: 'marta', now });
    await user.click(screen.getByRole('button', { name: /^Skrzynka/ }));
    await user.click(screen.getByRole('button', { name: /^Jan/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Dziś' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Profil: Jan/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Jan/ })).toHaveFocus();
  });

  test('przy otwartym arkuszu', async () => {
    const { user } = renderWithApp(app(), { persona: 'marta', now });
    await user.click(screen.getByRole('button', { name: /^Profil/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Jan/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Jan/ })).toHaveFocus();
  });
});

test('w Sterowaniu pokazem można przełączyć motyw aplikacji', async () => {
  const { user, container } = renderWithApp(app(), { persona: 'marta', now });
  const panel = screen.getByRole('heading', { name: 'Wygląd telefonu' }).parentElement!;
  const theme = within(panel).getByRole('radiogroup', { name: 'Motyw' });
  await user.click(within(theme).getByRole('radio', { name: 'Ciemny' }));
  expect(container.querySelector('.app')).toHaveAttribute('data-theme', 'dark');
  expect(within(theme).getByRole('radio', { name: 'Ciemny' })).toHaveAttribute('aria-checked', 'true');
  await user.click(within(theme).getByRole('radio', { name: 'Jasny' }));
  expect(container.querySelector('.app')).toHaveAttribute('data-theme', 'light');
});
