import { screen, within } from '@testing-library/react';
import { prefs } from './sheets/SettingsSheets';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);
const openProfile = async (user: ReturnType<typeof renderWithApp>['user']) => {
  await user.click(screen.getByRole('button', { name: /Profil: Marta Kowalska/ }));
  return screen.getByRole('dialog', { name: 'Twój profil' });
};
afterEach(() => { prefs.biometrics = true; prefs.mutedNotices = new Set(); });

test('profil: bezpieczeństwo, aplikacja, a na końcu dezaktywacja i wylogowanie', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  const profile = await openProfile(user);
  const security = within(profile).getByRole('group', { name: 'Bezpieczeństwo' });
  expect(within(security).getAllByRole('button').map((b) => b.textContent)).toEqual([
    expect.stringMatching(/^Zmień hasło/), expect.stringMatching(/^Urządzenia/), expect.stringMatching(/^Historia aktywności/),
  ]);
  await user.click(within(security).getByRole('switch', { name: 'Logowanie biometryczne' }));
  expect(within(security).getByRole('switch', { name: 'Logowanie biometryczne' })).toHaveAttribute('aria-checked', 'false');
  const all = within(profile).getAllByRole('button').map((b) => b.textContent);
  expect(all.slice(-2)).toEqual(['Dezaktywuj aplikację', 'Wyloguj się']);
});

test('powiadomienia: wyłączony rodzaj zmienia podpis w profilu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(within(await openProfile(user)).getByRole('button', { name: /Powiadomienia.*Wszystkie włączone/ }));
  await user.click(within(screen.getByRole('dialog', { name: 'Powiadomienia' })).getByRole('switch', { name: 'Nowe pisma' }));
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('button', { name: /Powiadomienia.*Włączone: 3 z 4/ })).toBeInTheDocument();
});

test('zmiana hasła: przycisk czeka na poprawne pola, różne hasła widać od razu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(within(await openProfile(user)).getByRole('button', { name: /Zmień hasło/ }));
  const sheet = screen.getByRole('dialog', { name: 'Zmień hasło' });
  const submit = within(sheet).getByRole('button', { name: 'Zmień hasło' });
  expect(submit).toBeDisabled();
  await user.type(within(sheet).getByLabelText('Obecne hasło'), 'test-stare-1');
  await user.type(within(sheet).getByLabelText('Nowe hasło'), 'test-nowe-12');
  await user.type(within(sheet).getByLabelText('Powtórz nowe hasło'), 'test-nowe-1');
  expect(within(sheet).getByText('Hasła się różnią')).toBeInTheDocument();
  expect(submit).toBeDisabled();
  await user.type(within(sheet).getByLabelText('Powtórz nowe hasło'), '2');
  await user.click(submit);
  expect(within(sheet).getByRole('status')).toHaveTextContent('Hasło zostało zmienione.');
});

test('wylogowanie: potwierdzenie, ekran „Wylogowano” i powrót przyciskiem „Zaloguj się”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(within(await openProfile(user)).getByRole('button', { name: 'Wyloguj się' }));
  const confirm = screen.getByRole('dialog', { name: 'Wylogować się?' });
  await user.click(within(confirm).getByRole('button', { name: 'Wyloguj się' }));
  const out = screen.getByRole('dialog', { name: 'Wylogowano' });
  expect(within(out).getByRole('button', { name: 'Zaloguj się' })).toHaveFocus();
  await user.click(within(out).getByRole('button', { name: 'Zaloguj się' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('historia aktywności i pomoc techniczna mają treść, pomoc prowadzi do asystenta', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(within(await openProfile(user)).getByRole('button', { name: /Historia aktywności/ }));
  expect(within(screen.getByRole('dialog', { name: 'Historia aktywności' })).getByText('Logowanie w aplikacji')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  await user.click(screen.getByRole('button', { name: /Pomoc techniczna/ }));
  await user.click(within(screen.getByRole('dialog', { name: 'Pomoc techniczna' })).getByRole('button', { name: /Zapytaj asystenta/ }));
  expect(await screen.findByRole('heading', { name: 'Asystent AI' })).toBeInTheDocument();
});
