import { act, screen, within } from '@testing-library/react';
import { Shell } from './Shell';
import { renderWithApp, setSettingForTest } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);
const dark = (on: boolean) => {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-color-scheme: dark') ? on : false, media: q,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
};

test('motyw domyślnie idzie za systemem, a w profilu można wybrać jasny lub ciemny', async () => {
  dark(true);
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  const app = container.querySelector('.app')!;
  expect(app).toHaveAttribute('data-theme', 'dark');
  await user.click(screen.getByRole('button', { name: 'Profil: Marta Kowalska' }));
  const sheet = screen.getByRole('dialog', { name: 'Twój profil' });
  const group = within(sheet).getByRole('radiogroup', { name: 'Motyw' });
  expect(within(group).getByRole('radio', { name: 'Automatyczny' })).toHaveAttribute('aria-checked', 'true');
  await user.click(within(group).getByRole('radio', { name: 'Jasny' }));
  expect(app).toHaveAttribute('data-theme', 'light');
  await user.click(within(group).getByRole('radio', { name: 'Ciemny' }));
  expect(app).toHaveAttribute('data-theme', 'dark');
});

test('wysoki kontrast zawsze jest jasny', () => {
  dark(true);
  const { container } = renderWithApp(<Shell />, { persona: 'marta', now });
  act(() => setSettingForTest('contrast', true));
  expect(container.querySelector('.app')).toHaveAttribute('data-theme', 'light');
});
