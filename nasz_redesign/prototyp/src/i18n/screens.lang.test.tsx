import { act, screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { DocumentScreen } from '../screens/DocumentScreen';
import { InboxScreen } from '../screens/InboxScreen';
import { renderWithApp, setLangForTest } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('po angielsku Dokumenty mają przetłumaczony nagłówek, przyciski karty i status', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  act(() => setLangForTest('en'));
  await user.click(screen.getByRole('button', { name: 'Documents' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Documents' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Show data' })).toBeInTheDocument();
  const attention = screen.getByRole('group', { name: 'Needs attention' });
  expect(within(attention).getByRole('button', { name: /Vehicle/ })).toHaveTextContent('Insurance until Sun 29.11');
});

test('po angielsku Usługi mają nagłówek, wyszukiwarkę i nazwy usług', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  act(() => setLangForTest('en'));
  await user.click(screen.getByRole('button', { name: 'Services' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Services' })).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: 'Search services' })).toBeInTheDocument();
  expect(within(screen.getByRole('group', { name: 'For you' })).getByRole('button', { name: /Reply to a letter/ })).toBeInTheDocument();
  await user.type(screen.getByRole('searchbox', { name: 'Search services' }), 'prescr');
  expect(screen.getByRole('button', { name: /Prescriptions/ })).toBeInTheDocument();
});

test('po angielsku profil ma przełączniki „High contrast” i „Larger text”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  act(() => setLangForTest('en'));
  await user.click(screen.getByRole('button', { name: 'Profile: Marta Kowalska' }));
  const dialog = screen.getByRole('dialog', { name: 'Your profile' });
  expect(within(dialog).getByRole('switch', { name: 'High contrast' })).toBeInTheDocument();
  expect(within(dialog).getByRole('switch', { name: 'Larger text' })).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: 'Close' })).toBeInTheDocument();
});

test('po ukraińsku dokument ma przetłumaczone etykiety, a dane z rejestru zostają po polsku', () => {
  renderWithApp(<DocumentScreen documentId="pojazd" />, { persona: 'marta', now });
  act(() => setLangForTest('uk'));
  const data = screen.getByRole('group', { name: 'Дані транспортного засобу' });
  expect(within(data).getByText('Колір')).toBeInTheDocument();
  expect(within(data).getByText('srebrny')).toHaveAttribute('lang', 'pl');
  expect(screen.getByRole('button', { name: 'Назад' })).toBeInTheDocument();
});

test('po ukraińsku Skrzynka ma tytuł, nagłówki grup i termin po ukraińsku', () => {
  renderWithApp(<InboxScreen />, { persona: 'marta', now });
  act(() => setLangForTest('uk'));
  expect(screen.getByRole('heading', { level: 1, name: 'Скринька' })).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Потрібна відповідь' })).toHaveTextContent('Залишилося 6 днів');
  expect(screen.getByRole('group', { name: 'Інші листи' })).toBeInTheDocument();
});
