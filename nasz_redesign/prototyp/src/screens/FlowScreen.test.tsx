import { screen, within } from '@testing-library/react';
import { FlowScreen } from './FlowScreen';
import { Shell } from '../shell/Shell';
import { loadState } from '../state/persistence';
import { renderWithApp, storageWithDraft } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Marta przechodzi trzy pytania i trafia na sprawdzenie', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 0) });
  expect(screen.getByRole('heading', { level: 1, name: 'Czy to pismo dotyczy Ciebie i tej ulgi?' })).toBeInTheDocument();
  expect(document.querySelector('.n-qn')).toHaveTextContent('Krok 1 z 4');
  await user.click(screen.getByRole('button', { name: 'Tak, to moja sprawa' }));
  expect(screen.getByRole('heading', { level: 1, name: /Jedna faktura jest na Jana Kowalskiego/ })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1, name: /Jedna faktura/ })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Nie, wyślij tylko 2' }));
  await user.click(screen.getByRole('button', { name: 'Zostaw tę treść' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
});

test('„nie” pokazuje wyjście bez wysyłki i pozwala wrócić', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="kacper-mandat" />, { persona: 'kacper', now, storage: storageWithDraft('kacper', 'kacper-mandat', 0) });
  await user.click(screen.getByRole('button', { name: 'Nie zgadzam się' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Tego tutaj nie załatwisz' })).toBeInTheDocument();
  expect(screen.getByText(/Nic nie zostało zapłacone/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wróć do pytania' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Czy to Twój mandat?' })).toBeInTheDocument();
});

test('własna treść zastępuje szkic, pusta nie przechodzi', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 2) });
  await user.click(screen.getByRole('button', { name: 'Popraw treść' }));
  const box = screen.getByRole('textbox', { name: 'Treść odpowiedzi' });
  await user.clear(box);
  expect(screen.getByRole('button', { name: 'Zapisz treść' })).toBeDisabled();
  await user.type(box, 'Przesyłam faktury.');
  expect(screen.queryByText('18/600')).toBeNull(); // licznik dopiero przy końcu limitu
  await user.click(screen.getByRole('button', { name: 'Zapisz treść' }));
  expect(screen.getByText('Przesyłam faktury.')).toBeInTheDocument(); // na sprawdzeniu
});

test('opcja „nie wiem” u Jana zapisuje szkic zamiast odpowiedzi', async () => {
  const { user, storage } = renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithDraft('jan', 'jan-vat', 1) });
  await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
  await user.click(screen.getByRole('radio', { name: /Nie wiem, muszę sprawdzić/ }));
  expect(screen.getByRole('status')).toHaveTextContent('Szkic zapisany. Wróć, gdy sprawdzisz fakturę.');
  expect(loadState(storage)!.byPersona.jan.cases['jan-vat']!.stepIndex).toBe(1);
  expect(screen.getByRole('heading', { level: 1, name: /Urząd pyta o jedną fakturę/ })).toBeInTheDocument();
});

test('Ewa dodaje zdjęcie i wybiera urząd', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="ewa-dowod" />, { persona: 'ewa', now, storage: storageWithDraft('ewa', 'ewa-dowod', 1) });
  await user.click(screen.getByRole('button', { name: 'Dodaj zdjęcie' }));
  expect(screen.getByRole('button', { name: 'Dalej' })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Usuń' }));
  expect(screen.getByRole('button', { name: 'Dodaj zdjęcie' })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Dodaj zdjęcie' }));
  await user.click(screen.getByRole('button', { name: 'Dalej' }));
  expect(screen.getByRole('button', { name: 'Wybierz ten urząd' })).toBeDisabled();
  await user.click(screen.getByRole('radio', { name: /Wieniawska 14/ }));
  await user.click(screen.getByRole('button', { name: 'Wybierz ten urząd' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
});

test('Jan może odznaczyć załączniki i wtedy przycisk mówi to wprost', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="jan-vat" />, { persona: 'jan', now, storage: storageWithDraft('jan', 'jan-vat', 2) });
  await user.click(screen.getByRole('checkbox', { name: /Faktura FV 114\/2026/ }));
  await user.click(screen.getByRole('checkbox', { name: /Potwierdzenie przelewu/ }));
  await user.click(screen.getByRole('button', { name: 'Dalej bez załączników' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Czy treść wyjaśnienia jest w porządku?' })).toBeInTheDocument();
});

test('wstecz wraca do poprzedniego pytania bez utraty odpowiedzi, „Dlaczego” otwiera wyjaśnienie', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 1) });
  await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
  await user.click(screen.getByRole('button', { name: 'Dlaczego o to pytam?' }));
  expect(within(screen.getByRole('dialog', { name: 'Dlaczego o to pytam?' })).getByText(/nie decyduję za Ciebie/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Czy to pismo dotyczy Ciebie i tej ulgi?' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Zapisz i wyjdź' }));
  expect(screen.getByRole('status')).toHaveTextContent('Szkic zapisany. Wrócisz do tego samego pytania.');
  expect(screen.getByRole('heading', { level: 1, name: /Urząd prosi o 3 faktury/ })).toBeInTheDocument();
});

test('„Zapisz i wyjdź” zachowuje tekst wpisany w polu i wybór bez zatwierdzenia', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 2) });
  await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
  await user.click(screen.getByRole('button', { name: 'Popraw treść' }));
  const field = screen.getByRole('textbox', { name: 'Treść odpowiedzi' });
  await user.clear(field);
  await user.type(field, 'Moja własna odpowiedź');
  await user.click(screen.getByRole('button', { name: 'Zapisz i wyjdź' }));
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
  expect(screen.getByText('Moja własna odpowiedź')).toBeInTheDocument();
  expect(screen.getByText('Twoja treść')).toBeInTheDocument();
});

test('„Zapisz i wyjdź” zachowuje zaznaczoną kwotę u Jana', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithDraft('jan', 'jan-vat', 1) });
  await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
  await user.click(screen.getByRole('radio', { name: /1 230/ }));
  await user.click(screen.getByRole('button', { name: 'Zapisz i wyjdź' }));
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
  expect(screen.getByRole('radio', { name: /1 230/ })).toHaveAttribute('aria-checked', 'true');
});

test('szkic zostawiony bez zmian liczy datę od dnia wznowienia', async () => {
  const first = renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 2) });
  expect(screen.getByText(/z dnia 12\.11\.2026/)).toBeInTheDocument();
  await first.user.click(screen.getByRole('button', { name: 'Zostaw tę treść' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
  first.unmount();
  // Trzy dni później ta sama sprawa: pismo jest z „pięć dni temu”, więc data w treści też się przesuwa.
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now: new Date(2026, 10, 20, 9, 41), storage: first.storage });
  expect(screen.getByText(/z dnia 15\.11\.2026/)).toBeInTheDocument();
  expect(screen.queryByText(/12\.11\.2026/)).not.toBeInTheDocument();
});

test('krok: numer kroku nad pytaniem, wartości bez łamania „PIT‑37”, „Nie” tonowane, cichy link „Dlaczego”', () => {
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 0) });
  expect(Array.from(document.querySelectorAll('.n-qn b'), (el) => el.textContent)).toEqual(['1', '4']);
  expect(screen.getByText('ulga termomodernizacyjna, PIT\u201137 za 2025')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Nie, to pomyłka' })).toHaveClass('tint');
  expect(screen.getByRole('button', { name: 'Dlaczego o to pytam?' })).toHaveClass('n-quiet');
});

test('przejście do następnego pytania przerywa czytanie poprzedniego', async () => {
  const cancel = vi.fn();
  const synth = { cancel, getVoices: () => [], speak: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  try {
    const { user } = renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 0) });
    cancel.mockClear();
    await user.click(screen.getByRole('button', { name: 'Tak, to moja sprawa' }));
    expect(cancel).toHaveBeenCalled();
  } finally {
    delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  }
});

test('„Zmień” ze sprawdzenia, potem „Wstecz”: wraca do sprawdzenia, nie do poprzedniego pytania', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  await user.click(screen.getByRole('button', { name: /Urząd prosi o 3 faktury/ }));
  await user.click(screen.getAllByRole('button', { name: 'Dokończ samodzielnie' })[0]!);
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
  await user.click(screen.getAllByRole('button', { name: 'Zmień' })[0]!);
  expect(screen.queryByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
});

test('zaświadczenie z KRK: ekran powitalny z cenami, potem pytania; papierowe kosztuje 30 zł', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="zuzanna-krk" />, { persona: 'zuzanna', now });
  expect(screen.getByRole('heading', { level: 1, name: /Witaj, Zuzanno/ })).toBeInTheDocument();
  expect(screen.getByText('elektroniczne, PDF w aplikacji i na e-mail').nextSibling).toHaveTextContent('20 zł');
  expect(screen.getByText('papierowe, w sądzie albo pocztą').nextSibling).toHaveTextContent('30 zł');
  await user.click(screen.getByRole('button', { name: 'Rozpocznij' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Czy Twoje dane się zgadzają?' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Tak, zgadzają się' }));
  await user.click(screen.getByRole('radio', { name: /Praca z dziećmi/ }));
  await user.click(screen.getByRole('button', { name: 'Dalej' }));
  await user.click(screen.getByRole('radio', { name: /Papierowe, pocztą/ }));
  await user.click(screen.getByRole('button', { name: 'Dalej' }));
  await user.click(screen.getByRole('radio', { name: 'BLIK' }));
  await user.click(screen.getByRole('button', { name: 'Wybierz' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
  expect(screen.getByText(/Z Twojego konta zejdzie 30,00 zł/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Zapłać 30,00\s+zł i wyślij/ })).toBeInTheDocument();
});
