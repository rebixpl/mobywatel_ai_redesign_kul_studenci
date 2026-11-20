import { act, fireEvent, screen, within } from '@testing-library/react';
import { ServicesScreen } from './ServicesScreen';
import { QrScreen } from './QrScreen';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('wyszukiwanie ignoruje polskie znaki i wielkość liter', async () => {
  const { user } = renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  await user.type(screen.getByRole('searchbox', { name: 'Szukaj usługi' }), 'zastrzez');
  expect(screen.getByRole('button', { name: /Zastrzeż PESEL/ })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Recepty/ })).not.toBeInTheDocument();
});

test('„Dla Ciebie” zależy od osoby', () => {
  const k = renderWithApp(<ServicesScreen />, { persona: 'kacper', now });
  expect(within(screen.getByRole('group', { name: 'Dla Ciebie' })).getByRole('button', { name: /Mandaty/ })).toBeInTheDocument();
  k.unmount();
  renderWithApp(<ServicesScreen />, { persona: 'ewa', now });
  expect(within(screen.getByRole('group', { name: 'Dla Ciebie' })).queryByRole('button', { name: /Mandaty/ })).not.toBeInTheDocument();
});

test('usługa bez sprawy otwiera ekran poza zakresem, ze sprawą – sprawę', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.click(screen.getByRole('button', { name: /Zastrzeż PESEL/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'Poza zakresem prototypu' })).toBeInTheDocument();
  expect(screen.getByText(/Ten prototyp pokazuje jedną sprawę dla każdej osoby\. Blokuje użycie Twojego numeru PESEL/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wróć' }));
  await user.click(within(screen.getByRole('group', { name: 'Dla Ciebie' })).getByRole('button', { name: /Mandaty/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'Mandat 200 zł do zapłaty' })).toBeInTheDocument();
});

test('brak wyników proponuje asystenta', async () => {
  const { user } = renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  await user.type(screen.getByRole('searchbox'), 'xyzxyz');
  expect(screen.getByText('Nie znalazłem takiej usługi.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zapytaj asystenta' })).toBeInTheDocument();
});

describe('Kod QR', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test('przykładowy kod odlicza 3 minuty i da się go odświeżyć', () => {
    renderWithApp(<QrScreen />, { persona: 'marta', now });
    fireEvent.click(screen.getByRole('button', { name: /Pokaż kod/ }));
    expect(screen.getByRole('timer')).toHaveTextContent('3:00');
    expect(screen.getByText('Kod przykładowy. Niczego nie potwierdza.')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(61_000));
    expect(screen.getByRole('timer')).toHaveTextContent('1:59');
    act(() => vi.advanceTimersByTime(120_000));
    fireEvent.click(screen.getByRole('button', { name: 'Odśwież kod' }));
    expect(screen.getByRole('timer')).toHaveTextContent('3:00');
  });

  test('skanowanie mówi wprost, że kamera nie jest używana', () => {
    renderWithApp(<QrScreen />, { persona: 'marta', now });
    fireEvent.click(screen.getByRole('button', { name: /Zeskanuj kod/ }));
    expect(screen.getByText('Prototyp nie używa kamery.')).toBeInTheDocument();
  });
});

test('usługi, które działają w prototypie, są oznaczone', () => {
  renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  const working = screen.getAllByRole('button', { name: /Odpowiedz na pismo/ });
  working.forEach((b) => expect(b).toHaveTextContent('Działa w prototypie'));
  expect(screen.getByRole('button', { name: /Zastrzeż PESEL/ })).not.toHaveTextContent('Działa w prototypie');
});
