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

test('pasek pojazdu wysuwa kartę, a dotknięcie zdjęcia otwiera szczegóły', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(container.querySelector<HTMLElement>('.n-card.back[data-kind="pojazd"] .n-ctop')!);
  expect(screen.getByRole('heading', { level: 1, name: 'Dokumenty' })).toBeInTheDocument();
  await user.click(container.querySelector('.n-card.front[data-kind="pojazd"] .n-cid img')!);
  expect(screen.getByRole('heading', { level: 1, name: 'Pojazd' })).toBeInTheDocument();
});

test('mDowód: PESEL widać na karcie jak w aplikacji, a seria i numer są ukryte do świadomego odsłonięcia', async () => {
  const { user, container } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'marta', now });
  expect(within(container.querySelector<HTMLElement>('.n-card.face')!).getByText('91071427765')).toBeInTheDocument();
  expect(screen.getByText('••••••• 0432')).toBeInTheDocument();
  const toggle = screen.getByRole('button', { name: 'Pokaż dane' });
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await user.click(toggle);
  expect(screen.queryByText('••••••• 0432')).toBeNull();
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

test('„Pokaż dane” odsłania dane na karcie, a „Szczegóły” otwiera dokument; skrót prowadzi do sprawy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  expect(screen.queryByText('69020312845')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Pokaż dane' }));
  expect(screen.getByText(/69020312845/)).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1, name: 'Dokumenty' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Ukryj dane' }));
  expect(screen.queryByText(/69020312845/)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Szczegóły' }));
  expect(screen.getByRole('heading', { level: 1, name: 'mDowód' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Nowy dowód' }));
  expect(screen.getByRole('heading', { level: 1, name: /Twój dowód traci ważność/ })).toBeInTheDocument();
});

test('karta bez ukrytych danych nie obiecuje ich ukrycia i ma jeden przycisk', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).not.toHaveTextContent('Dane ukryte');
  expect(within(front).queryByRole('button', { name: 'Pokaż dane' })).toBeNull();
  expect(within(front).getByRole('button', { name: 'Szczegóły' })).toBeInTheDocument();
});

test('karta osoby ma jej zdjęcie, a karta pojazdu zdjęcie auta (każda osoba z autem)', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  expect(container.querySelector('.n-card.front .n-cid img')?.getAttribute('src')).toMatch(/osoby\/marta\.jpg$/);
  await user.click(container.querySelector<HTMLElement>('.n-card.back[data-kind="pojazd"] button')!);
  expect(container.querySelector('.n-card.front .n-cid .n-av.car img')?.getAttribute('src')).toMatch(/pojazdy\/marta\.webp$/);
  for (const persona of ['jan', 'ewa', 'kacper'] as const) {
    const r = renderWithApp(<DocumentScreen documentId="pojazd" />, { persona, now });
    expect(r.container.querySelector('.n-face .n-av.car img')?.getAttribute('src')).toMatch(new RegExp(`pojazdy/${persona}\\.webp$`));
    r.unmount();
  }
});

test('numer rejestracyjny wygląda jak tablica: na karcie w stosie i na ekranie pojazdu (też u Jana z dwoma autami)', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  await user.click(container.querySelector<HTMLElement>('.n-card.back[data-kind="pojazd"] button')!);
  expect(container.querySelector('.n-card.front .n-cid .n-plate')).toHaveTextContent('WX 4521K');
  for (const [persona, reg] of [['ewa', 'LU 5521P'], ['jan', 'KR 7G210']] as const) {
    const r = renderWithApp(<DocumentScreen documentId="pojazd" />, { persona, now });
    expect(r.container.querySelector('.n-face-data .n-plate')).toHaveTextContent(reg);
    r.unmount();
  }
});

test('na pasku karty jest nazwa i znaczek rodzaju; status widać tylko, gdy coś wymaga uwagi', () => {
  const { container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const kdr = screen.getByRole('button', { name: /Karta Dużej Rodziny/ });
  expect(kdr).toHaveAccessibleName(/Ważna bezterminowo/);
  expect(kdr.querySelector('.n-chip')).toBeNull();
  expect(kdr.querySelector('.n-badge svg')).not.toBeNull();
  expect(container.querySelector('.n-card.back[data-kind="pojazd"] .n-chip')).toHaveTextContent(/OC do/);
  // Ważny dokument na wierzchu: data ważności w treści karty, nie obok nazwy (ucinała ją).
  const front = container.querySelector('.n-card.front')!;
  expect(front.querySelector('.n-ctop .n-chip')).toBeNull();
  expect(front.querySelector('.n-cvalid')).toHaveTextContent(/Ważny do/);
});

test('KDR w szczegółach ma dane ze wzoru karty elektronicznej (z jawnym PESEL-em), „Moi bliscy” zamiast danych spoza wzoru, zniżki bez dopisków o przykładzie', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).not.toHaveTextContent(/Liczba osób|PESEL/);
  expect(within(front).queryByRole('button', { name: 'Pokaż dane' })).toBeNull();
  await user.click(within(front).getByRole('button', { name: 'Szczegóły' }));
  const card = container.querySelector<HTMLElement>('.n-card.face')!;
  expect(within(card).getByText('0000000 00001 01 001')).toBeVisible();
  expect(within(card).getByText('91071427765')).toBeVisible();
  expect(within(card).getByText('RZECZPOSPOLITA POLSKA')).toBeVisible();
  expect(card.querySelector('.n-holo')).not.toBeNull();
  // Karta jest żywa: w stopce tyka sam zegar, bez kropki i znaczka obok.
  expect(card.querySelector('.n-face-foot time')).not.toBeNull();
  expect(card.querySelector('.n-face-foot .n-badge, .n-face-clock i')).toBeNull();
  expect(screen.getAllByText('Ważna bezterminowo')).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: 'Znajdź zniżki' }));
  const discounts = within(screen.getByRole('dialog', { name: 'Zniżki dla rodziny' }));
  expect(discounts.queryByText(/Symulacja|przykładow/)).toBeNull();
  expect(discounts.getByRole('link', { name: /Emp@ti/ })).toHaveAttribute('href', 'https://empatia.gov.pl/znizki-i-ulgi-partnerow-kdr');
  // Najpierw ulgi z ustawy, potem zniżki partnerów w mieście osoby.
  const law = within(screen.getByRole('group', { name: 'Ulgi z ustawy' }));
  expect(law.getByText('Przejazdy koleją')).toBeVisible();
  expect(law.getByText(/37%.*49%/)).toBeVisible();
  expect(law.getByText(/75%/)).toBeVisible();
  expect(law.getByText('Parki narodowe')).toBeVisible();
  const partners = within(screen.getByRole('group', { name: 'Zniżki partnerów' }));
  expect(partners.getAllByText(/^Warszawa, /)).toHaveLength(3);
  // Ze zniżki korzysta się, pokazując kod, więc arkusz prowadzi prosto do niego.
  await user.click(discounts.getByRole('button', { name: 'Pokaż kod QR' }));
  // Kod jest na chwilę: krzyżyk i Escape wracają do zniżek, więc osobna strzałka „Wstecz” byłaby zbędna.
  expect(within(screen.getByRole('dialog', { name: 'Kod QR' })).queryByRole('button', { name: 'Wstecz' })).toBeNull();
  await user.click(within(screen.getByRole('dialog', { name: 'Kod QR' })).getByRole('button', { name: 'Zamknij' }));
  await user.click(within(await screen.findByRole('dialog', { name: 'Zniżki dla rodziny' })).getByRole('button', { name: 'Pokaż kod QR' }));
  await user.keyboard('{Escape}');
  expect(await screen.findByRole('dialog', { name: 'Zniżki dla rodziny' })).toBeVisible();
  await user.keyboard('{Escape}');
  // Zamiast danych spoza wzoru karty: „Moi bliscy”, jak w mObywatelu.
  expect(screen.queryByRole('group', { name: 'Dane dokumentu' })).toBeNull();
  const close = screen.getByRole('group', { name: 'Moi bliscy' });
  expect(within(close).getAllByText(/Kowalsk/)).toHaveLength(4);
  expect(within(close).getByText('Helena Kowalska')).toBeVisible();
  expect(within(close).getByText('Mąż, ważna bezterminowo')).toBeVisible();
  expect(within(close).getAllByText(/^Córka, ważna do \d\d\.\d\d\.\d{4}$/)).toHaveLength(2);
  expect(screen.queryByText('••••••• 7765')).toBeNull();
  const present = within(container.querySelector<HTMLElement>('.n-short')!).getByRole('button', { name: 'Kod QR' });
  await user.click(present);
  const sheet = screen.getByRole('dialog', { name: 'Kod QR' });
  const dialog = within(sheet);
  // Arkusz nie powtarza karty, która stoi nad nim: ma tylko kod do weryfikacji.
  expect(sheet.querySelector('.n-card')).toBeNull();
  expect(dialog.getByRole('img', { name: 'Kod QR do weryfikacji' })).toBeVisible();
  expect(dialog.queryByText(/przykładowy/i)).toBeNull();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(present).toHaveFocus();
});

test('karta pojazdu ma termin OC i „Szczegóły” we wspólnej stopce', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(container.querySelector<HTMLElement>('.n-card.back[data-kind="pojazd"] button')!);
  const front = container.querySelector('.n-card.front')!;
  expect(front.querySelector('.n-ctop .n-chip')).toBeNull();
  const footer = front.querySelector<HTMLElement>('.n-cacts')!;
  expect(footer.querySelector('.n-vehicle-status')).toHaveTextContent(/OC do/);
  const details = within(footer).getByRole('button', { name: 'Szczegóły' });
  expect(details).not.toHaveClass('fill');
  expect(front.querySelector('.n-cbody .n-chip')).toBeNull();
  details.focus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('heading', { level: 1, name: 'Pojazd' })).toBeInTheDocument();
});

test('ekran mDowodu: pola z aplikacji mObywatel z podpisami pod wartością, flaga, ważność tylko w stopce', () => {
  const { container } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'marta', now });
  const face = container.querySelector<HTMLElement>('.n-card.face')!;
  expect(face.querySelector('.n-flag')).not.toBeNull();
  const labels = [...face.querySelectorAll('.n-face-data dt')].map((d) => d.textContent);
  expect(labels).toEqual(['Imię (imiona)', 'Nazwisko', 'Obywatelstwo', 'Data urodzenia', 'Numer PESEL']);
  expect(within(face).getByText('Marta')).toBeInTheDocument();
  expect(within(face).getByText('POLSKIE')).toBeInTheDocument();
  expect(face.querySelector('.n-cvalid')).toBeNull();
  expect(screen.getAllByText(/Ważny do/)).toHaveLength(1);
  // Pod kartą tylko to, czego nie ma na karcie.
  const list = within(screen.getByRole('group', { name: 'Dane dokumentu' }));
  expect(list.queryByText(/PESEL|Imię \(imiona\)|Data urodzenia/)).toBeNull();
  // Pod kartą to, co aplikacja pokazuje w szczegółach mDowodu.
  expect([...screen.getByRole('group', { name: 'Dane dokumentu' }).querySelectorAll('small')].map((s) => s.textContent))
    .toEqual(['Seria i numer dowodu', 'Data wydania', 'Imię ojca', 'Imię matki']);
  expect(list.getByText('20.05.2021')).toBeInTheDocument();
});

test('karta prawa jazdy ma dane z aplikacji i pole UE, punkty nie są daną dokumentu', () => {
  const p = renderWithApp(<DocumentScreen documentId="prawo-jazdy" />, { persona: 'marta', now });
  const face = p.container.querySelector<HTMLElement>('.n-face-data')!;
  expect([...face.querySelectorAll('dt')].map((d) => d.textContent)).toEqual(['Imię (imiona)', 'Nazwisko', 'Data urodzenia', 'Numer PESEL', 'Kategorie']);
  expect(p.container.querySelector('svg.n-eu')).not.toBeNull();
  expect(screen.queryByText('Punkty karne', { selector: 'small' })).toBeNull();
  expect([...screen.getByRole('group', { name: 'Dane dokumentu' }).querySelectorAll('small')].map((s) => s.textContent))
    .toEqual(['Numer prawa jazdy', 'Numer blankietu', 'Data wydania', 'Organ wydający', 'Uprawnienia od']);
  p.unmount();
});

test('model i tablica pojazdu zachowują podpisy dla czytnika', () => {
  const v = renderWithApp(<DocumentScreen documentId="pojazd" />, { persona: 'marta', now });
  expect(v.container.querySelector('.n-flag')).toBeNull();
  const data = within(v.container.querySelector<HTMLElement>('.n-face-data')!);
  expect(data.getByText('Numer rejestracyjny', { selector: 'dt' })).toHaveClass('sr-only');
  expect(data.getByText('Marka i model', { selector: 'dt' })).toHaveClass('sr-only');
});

test('zmiana karty tylko ją przesuwa: kolejność w drzewie i wysokości zostają, treść z tyłu jest wyłączona', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const order = () => [...container.querySelectorAll('.n-card')].map((c) => c.getAttribute('data-doc'));
  const before = order();
  expect(screen.getAllByRole('button', { name: 'Szczegóły' })).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  expect(order()).toEqual(before);
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).toHaveTextContent('mPrawo jazdy');
  expect(front.style.getPropertyValue('--i')).toBe(String(before.length - 1));
  expect(container.querySelector('.n-card.back .n-cacts')!.closest('[inert]')).not.toBeNull();
  expect(screen.getAllByRole('button', { name: 'Szczegóły' })).toHaveLength(1);
});

test('„Moi bliscy”: wiersz otwiera kartę członka rodziny, którą można okazać jak własną', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  await user.click(within(container.querySelector<HTMLElement>('.n-card.front')!).getByRole('button', { name: 'Szczegóły' }));
  // Każdy bliski ma swoje zdjęcie, jak na karcie.
  expect(screen.getByRole('group', { name: 'Moi bliscy' }).querySelectorAll('.n-av.photo img')).toHaveLength(4);
  await user.click(within(screen.getByRole('group', { name: 'Moi bliscy' })).getByRole('button', { name: /Zofia Kowalska/ }));
  const card = container.querySelector<HTMLElement>('.n-card.face')!;
  expect(within(card).getByText('Zofia Kowalska')).toBeVisible();
  expect(within(card).getByText('0000000 00001 03 001')).toBeVisible();
  expect(within(card).getByText(/^Ważna do \d\d\.\d\d\.\d{4}$/)).toBeVisible();
  expect(within(card).queryByText('91071427765')).toBeNull();
  expect(card.querySelector('.n-av.photo img')).not.toBeNull();
  // Na karcie bliskiego nie ma znowu listy bliskich.
  expect(screen.queryByRole('group', { name: 'Moi bliscy' })).toBeNull();
  // Nagłówek mówi, jaki to dokument (imię jest już na karcie): kasjer widzi, że to KDR.
  expect(container.querySelector('.app-body .n-nav-title')?.textContent).toBe('Karta Dużej Rodziny');
  // Bez kółka „Rodzina”: prowadziło do listy, która odsyłała z powrotem na tę kartę.
  expect(screen.queryByRole('button', { name: 'Rodzina' })).toBeNull();
});

test('pole „Zapytaj o…” przy dokumencie otwiera asystenta z pytaniami o ten dokument', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  await user.click(within(container.querySelector<HTMLElement>('.n-card.front')!).getByRole('button', { name: 'Szczegóły' }));
  expect(screen.queryByRole('button', { name: 'Zapytaj o ten dokument' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Zapytaj o Kartę Dużej Rodziny…' }));
  expect(screen.getByText('Pytasz o: Karta Dużej Rodziny')).toBeInTheDocument();
  await user.click(within(screen.getByRole('group', { name: 'Przykładowe pytania' })).getByRole('button', { name: 'Do kiedy jest ważna karta?' }));
  expect(await within(screen.getByRole('log')).findByText(/Twoja karta jest ważna bezterminowo/)).toBeInTheDocument();
});

test('odpowiedź o zniżkach ma listę z wyróżnionymi liczbami i przycisk do arkusza zniżek', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  await user.click(within(container.querySelector<HTMLElement>('.n-card.front')!).getByRole('button', { name: 'Szczegóły' }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o Kartę Dużej Rodziny…' }));
  await user.click(within(screen.getByRole('group', { name: 'Przykładowe pytania' })).getByRole('button', { name: 'Jakie mam zniżki z kartą?' }));
  const log = screen.getByRole('log');
  const button = await within(log).findByRole('button', { name: 'Znajdź zniżki' });
  // Punkty to prawdziwa lista (druga linia punktu z wcięciem), procenty wyróżnione.
  const items = log.querySelectorAll('.chat-text li');
  expect(items).toHaveLength(3);
  expect(items[0]!.textContent).toBe('Kolej: rodzice 37% taniej na bilety jednorazowe, 49% na miesięczne');
  expect([...items[0]!.querySelectorAll('strong')].map((b) => b.textContent)).toEqual(['37%', '49%']);
  await user.click(button);
  expect(await screen.findByRole('dialog', { name: 'Zniżki dla rodziny' })).toBeVisible();
});

test('mDowód ma w stopce karty status z zegarem i skrót Kod QR; pojazd ma w stopce OC i badanie, bez zegara i QR', async () => {
  const { user, container, unmount } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Szczegóły' }));
  const card = container.querySelector<HTMLElement>('.n-card.face')!;
  expect(card.querySelector('.n-face-foot time')).not.toBeNull();
  expect(within(card).getByText(/Ważny do/)).toBeInTheDocument();
  expect(screen.queryByText('Dokument ważny')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Kod QR' }));
  expect(screen.getByRole('dialog', { name: 'Kod QR' })).toBeInTheDocument();
  unmount();
  const v = renderWithApp(<DocumentScreen documentId="pojazd" />, { persona: 'marta', now });
  expect(v.container.querySelector('.n-face-foot time')).toBeNull();
  expect([...v.container.querySelectorAll('.n-face-dates li')].map((l) => [l.className, l.textContent]))
    .toEqual([['n-face-valid warn', 'OC do 29.11.2026, zostało 12 dni'], ['n-face-valid ok', 'Badanie do 12.04.2027']]);
  // Sekcje jak w „Moich pojazdach”, a termin OC prowadzi do przypomnienia z ekranu Dziś.
  expect([...v.container.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(
    ['Badanie techniczne', 'Ubezpieczenie OC', 'Dowód rejestracyjny', 'Dane pojazdu']);
  // Kółko jest tylko wtedy, gdy prowadzi dokądś („mStłuczka” kończyła się na „niedostępna”).
  expect([...v.container.querySelectorAll('.n-short > *')].map((e) => e.textContent)).toEqual(['Historia pojazdu', 'Sprawdź OC']);
  const reminder = v.container.querySelector('.doc-reminder')!;
  expect(reminder).toHaveTextContent('Polisa w Warcie. Zwykle przedłuża się sama, jeśli jej nie wypowiesz.');
  // Okrągłe przyciski zaraz pod kartą, przypomnienie pod nimi.
  expect(reminder.compareDocumentPosition(v.container.querySelector('.n-short')!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
});

test('mDowód: data ważności tylko w stopce, bez kółek i wierszy prowadzących do „niedostępna”', () => {
  const { container, unmount } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'marta', now });
  expect(screen.queryByText('Dowód ważny do')).toBeNull();
  expect(screen.getAllByText(/20\.05\.2031/)).toHaveLength(1);
  expect([...container.querySelectorAll('.n-short > *')].map((e) => e.textContent)).toEqual(['Kod QR']);
  expect(screen.queryByRole('group', { name: 'Usługi' })).toBeNull();
  unmount();
  // U Kacpra w stopce prawa jazdy są punkty, więc „Ważne do” zostaje w danych.
  renderWithApp(<DocumentScreen documentId="prawo-jazdy" />, { persona: 'kacper', now });
  expect(screen.getByText('Ważne do')).toBeInTheDocument();
});

test('mLegitymacja: pola jak we wzorze z aplikacji, flaga, numer albumu pod kartą, ulgi zamiast zastrzegania', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Szczegóły' }));
  const face = container.querySelector<HTMLElement>('.n-card.face[data-kind="legitymacja"]')!;
  expect([...face.querySelectorAll('.n-face-data dt')].map((d) => d.textContent))
    .toEqual(['Imię (imiona)', 'Nazwisko', 'Data urodzenia', 'Numer PESEL', 'Data wydania', 'Nazwa uczelni']);
  expect(face.querySelector('.n-flag')).not.toBeNull();
  expect(face.querySelector('.n-face-rp')).toBeNull();
  expect([...screen.getByRole('group', { name: 'Dane dokumentu' }).querySelectorAll('small')].map((s) => s.textContent)).toEqual(['Numer albumu']);
  expect([...container.querySelectorAll('.n-short > *')].map((e) => e.textContent)).toEqual(['Kod QR', 'Ulgi studenckie']);
  await user.click(screen.getByRole('button', { name: 'Ulgi studenckie' }));
  const sheet = within(await screen.findByRole('dialog', { name: 'Ulgi studenckie' }));
  expect(sheet.getByText('Przejazdy koleją')).toBeInTheDocument();
  expect(sheet.getByText('Bilety 50% taniej, bez limitu wieku')).toBeInTheDocument();
});

test('historia pojazdu: z ekranu auta, podsumowanie i oś czasu od najnowszego, szkoda istotna wyróżniona', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /^Pojazd,/ }));
  await user.click(screen.getByRole('button', { name: 'Szczegóły' }));
  await user.click(screen.getByRole('button', { name: 'Historia pojazdu' }));
  expect(screen.getByRole('heading', { name: 'Volkswagen Golf IV 1.4' })).toBeInTheDocument();
  expect(screen.getByText('Właściciele w Polsce').nextSibling).toHaveTextContent('4');
  expect(screen.getByText('241 305 km, 20.01.2026')).toBeInTheDocument();
  const items = [...container.querySelectorAll('.vh-tl li')];
  expect(items.map((li) => li.querySelector('b')!.textContent)).toEqual([
    'Okresowe badanie techniczne', 'Zmiana właściciela', 'Okresowe badanie techniczne', 'Powstanie szkody istotnej',
    'Pierwsza rejestracja w Polsce', 'Rok produkcji']);
  expect(items[3]).toHaveClass('flag');
});

test('historia pojazdu z Usług: lista aut osoby zamiast „usługa nie działa”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.click(screen.getByRole('button', { name: /Historia pojazdu/ }));
  expect(screen.queryByText(/nie da się otworzyć/)).toBeNull();
  const list = within(screen.getByRole('group', { name: 'Twoje pojazdy' }));
  await user.click(list.getByRole('button', { name: /VW Transporter/ }));
  expect(screen.getByRole('heading', { name: 'VW Transporter 2.0 TDI' })).toBeInTheDocument();
});

test('w stosie Dokumentów pod kartą nie ma kółek, które kończą się na „niedostępna”', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  expect(screen.queryByRole('button', { name: 'Zastrzeż dokument' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Sprawdź PESEL' })).toBeNull();
  expect(container.querySelector('.n-short')).toBeNull();
  // Ewa ma sprawę nowego dowodu, więc jej kółko „Nowy dowód” zostaje (osobny test wyżej je klika).
});
