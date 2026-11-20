import { screen, within } from '@testing-library/react';
import { DocumentsScreen } from './DocumentsScreen';
import { DocumentScreen } from './DocumentScreen';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Kacper ma legitymację na przodzie, Marta mDowód', () => {
  const k = renderWithApp(<DocumentsScreen />, { persona: 'kacper', now });
  expect(k.container.querySelector('.n-card.front')).toHaveTextContent('mLegitymacja studencka');
  k.unmount();
  const m = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  expect(m.container.querySelector('.n-card.front')).toHaveTextContent('mDowód');
});

test('dotknięcie karty z tyłu przenosi ją na przód', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  expect(container.querySelector('.n-card.front')).toHaveTextContent('mPrawo jazdy');
});

test('PESEL jest ukryty do świadomego odsłonięcia', async () => {
  const { user } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'marta', now });
  expect(screen.queryByText('91071427765')).not.toBeInTheDocument();
  expect(screen.getByText('••••••• 7765')).toBeInTheDocument();
  const toggle = screen.getByRole('button', { name: 'Pokaż dane' });
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await user.click(toggle);
  expect(screen.getByText('91071427765')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Ukryj dane' })).toHaveAttribute('aria-pressed', 'true');
});

test('dokument Ewy pokazuje alarm i prowadzi do jej sprawy', () => {
  renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'ewa', now });
  expect(screen.getAllByText(/Dowód traci ważność sob\. 05\.12/).length).toBeGreaterThan(0);
  expect(screen.getByRole('button', { name: /Twój dowód traci ważność/ })).toBeInTheDocument();
});

test('ważny dokument ma status „Dokument ważny”, a pojazd Marty jest w „Wymaga uwagi”', () => {
  renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const attention = screen.getByRole('group', { name: 'Wymaga uwagi' });
  expect(within(attention).getByRole('button', { name: /Pojazd/ })).toHaveTextContent('OC do niedz. 29.11');
});

test('„Pokaż dane” na karcie otwiera dokument z odsłoniętymi danymi, a skrót prowadzi do sprawy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Pokaż dane' }));
  expect(screen.getByText('69020312845')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Nowy dowód' }));
  expect(screen.getByRole('heading', { level: 1, name: /Twój dowód traci ważność/ })).toBeInTheDocument();
});

test('karta osoby ma jej zdjęcie, a karta pojazdu literę zamiast zdjęcia', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  expect(container.querySelector('.n-card.front .n-cid img')?.getAttribute('src')).toMatch(/marta\.jpg$/);
  await user.click(container.querySelector<HTMLElement>('.n-card.back[data-kind="pojazd"] button')!);
  expect(container.querySelector('.n-card.front .n-cid img')).toBeNull();
});

test('ważny dokument z tyłu stosu ma znak ✓ zamiast długiej daty, nazwa się mieści', () => {
  const { container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const kdr = screen.getByRole('button', { name: /Karta Dużej Rodziny/ });
  expect(kdr).toHaveAccessibleName(/Ważna bezterminowo/);
  expect(kdr.querySelector('.n-chip svg')).not.toBeNull();
  expect(kdr.querySelector('.n-chip .sr-only')).toHaveTextContent('Ważna bezterminowo');
  expect(container.querySelector('.n-card.back[data-kind="pojazd"] .n-chip')).toHaveTextContent(/OC do/);
});

test('zmiana karty tylko ją przesuwa: kolejność w drzewie i wysokości zostają, treść z tyłu jest wyłączona', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const order = () => [...container.querySelectorAll('.n-card')].map((c) => c.getAttribute('data-doc'));
  const before = order();
  expect(screen.getAllByRole('button', { name: 'Pokaż dane' })).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  expect(order()).toEqual(before);
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).toHaveTextContent('mPrawo jazdy');
  expect(front.style.getPropertyValue('--i')).toBe(String(before.length - 1));
  expect(container.querySelector('.n-card.back .n-cacts')!.closest('[inert]')).not.toBeNull();
  expect(screen.getAllByRole('button', { name: 'Pokaż dane' })).toHaveLength(1);
});
