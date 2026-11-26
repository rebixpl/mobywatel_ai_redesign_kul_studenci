import { act, fireEvent, screen } from '@testing-library/react';
import { FACE_ID_MS } from './ui/FaceId';
import type { PersonaId } from './domain/types';
import { Shell } from './shell/Shell';
import { DemoPanel } from './shell/DemoPanel';
import { renderWithApp } from './test/render';

const now = new Date(2026, 10, 17, 9, 41);

const cases: [PersonaId, RegExp][] = [['marta', /Marto/], ['jan', /Janie/], ['ewa', /Ewo/], ['kacper', /Kacprze/]];
test.each(cases)('%s: każdy główny widok ma dokładnie jeden nagłówek h1', async (persona) => {
  const { user } = renderWithApp(<Shell />, { persona, now });
  for (const tab of ['Dziś', 'Dokumenty', 'Usługi', 'Kod QR']) {
    await user.click(screen.getByRole('button', { name: tab }));
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  }
});

test('każdy przycisk ma nazwę', () => {
  renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'marta', now });
  for (const b of screen.getAllByRole('button')) expect(b).toHaveAccessibleName();
});

test('po przejściu do sprawy fokus jest na jej tytule', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByText('Urząd prosi o 3 faktury do ulgi w PIT-37'));
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
});

test('całą sprawę Kacpra da się przejść klawiaturą', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
    screen.getByRole('button', { name: 'Wypełnij samodzielnie' }).focus(); await user.keyboard('{Enter}');
    screen.getByRole('button', { name: 'Tak, mój' }).focus(); await user.keyboard('{Enter}');
    screen.getByRole('radio', { name: 'BLIK' }).focus(); await user.keyboard(' ');
    screen.getByRole('button', { name: 'Wybierz' }).focus(); await user.keyboard('{Enter}');
    const pay = screen.getByRole('button', { name: /Zapłać 200,00 zł/ });
    fireEvent.keyDown(pay, { key: 'Enter' });
    act(() => vi.advanceTimersByTime(1200 + FACE_ID_MS + 900));
    expect(await screen.findByText('Zapłacone')).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});
