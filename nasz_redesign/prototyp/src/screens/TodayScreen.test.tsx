import { screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp, storageWithDraft, storageWithSentCase } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Marta widzi powitanie, pilną sprawę i termin', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  expect(screen.getByRole('heading', { level: 1, name: 'Dzień dobry, Marto' })).toBeInTheDocument();
  expect(screen.getByText('Jedna sprawa czeka na Ciebie.')).toBeInTheDocument();
  expect(screen.getByText('Urząd prosi o 3 faktury do ulgi w PIT-37')).toBeInTheDocument();
  const hero = screen.getByRole('region', { name: 'Sprawa do załatwienia' });
  expect(within(hero).getByText('Termin pon. 23.11')).toBeInTheDocument();
  expect(within(hero).getByText('Zostało 6 dni')).toHaveClass('warm');
  expect(within(hero).getByRole('button', { name: 'Zacznij' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zacznij' })).toBeInTheDocument();
});

test.each([['jan', 'Dzień dobry, Janie'], ['ewa', 'Dzień dobry, Ewo'], ['kacper', 'Dzień dobry, Kacprze']] as const)(
  '%s ma własne powitanie i nie widzi sprawy Marty', (persona, hello) => {
    renderWithApp(<Shell />, { persona, now });
    expect(screen.getByRole('heading', { level: 1, name: hello })).toBeInTheDocument();
    expect(screen.queryByText(/PIT-37/)).not.toBeInTheDocument();
  });

test('wieczorem powitanie się zmienia', () => {
  renderWithApp(<Shell />, { persona: 'marta', now: new Date(2026, 10, 17, 20, 0) });
  expect(screen.getByRole('heading', { level: 1, name: 'Dobry wieczór, Marto' })).toBeInTheDocument();
});

test('„Skąd to wiem?” pokazuje źródła, a ukrycie usuwa pozycję', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Kończy się OC Toyoty Corolli/ }));
  const dialog = screen.getByRole('dialog', { name: 'Skąd to wiem?' });
  expect(within(dialog).getByText(/rejestr pojazdów/i)).toBeInTheDocument();
  await user.click(within(dialog).getByRole('button', { name: 'Nie pokazuj tej podpowiedzi' }));
  expect(screen.queryByText(/Kończy się OC Toyoty Corolli/)).not.toBeInTheDocument();
});

test('po wysłaniu kafel znika, a sprawa toczy się bez udziału', () => {
  renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  expect(screen.getByText('Nic nie wymaga dziś Twojej decyzji.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Dokończ sprawę' })).not.toBeInTheDocument();
  expect(screen.getByText(/czekamy/i)).toBeInTheDocument();
});

test('szkic pokazuje numer pytania i przycisk „Dokończ sprawę”', () => {
  renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithDraft('jan', 'jan-vat', 1) });
  expect(screen.getByText('Wyjaśnienie: pytanie 2 z 5, potem wysyłka')).toBeInTheDocument();
  expect(screen.queryByText(/Szkic, pytanie/)).not.toBeInTheDocument();
  expect(screen.queryByText(/Krok \d z/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Dokończ sprawę' })).toBeInTheDocument();
});

test('u Ewy po wysłaniu kafel zostaje z wizytą w urzędzie', () => {
  renderWithApp(<Shell />, { persona: 'ewa', now, storage: storageWithSentCase('ewa', 'ewa-dowod') });
  expect(screen.getByText(/^Wizyta w urzędzie$/)).toBeInTheDocument();
  expect(screen.getByText(/^do \S+ \d\d\.\d\d$/)).not.toHaveClass('hot');
  expect(screen.getByRole('button', { name: 'Zobacz szczegóły' })).toBeInTheDocument();
});

test('Nadchodzi jest posortowane po terminie, a skrzynka liczy nieprzeczytane', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  const upcoming = screen.getByRole('group', { name: 'Nadchodzi' });
  const titles = within(upcoming).getAllByRole('button').map((b) => b.textContent ?? '');
  expect(titles[0]).toMatch(/Składki ZUS za październik/);
  expect(titles[1]).toMatch(/Kończy się OC Transportera/);
  expect(screen.getByRole('button', { name: 'Skrzynka, 1 nieprzeczytana' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Profil: Jan Wiśniewski' })).toBeInTheDocument();
});

test('pasek zakładek jest widoczny na Dziś', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  expect(screen.getByRole('navigation', { name: 'Główna' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Dziś' })).toHaveAttribute('aria-current', 'page');
});

test('wpis w Nadchodzi ma kartkę z datą i krótki opis z odliczaniem', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  const upcoming = screen.getByRole('group', { name: 'Nadchodzi' });
  const tax = within(upcoming).getByRole('button', { name: /Podatek od nieruchomości/ });
  expect(within(tax).getByText('210 zł, za 20 dni')).toBeInTheDocument();
  expect([...tax.querySelectorAll('.n-cal [aria-hidden]')].map((e) => e.textContent)).toEqual(['7', 'gru']);
  expect(within(tax).getByText('poniedziałek 7 grudnia')).toHaveClass('sr-only');
  const oc = within(upcoming).getByRole('button', { name: /Kończy się OC/ });
  expect(within(oc).getByText('Polisa w Warcie, za 12 dni')).toBeInTheDocument();
});

test('bez sprawy do decyzji najbliższy termin jest jedną dużą kartą, reszta w „Potem”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  expect(document.querySelector('.n-ltw')).toHaveClass('flip');
  const next = screen.getByRole('button', { name: /Najbliższy termin/ });
  expect(next).toHaveTextContent('za 12 dni');
  expect(next).toHaveTextContent('Kończy się OC Toyoty Corolli');
  const later = screen.getByRole('group', { name: 'Potem' });
  expect(within(later).queryByText(/OC Toyoty/)).not.toBeInTheDocument();
  expect(within(later).getByText(/Podatek od nieruchomości/)).toBeInTheDocument();
  const quiet = screen.getByRole('group', { name: 'W toku, bez Ciebie' });
  expect(quiet.querySelector('.n-ic')).toBeNull();
  await user.click(next);
  expect(screen.getByRole('dialog', { name: 'Skąd to wiem?' })).toBeInTheDocument();
});
