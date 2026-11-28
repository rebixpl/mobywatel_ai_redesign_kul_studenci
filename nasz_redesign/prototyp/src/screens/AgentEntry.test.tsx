import { screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Dziś: „Załatw z asystentem” zaczyna rozmowę o sprawie, „Wypełnij samodzielnie” otwiera kroki', async () => {
  const { user, unmount } = renderWithApp(<Shell />, { persona: 'jan', now });
  const hero = screen.getByRole('region', { name: 'Sprawa do załatwienia' });
  expect(within(hero).getByRole('button', { name: 'Wypełnij samodzielnie' })).toBeInTheDocument();
  await user.click(within(hero).getByRole('button', { name: 'Załatw z asystentem' }));
  expect(within(screen.getByRole('log')).getByText(/Przygotuję to za Ciebie/)).toBeInTheDocument();
  expect(document.querySelectorAll('.chat-log .chat-step')).toHaveLength(1);
  unmount();

  const again = renderWithApp(<Shell />, { persona: 'jan', now });
  await again.user.click(within(screen.getByRole('region', { name: 'Sprawa do załatwienia' })).getByRole('button', { name: 'Wypełnij samodzielnie' }));
  expect(document.querySelector('.n-qn')).toHaveTextContent('Krok 1 z 5');
});

test('po jednej odpowiedzi: „Dokończ z asystentem” i „Dokończ samodzielnie”; odłożony krok wraca po „Dokończ z asystentem”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: 'Załatw z asystentem' }));
  await user.click(within(document.querySelector<HTMLElement>('.chat-step')!).getByRole('button', { name: /Tak/ }));
  await user.click(within(document.querySelector<HTMLElement>('.chat-step')!).getByRole('radio', { name: /Nie wiem, muszę sprawdzić/ }));
  expect(document.querySelectorAll('.chat-log .chat-step')).toHaveLength(0);
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  const hero = screen.getByRole('region', { name: 'Sprawa do załatwienia' });
  expect(within(hero).getByRole('button', { name: 'Dokończ samodzielnie' })).toBeInTheDocument();
  await user.click(within(hero).getByRole('button', { name: 'Dokończ z asystentem' }));
  expect(document.querySelectorAll('.chat-log .chat-step')).toHaveLength(1);
});

test('ekran sprawy i pismo mają wejście do asystenta', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: /Urząd pyta o jedną fakturę/ }));
  expect(screen.getByRole('button', { name: 'Załatw z asystentem' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Wypełnij samodzielnie' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  await user.click(screen.getByRole('button', { name: /Skrzynka/ }));
  await user.click(within(screen.getByRole('list')).getAllByRole('button')[0]!);
  const dialog = screen.getByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: 'Załatw z asystentem' }));
  expect(within(screen.getByRole('log')).getByText(/Przygotuję to za Ciebie/)).toBeInTheDocument();
});
