import { screen, within } from '@testing-library/react';
import { CaseScreen } from './CaseScreen';
import { Shell } from '../shell/Shell';
import { renderWithApp, storageWithSentCase } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('sprawa pokazuje czyja jest, skrót, oś i termin', () => {
  renderWithApp(<CaseScreen caseId="marta-us" />, { persona: 'marta', now });
  expect(screen.getByText('Sprawa: Marta Kowalska, Urząd Skarbowy Warszawa-Mokotów')).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'O co chodzi' })).toBeInTheDocument();
  expect(screen.getByText('Pismo odebrane').closest('li')).toHaveTextContent('zakończone');
  expect(screen.getByText('Przygotuj odpowiedź').closest('li')).toHaveTextContent('w toku');
  expect(screen.getByText(/pon\. 23\.11, zostało 6 dni/)).toHaveClass('warm');
  expect(within(screen.getByText('Przygotuj odpowiedź').closest('li')!).getByRole('button', { name: 'Zacznij' })).toBeInTheDocument();
});

test('po wysłaniu jest status z numerem i etap doręczenia w toku, bez terminu', () => {
  renderWithApp(<CaseScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  expect(screen.getByText('Wysłane')).toBeInTheDocument();
  expect(screen.getByText(/Numer nadania ED-2026-\d{4}/)).toBeInTheDocument();
  expect(screen.getByText(/Doręczenie: czekamy, zwykle do 2 dni/)).toBeInTheDocument();
  expect(screen.queryByText('Termin')).not.toBeInTheDocument();
  expect(screen.getByText('Teraz nie musisz nic robić. Powiadomimy Cię, gdy urząd potwierdzi odbiór.')).toBeInTheDocument();
});

test('pismo otwiera się i znika z nieprzeczytanych', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  expect(screen.getByRole('button', { name: /Skrzynka, 1 nieprzeczytana/ })).toBeInTheDocument();
  await user.click(screen.getByText('Urząd prosi o 3 faktury do ulgi w PIT-37'));
  await user.click(screen.getByRole('button', { name: 'Pokaż pismo' }));
  const dialog = screen.getByRole('dialog', { name: 'Wezwanie do przedłożenia dokumentów' });
  expect(within(dialog).getByText('Pismo przykładowe')).toBeInTheDocument();
  expect(within(dialog).queryByRole('button', { name: 'Przejdź do sprawy' })).not.toBeInTheDocument();
  await user.click(within(dialog).getByRole('button', { name: 'Zamknij' }));
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('button', { name: 'Skrzynka, brak nieprzeczytanych' })).toBeInTheDocument();
});

test('historia działań: pusta, potem z wpisami od najnowszego', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now, storage: storageWithSentCase('kacper', 'kacper-mandat') });
  await user.click(screen.getByRole('button', { name: /Mandat 200 zł do zapłaty/ }));
  await user.click(screen.getByRole('button', { name: 'Historia działań' }));
  const items = within(screen.getByRole('dialog', { name: 'Historia działań' })).getAllByRole('listitem');
  expect(items[0]).toHaveTextContent('Wysłano');
  expect(items[items.length - 1]).toHaveTextContent('Rozpoczęto');
});

test('u Ewy po wysłaniu jest ramka z jej następnym krokiem', () => {
  renderWithApp(<CaseScreen caseId="ewa-dowod" />, { persona: 'ewa', now, storage: storageWithSentCase('ewa', 'ewa-dowod') });
  expect(screen.getByText('Wniosek wysłany')).toBeInTheDocument();
  expect(screen.getByText(/Wizyta: do 30 dni od wysłania/)).toBeInTheDocument();
  expect(screen.getByText(/Teraz Twoja kolej/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Pokaż, co wysłałam' })).toBeInTheDocument();
});

test('status po wysłaniu pisma mówi, że to symulacja', () => {
  renderWithApp(<CaseScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  expect(screen.getByText('Symulacja. Nic nie zostało wysłane do urzędu.')).toBeInTheDocument();
});

test('status po płatności mówi, że pieniądze nie zostały pobrane', () => {
  renderWithApp(<CaseScreen caseId="kacper-mandat" />, { persona: 'kacper', now, storage: storageWithSentCase('kacper', 'kacper-mandat') });
  expect(screen.getByText('Symulacja. Żadne pieniądze nie zostały pobrane.')).toBeInTheDocument();
});

test('po wysłaniu jedna karta stanu mówi, co teraz, a akcje są listą bez „Wróć do Dziś”', () => {
  const { container } = renderWithApp(<CaseScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  const st = screen.getByRole('region', { name: 'Stan sprawy' });
  expect(within(st).getByText('Wysłane')).toBeInTheDocument();
  expect(within(st).getByText('Teraz nie musisz nic robić. Powiadomimy Cię, gdy urząd potwierdzi odbiór.')).toBeInTheDocument();
  expect(within(st).getByText('Symulacja. Nic nie zostało wysłane do urzędu.')).toBeInTheDocument();
  expect([...container.querySelectorAll('.case-acts button')].map((b) => b.querySelector('b')?.textContent))
    .toEqual(['Pokaż pismo', 'Pokaż, co wysłałam', 'Historia działań', 'Zapytaj o tę sprawę']);
  expect(screen.queryByRole('button', { name: 'Wróć do Dziś' })).not.toBeInTheDocument();
  expect(screen.queryByText('Pismo odebrane')).not.toBeInTheDocument();
});
