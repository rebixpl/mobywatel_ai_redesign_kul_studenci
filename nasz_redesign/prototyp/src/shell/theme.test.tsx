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
  expect(within(group).getByRole('radio', { name: 'Auto' })).toHaveAttribute('aria-checked', 'true');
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

test('kolor pasków przeglądarki (theme-color i tło strony) idzie za motywem aplikacji', async () => {
  dark(true);
  const meta = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color', content: '#F2F3F8' }));
  const style = document.head.appendChild(Object.assign(document.createElement('style'), {
    textContent: '.app{--n-bg:#F1F3FA}.app[data-theme="dark"]{--n-bg:#0F1020}',
  }));
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  expect(meta.content).toBe('#0F1020');
  expect(document.documentElement.style.getPropertyValue('--app-bg')).toBe('#0F1020');
  await user.click(screen.getByRole('button', { name: 'Profil: Marta Kowalska' }));
  await user.click(screen.getByRole('radio', { name: 'Jasny' }));
  expect(meta.content).toBe('#F1F3FA');
  expect(document.documentElement.style.getPropertyValue('--app-bg')).toBe('#F1F3FA');
  meta.remove();
  style.remove();
});
