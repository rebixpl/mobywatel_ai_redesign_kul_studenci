import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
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
  await user.click(screen.getByRole('button', { name: /Sprawdź PESEL/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź PESEL' })).toBeInTheDocument();
  expect(screen.getByText('Pozwala sprawdzić, czy Twój numer PESEL jest zastrzeżony.')).toBeInTheDocument();
  // Pusty stan z drogą dalej: zamiast powrotu (jest strzałka) działająca sprawa tej osoby i asystent.
  expect(screen.getByText('Ta usługa jest teraz niedostępna. Możesz przejść do swojej sprawy „Mandat 200 zł”.')).toBeInTheDocument();
  expect(screen.queryByText(/pokaz|prototyp/i)).toBeNull();
  expect(screen.queryByRole('button', { name: 'Wróć do usług' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Zapytaj o tę usługę…' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Przejdź do sprawy' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Mandat 200 zł' })).toBeInTheDocument();
});

test('brak wyników proponuje asystenta', async () => {
  const { user } = renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  await user.type(screen.getByRole('searchbox'), 'xyzxyz');
  expect(screen.getByText('Nie ma usługi o takiej nazwie.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zapytaj asystenta' })).toBeInTheDocument();
});

test('brak wyników podsuwa gotowe hasła, które od razu szukają', async () => {
  const { user } = renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  await user.type(screen.getByRole('searchbox'), 'xyzxyz');
  await user.click(screen.getByRole('button', { name: 'Dowód osobisty' }));
  expect(screen.getByRole('searchbox')).toHaveValue('Dowód osobisty');
  expect(screen.queryByText('Nie ma usługi o takiej nazwie.')).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('1 wynik');
});

describe('Kod QR', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test('kod odlicza 3 minuty, da się go odświeżyć i nie ma dopisku o przykładzie', () => {
    renderWithApp(<QrScreen />, { persona: 'marta', now });
    fireEvent.click(screen.getByRole('button', { name: /Pokaż kod/ }));
    expect(screen.getByRole('timer')).toHaveTextContent('3:00');
    expect(screen.queryByText(/przykładowy/i)).toBeNull();
    act(() => vi.advanceTimersByTime(61_000));
    expect(screen.getByRole('timer')).toHaveTextContent('1:59');
    act(() => vi.advanceTimersByTime(120_000));
    fireEvent.click(screen.getByRole('button', { name: 'Odśwież kod' }));
    expect(screen.getByRole('timer')).toHaveTextContent('3:00');
    expect(screen.getByLabelText(/^Kod: /)).toHaveFocus();
  });

  test('zakładka otwiera się na skanerze; bez aparatu mówi to wprost', () => {
    renderWithApp(<QrScreen />, { persona: 'marta', now });
    // Zakładka otwiera się od razu na skanerze; własny kod jest pod przyciskiem.
    expect(screen.getByText('Nie widzę aparatu w tym urządzeniu.')).toBeInTheDocument();
  });

  describe('z aparatem', () => {
    // Skaner czeka na obietnicę aparatu, a findBy na udawanym zegarze stoi.
    beforeEach(() => vi.useRealTimers());
    const stop = vi.fn();
    const stream = { getTracks: () => [{ stop }], getVideoTracks: () => [{ getSettings: () => ({ facingMode: 'environment' }) }] };
    const media = navigator as unknown as { mediaDevices?: { getUserMedia: (c: unknown) => Promise<unknown> } };
    afterEach(() => { delete media.mediaDevices; stop.mockClear(); });

    test('skaner włącza tylny aparat, pokazuje obraz i gasi go po przejściu do „Pokaż kod QR”', async () => {
      const getUserMedia = vi.fn(() => Promise.resolve(stream));
      media.mediaDevices = { getUserMedia };
      const { user } = renderWithApp(<QrScreen />, { persona: 'marta', now });
      expect(await screen.findByText('Skieruj aparat na kod QR')).toBeInTheDocument();
      expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      expect((document.querySelector('.qr-finder video') as HTMLVideoElement & { srcObject: unknown }).srcObject).toBe(stream);
      await user.click(screen.getByRole('button', { name: 'Pokaż kod QR' }));
      expect(stop).toHaveBeenCalled();
    });

    test('bez zgody na aparat mówi, co zrobić, i pozwala spróbować ponownie', async () => {
      const getUserMedia = vi.fn(() => Promise.reject(new DOMException('no', 'NotAllowedError')));
      media.mediaDevices = { getUserMedia };
      const { user } = renderWithApp(<QrScreen />, { persona: 'marta', now });
      expect(await screen.findByText('Brak dostępu do aparatu. Zezwól na aparat w ustawieniach strony.')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Spróbuj ponownie' }));
      expect(getUserMedia).toHaveBeenCalledTimes(2);
    });
  });
});

test('usługa ze sprawą osoby pokazuje stan tej sprawy, bez dopisku o prototypie', () => {
  renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  const working = screen.getAllByRole('button', { name: /Odpowiedz na pismo/ });
  working.forEach((b) => expect(b).toHaveTextContent('Zostało 6 dni'));
  expect(screen.queryByText(/prototyp/i)).toBeNull();
  expect(screen.getByRole('button', { name: /Zastrzeż PESEL/ })).not.toHaveTextContent('Zostało');
});

test('przy pisaniu wiersze, które odpadają, chwilę się zwijają i nie da się ich kliknąć', async () => {
  const { user } = renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  await user.type(screen.getByRole('searchbox'), 'pesel');
  const gone = screen.getByText('Recepty', { ignore: '.sr-only' }).closest('.n-r')!;
  expect(gone).toHaveClass('out');
  expect(gone).toHaveAttribute('inert');
  expect(await screen.findByRole('status')).toHaveTextContent('2 wyniki');
  await waitFor(() => expect(screen.queryByText('Recepty')).not.toBeInTheDocument());
});

test('Rodzina to lista usług jak w aplikacji: zgłoszenie urodzenia, paszport dziecka, KDR tylko z kartą', async () => {
  const m = renderWithApp(<Shell />, { persona: 'marta', now });
  await m.user.click(screen.getByRole('button', { name: 'Usługi' }));
  // Zgłoszenie urodzenia jest w kategorii Rodzina, nie na liście Usług.
  expect(screen.queryByRole('button', { name: /Zgłoś urodzenie dziecka/ })).toBeNull();
  await m.user.click(screen.getByRole('button', { name: /^Rodzina/ }));
  expect(screen.getByRole('heading', { name: 'Rodzina' })).toBeInTheDocument();
  expect(screen.queryByText(/Ta usługa jest teraz niedostępna/)).toBeNull();
  const list = screen.getByRole('group', { name: 'Załatw sprawę' });
  expect(within(list).getAllByRole('button').map((b) => b.querySelector('b')?.textContent))
    .toEqual(['Zgłoś urodzenie dziecka', 'Paszport dla dziecka', 'Karta Dużej Rodziny']);
  await m.user.click(within(list).getByRole('button', { name: /Karta Dużej Rodziny/ }));
  expect(await screen.findByRole('group', { name: 'Moi bliscy' })).toBeInTheDocument();
  m.unmount();

  const k = renderWithApp(<Shell />, { persona: 'kacper', now });
  await k.user.click(screen.getByRole('button', { name: 'Usługi' }));
  await k.user.click(screen.getByRole('button', { name: /^Rodzina/ }));
  const kList = screen.getByRole('group', { name: 'Załatw sprawę' });
  expect(within(kList).queryByRole('button', { name: /Karta Dużej Rodziny/ })).toBeNull();
  await k.user.click(within(kList).getByRole('button', { name: /Zgłoś urodzenie dziecka/ }));
  expect(screen.getByText(/Ta usługa jest teraz niedostępna/)).toBeInTheDocument();
});

test('pole „Zapytaj o tę usługę…” na ekranie usługi od razu pyta o tę usługę', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.click(screen.getByRole('button', { name: /^Paszport/ }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o tę usługę…' }));
  expect(screen.getByText('Pytasz o: Paszport')).toBeInTheDocument();
  const log = screen.getByRole('log');
  expect(within(log).getByText('Co mogę tu załatwić?')).toBeInTheDocument();
  await waitFor(() => expect(log).toHaveTextContent('Paszport: Informacje o paszporcie i o stanie złożonego wniosku. Ta usługa jest teraz niedostępna. Możesz przejść do swojej sprawy „Urząd prosi o 3 faktury do ulgi w PIT-37”.'));
  await user.click(await within(log).findByRole('button', { name: 'Otwórz sprawę' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Urząd prosi o 3 faktury do ulgi w PIT-37' })).toBeInTheDocument();
});

test('Punkty karne pokazują liczbę z ewidencji kierowców, a nie „niedostępna”', async () => {
  const m = renderWithApp(<Shell />, { persona: 'marta', now });
  await m.user.click(screen.getByRole('button', { name: 'Usługi' }));
  await m.user.click(screen.getByRole('button', { name: /^Punkty karne/ }));
  expect(screen.getByText('5 z 24 punktów')).toBeInTheDocument();
  expect(screen.queryByText(/niedostępna/)).toBeNull();
  expect(screen.queryByRole('button', { name: 'Przejdź do sprawy' })).toBeNull();
  m.unmount();

  const k = renderWithApp(<Shell />, { persona: 'kacper', now });
  await k.user.click(screen.getByRole('button', { name: 'Usługi' }));
  await k.user.click(screen.getByRole('button', { name: /^Punkty karne/ }));
  expect(screen.getByText('3 z 20 punktów')).toBeInTheDocument();
  expect(screen.getByText('W okresie próbnym limit to 20 punktów.')).toBeInTheDocument();
});

test('Sprawdź OC pokazuje auta z datą OC i otwiera dokument pojazdu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.click(screen.getByRole('button', { name: /^Sprawdź OC/ }));
  expect(screen.queryByText(/niedostępna/)).toBeNull();
  const list = screen.getByRole('group', { name: 'Twoje pojazdy' });
  expect(within(list).getByRole('button', { name: /Skoda Octavia.*OC do 02\.03\.2027/ })).toBeInTheDocument();
  await user.click(within(list).getByRole('button', { name: /VW Transporter/ }));
  expect(screen.getByText('OC ważne do')).toBeInTheDocument();
});

test('pytanie z ekranu Punktów karnych dostaje liczbę punktów, nie „niedostępna”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.click(screen.getByRole('button', { name: /^Punkty karne/ }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o tę usługę…' }));
  const log = screen.getByRole('log');
  await waitFor(() => expect(log).toHaveTextContent('Masz 5 punktów karnych.'));
  expect(log).not.toHaveTextContent(/niedostępna/);
});
