import { screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { DocumentScreen } from './DocumentScreen';
import { renderWithApp, storageWithSentCase } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('numer VIN da się skopiować jednym dotknięciem', async () => {
  const v = renderWithApp(<DocumentScreen documentId="pojazd" />, { persona: 'marta', now });
  const copy = screen.getByRole('button', { name: 'Skopiuj: Numer VIN' });
  await v.user.click(copy);
  expect(await within(copy).findByText('Skopiowano')).toBeInTheDocument();
  expect(await navigator.clipboard.readText()).toMatch(/^[A-Z0-9]{17}$/);
});

test('odpowiedź asystenta można ocenić i skopiować', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Co to za pismo z Urzędu Skarbowego?' }));
  const log = screen.getByRole('log');
  const up = await within(log).findByRole('button', { name: 'Pomocna odpowiedź' });
  expect(within(log).getByRole('button', { name: 'Skopiuj odpowiedź' })).toBeInTheDocument();
  await user.click(up);
  expect(up).toHaveAttribute('aria-pressed', 'true');
  expect(within(log).getByText('Dziękujemy za ocenę.')).toBeInTheDocument();
  await user.click(within(log).getByRole('button', { name: 'Niepomocna odpowiedź' }));
  expect(up).toHaveAttribute('aria-pressed', 'false');
});

test('asystent na starcie pokazuje wysłaną sprawę i prowadzi do niej; bez wysłanych nie ma listy', async () => {
  const empty = renderWithApp(<Shell />, { persona: 'marta', now });
  await empty.user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.queryByText('Załatwione z asystentem')).toBeNull();
  empty.unmount();

  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  const done = screen.getByRole('group', { name: 'Załatwione z asystentem' });
  await user.click(within(done).getByRole('button', { name: /Urząd prosi o 3 faktury/ }));
  expect(screen.getByRole('heading', { level: 1, name: /Urząd prosi o 3 faktury/ })).toBeInTheDocument();
});

test('profil pokazuje zalogowane urządzenia, a obce da się wylogować', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: /Profil: Ewa Nowak/ }));
  await user.click(screen.getByRole('button', { name: /Urządzenia/ }));
  const list = screen.getByRole('group', { name: 'Zalogowane urządzenia' });
  expect(within(list).getByText('Ten telefon')).toBeInTheDocument();
  await user.click(within(list).getByRole('button', { name: 'Wyloguj' }));
  expect(within(list).queryByText('Android 14')).toBeNull();
  expect(screen.getByText('Wylogowano. Na tym urządzeniu trzeba zalogować się od nowa.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('dialog', { name: 'Twój profil' })).toBeInTheDocument();
});
