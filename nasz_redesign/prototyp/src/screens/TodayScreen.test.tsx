import { PERSONAS } from '../domain/personas';
import { CASES } from '../domain/cases';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { dispatchForTest, renderWithApp, storageWithDraft, storageWithSentCase } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Marta widzi tytuł Dziś, sprawę do odpowiedzi i termin', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  expect(screen.getByRole('heading', { level: 1, name: 'Dziś' })).toBeInTheDocument();
  const hero = screen.getByRole('region', { name: 'Sprawa do załatwienia' });
  expect(within(hero).getByText('Do odpowiedzi')).toBeInTheDocument();
  expect(within(hero).getByRole('button', { name: 'Urząd prosi o 3 faktury do ulgi w PIT-37' })).toBeInTheDocument();
  expect(within(hero).queryByText('Urząd Skarbowy Warszawa-Mokotów')).not.toBeInTheDocument();
  expect(within(hero).queryByText(/Krok \d z/)).not.toBeInTheDocument();
  expect(within(hero).getByText('pon. 23.11')).toBeInTheDocument();
  // Bez rozwijania: co asystent ma, ile zostało pytań, termin i obie drogi od razu.
  expect(within(hero).getByRole('group', { name: 'Asystent ma już' })).toHaveTextContent('3 faktury');
  expect(within(hero).getByRole('button', { name: 'Zostały 3 pytania · ok. 2 min' })).toBeInTheDocument();
  expect(within(hero).getByText('Zostało 6 dni')).toHaveClass('warm');
  expect(within(hero).getByRole('button', { name: 'Załatw z asystentem' })).toBeInTheDocument();
  expect(within(hero).getByRole('button', { name: 'Wypełnij samodzielnie' })).toBeInTheDocument();
  expect(hero.querySelector('details')).toBeNull();
});

test.each([['jan', 'Do odpowiedzi'], ['ewa', 'Do złożenia'], ['kacper', 'Do zapłaty']] as const)(
  '%s widzi etykietę własnej sprawy', (persona, label) => {
    renderWithApp(<Shell />, { persona, now });
    expect(within(screen.getByRole('region', { name: 'Sprawa do załatwienia' })).getByText(label)).toBeInTheDocument();
    expect(screen.queryByText(/PIT-37/)).not.toBeInTheDocument();
  });

test('pojedyncze przypomnienie ma nagłówek „Najbliższy termin”', () => {
  renderWithApp(<Shell />, { persona: 'kacper', now });
  expect(screen.getByRole('group', { name: 'Najbliższy termin' })).toBeInTheDocument();
});

test('pozycja z Dziś otwiera szczegóły: termin, opis, a źródła cicho na dole; ukrycie usuwa pozycję', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  expect(screen.queryByRole('button', { name: 'Pokaż auto' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Kończy się OC Toyoty Corolli/ }));
  const dialog = screen.getByRole('dialog', { name: 'Kończy się OC Toyoty Corolli' });
  expect(within(dialog).getByText('Termin')).toBeInTheDocument();
  expect(within(dialog).getByText(/za 12 dni/)).toBeInTheDocument();
  expect(within(dialog).getByText(/Zwykle przedłuża się sama/)).toBeInTheDocument();
  const sources = within(dialog).getByRole('list', { name: 'Na podstawie' });
  expect(within(sources).getByText(/rejestr pojazdów/i)).toBeInTheDocument();
  expect(within(dialog).queryByRole('group', { name: 'Źródła' })).not.toBeInTheDocument();
  await user.click(within(dialog).getByRole('button', { name: 'Nie przypominaj o tym' }));
  expect(screen.queryByText(/Kończy się OC Toyoty Corolli/)).not.toBeInTheDocument();
});

test.each(Object.values(CASES))('$id: po wysłaniu karta pokazuje bieżący etap i otwiera szczegóły', async def => {
  const { user } = renderWithApp(<Shell />, { persona: def.personaId, now, storage: storageWithSentCase(def.personaId, def.id) });
  const hero = screen.getByRole('region', { name: 'Sprawa do załatwienia' });
  expect(hero.querySelector('[aria-current="step"]')).toHaveTextContent(def.stages[def.stageAt.sent]!.short);
  await user.click(within(hero).getByRole('button', { name: 'Zobacz szczegóły' }));
  expect(screen.getByRole('region', { name: 'Stan sprawy' })).toBeInTheDocument();
});

test('szkic pokazuje numer pytania i przycisk „Dokończ sprawę”', () => {
  renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithDraft('jan', 'jan-vat', 1) });
  expect(screen.getByText(/Zostały 3 pytania ·/)).toBeInTheDocument();
  expect(screen.queryByText(/Krok \d z/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Dokończ samodzielnie' })).toBeInTheDocument();
});

test('u Ewy po wysłaniu kafel zostaje z wizytą w urzędzie', () => {
  renderWithApp(<Shell />, { persona: 'ewa', now, storage: storageWithSentCase('ewa', 'ewa-dowod') });
  expect(screen.getByText(/^Wizyta w urzędzie$/)).toBeInTheDocument();
  // Po wysłaniu zamiast pytań etapy sprawy z bieżącym zaznaczonym.
  expect(within(screen.getByRole('list', { name: 'Etapy sprawy' })).getAllByRole('listitem').filter((li) => li.getAttribute('aria-current') === 'step')).toHaveLength(1);
  expect(screen.getByText(/^do \S+ \d\d\.\d\d$/)).not.toHaveClass('hot');
  expect(screen.queryByRole('button', { name: 'Wypełnij samodzielnie' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zobacz szczegóły' })).toBeInTheDocument();
});

test('najbliższe terminy są posortowane, a skrzynka liczy nieprzeczytane', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  const upcoming = screen.getByRole('group', { name: 'Najbliższe terminy' });
  const titles = within(upcoming).getAllByRole('button').filter((b) => b.classList.contains('n-r-btn')).map((b) => b.textContent ?? '');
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

test('wpis w najbliższych terminach ma kartkę z datą i krótki opis z odliczaniem', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  const upcoming = screen.getByRole('group', { name: 'Najbliższe terminy' });
  const tax = within(upcoming).getByRole('button', { name: /Podatek od nieruchomości/ });
  expect(within(tax).getByText('210 zł, za 20 dni')).toBeInTheDocument();
  expect([...tax.querySelectorAll('.n-cal [aria-hidden]')].map((e) => e.textContent)).toEqual(['7', 'gru']);
  expect(within(tax).getByText('poniedziałek 7 grudnia')).toHaveClass('sr-only');
  const oc = within(upcoming).getByRole('button', { name: /Kończy się OC/ });
  expect(within(oc).getByText('Polisa w Warcie, za 12 dni')).toBeInTheDocument();
});

test('bez sprawy do decyzji najbliższy termin jest jedną dużą kartą, reszta w „Później”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  const next = screen.getByRole('button', { name: /Najbliższy termin/ });
  expect(next).toHaveTextContent('za 12 dni');
  expect(next).toHaveTextContent('Kończy się OC Toyoty Corolli');
  const later = screen.getByRole('group', { name: 'Później' });
  expect(within(later).queryByText(/OC Toyoty/)).not.toBeInTheDocument();
  expect(within(later).getByText(/Podatek od nieruchomości/)).toBeInTheDocument();
  const quiet = screen.getByRole('group', { name: 'Nie musisz nic robić' });
  expect(quiet.querySelector('.n-ic')).not.toBeNull();
  expect(within(quiet).getByText('ZUS rozpatruje').childElementCount).toBe(0);
  await user.click(next);
  expect(screen.getByRole('dialog', { name: 'Kończy się OC Toyoty Corolli' })).toBeInTheDocument();
});

test('źródło ma znak swojego rodzaju: rejestr inny niż dokument', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Kończy się OC Toyoty Corolli/ }));
  const dialog = screen.getByRole('dialog', { name: 'Kończy się OC Toyoty Corolli' });
  const icon = (label: RegExp) => within(dialog).getByText(label).closest('li')!.querySelector('use')!.getAttribute('href');
  expect(icon(/Rejestr pojazdów/)).toBe('#i-db');
  expect(icon(/Dokument „Pojazd/)).toBe('#i-cards');
});

describe('źródło prowadzi do siebie', () => {
  test('wysłany wniosek otwiera to, co wysłano, a zamknięcie wraca do pozycji', async () => {
    const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
    await user.click(screen.getByRole('button', { name: /800\+ dla Heleny/ }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Wniosek wysłany/ }));
    const sent = screen.getByRole('dialog', { name: 'Wniosek o świadczenie wychowawcze 800+' });
    expect(within(sent).getByText('Zakład Ubezpieczeń Społecznych')).toBeInTheDocument();
    expect(within(sent).getByText('ZUS rozpatruje')).toBeInTheDocument();
    expect(within(sent).getByRole('group', { name: 'Co jest we wniosku' })).toHaveTextContent('Helena Kowalska');
    // Strona w arkuszu: ‹ wraca do pozycji, × zamyka całość.
    await user.click(within(sent).getByRole('button', { name: 'Wstecz' }));
    expect(await screen.findByRole('dialog', { name: '800+ dla Heleny' })).toBeInTheDocument();
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Wniosek wysłany/ }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Zamknij' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  test('pismo w Skrzynce otwiera pismo, dokument otwiera dokument, rejestr nie jest przyciskiem', async () => {
    const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
    await user.click(screen.getByRole('button', { name: /Podatek od nieruchomości/ }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Decyzja Urzędu m\.st\. Warszawy/ }));
    expect(screen.getByRole('dialog', { name: 'Decyzja podatkowa 2026' })).toBeInTheDocument();
    // × na stronie pisma zamyka cały arkusz od razu.
    await user.click(screen.getByRole('button', { name: 'Zamknij' }));
    await user.click(await screen.findByRole('button', { name: /Kończy się OC Toyoty Corolli/ }));
    const oc = screen.getByRole('dialog');
    expect(within(oc).queryByRole('button', { name: /Rejestr pojazdów/ })).not.toBeInTheDocument();
    await user.click(within(oc).getByRole('button', { name: /Dokument „Pojazd”/ }));
    expect(await screen.findByRole('heading', { level: 1, name: /Toyota Corolla|Pojazd/ })).toBeInTheDocument();
  });
});

test('w „Nie musisz nic robić” czas mówi, od kiedy trwa stan („ZUS rozpatruje”, „od 7 dni”)', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  const row = within(screen.getByRole('group', { name: 'Nie musisz nic robić' })).getByRole('button', { name: /800\+ dla Heleny/ });
  expect(row).toHaveTextContent('od 7 dni');
  expect(row).not.toHaveTextContent('dni temu');
});

test('przycisk w wierszu robi rzecz od razu: Jan płaci ZUS w asystencie', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(within(screen.getByRole('group', { name: 'Najbliższe terminy' })).getByRole('button', { name: 'Zapłać' }));
  expect(await screen.findByText('Gotowe do zapłaty')).toBeInTheDocument();
});

test('„Sprawdź” przy punktach otwiera usługę', async () => {
  const kacper = renderWithApp(<Shell />, { persona: 'kacper', now });
  await kacper.user.click(screen.getByRole('button', { name: 'Sprawdź' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Punkty karne' })).toBeInTheDocument();
});

test('przesunięcie wiersza w lewo chowa przypomnienie, „Cofnij” przywraca; krótkie przesunięcie wraca na miejsce', async () => {
  Element.prototype.setPointerCapture ??= () => {};
  // jsdom nie ma PointerEvent: bez tego zdarzenie nie niesie clientX.
  (window as { PointerEvent?: unknown }).PointerEvent ??= class extends MouseEvent {};
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  const row = () => screen.queryByRole('button', { name: /Kończy się OC Toyoty Corolli/ })?.closest<HTMLElement>('.n-swipe-fg') ?? null;
  const swipe = (el: HTMLElement, to: number) => {
    fireEvent.pointerDown(el, { clientX: 300, clientY: 10, button: 0 });
    fireEvent.pointerMove(el, { clientX: 290, clientY: 10 });
    fireEvent.pointerMove(el, { clientX: 300 - to, clientY: 10 });
    fireEvent.pointerUp(el, { clientX: 300 - to, clientY: 10 });
  };
  swipe(row()!, 40);
  expect(row()).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  swipe(row()!, 140);
  await waitFor(() => expect(row()).toBeNull());
  await user.click(screen.getByRole('button', { name: 'Cofnij' }));
  expect(row()).toBeInTheDocument();
});

test('„Nie musisz nic robić”: pozycję i wysłaną sprawę da się schować przesunięciem, pozycję też przyciskiem w szczegółach', async () => {
  Element.prototype.setPointerCapture ??= () => {};
  (window as { PointerEvent?: unknown }).PointerEvent ??= class extends MouseEvent {};
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  const quiet = () => screen.queryByRole('group', { name: 'Nie musisz nic robić' });
  const swipe = (name: RegExp) => {
    const el = screen.getByRole('button', { name }).closest<HTMLElement>('.n-swipe-fg')!;
    fireEvent.pointerDown(el, { clientX: 300, clientY: 10, button: 0 });
    fireEvent.pointerMove(el, { clientX: 290, clientY: 10 });
    fireEvent.pointerMove(el, { clientX: 160, clientY: 10 });
    fireEvent.pointerUp(el, { clientX: 160, clientY: 10 });
  };
  swipe(/Urząd prosi o 3 faktury/);
  await waitFor(() => expect(screen.queryByRole('button', { name: /Urząd prosi o 3 faktury/ })).toBeNull());
  await user.click(within(quiet()!).getByRole('button', { name: /800\+ dla Heleny/ }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Nie przypominaj o tym' }));
  await waitFor(() => expect(quiet()).toBeNull());
});

test('pusty ekran Dziś pokazuje ostatnią sprawę, a przywrócone przypomnienie zastępuje ten widok', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  const ids = ['marta-us', ...PERSONAS.marta.today.map(item => item.id)];
  act(() => ids.forEach(itemId => dispatchForTest({ type: 'hideItem', itemId })));
  expect(screen.getByRole('heading', { name: 'Na dziś masz spokój' })).toBeInTheDocument();
  act(() => dispatchForTest({ type: 'unhideItem', itemId: 'marta-us' }));
  expect(screen.queryByText('Na dziś masz spokój')).toBeNull();
  act(() => dispatchForTest({ type: 'hideItem', itemId: 'marta-us' }));
  await user.click(screen.getByRole('button', { name: 'Zobacz ostatnią sprawę' }));
  expect(screen.getByRole('region', { name: 'Stan sprawy' })).toBeInTheDocument();
});
