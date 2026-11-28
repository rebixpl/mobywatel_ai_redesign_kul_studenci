import { screen, waitFor, within } from '@testing-library/react';
import { DocumentsScreen } from './DocumentsScreen';
import { DocumentScreen } from './DocumentScreen';
import { Shell } from '../shell/Shell';
import { dispatchForTest, pickTip, renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Kacper ma legitymację na przodzie, Marta mDowód', () => {
  const k = renderWithApp(<DocumentsScreen />, { persona: 'kacper', now });
  // Bez „studencka”: pełna nazwa wchodziła na hologram z orłem.
  expect(k.container.querySelector('.n-card.front .n-ctitle')).toHaveTextContent(/^mLegitymacja$/);
  k.unmount();
  const m = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  expect(m.container.querySelector('.n-card.front')).toHaveTextContent('mDowód');
});

test('pasek pojazdu wysuwa kartę, a dotknięcie zdjęcia otwiera szczegóły', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(container.querySelector<HTMLElement>('.n-card.back[data-kind="pojazd"] .n-pick-back')!);
  expect(screen.getByRole('heading', { level: 1, name: 'Dokumenty' })).toBeInTheDocument();
  await user.click(container.querySelector('.n-card.front[data-kind="pojazd"] .n-cid img')!);
  expect(screen.getByRole('heading', { level: 1, name: 'Pojazd' })).toBeInTheDocument();
});

test('mDowód w szczegółach nie chowa danych: PESEL na karcie, seria i numer na liście z kopiowaniem', () => {
  const { container } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'marta', now });
  expect(within(container.querySelector<HTMLElement>('.n-card.face')!).getByText('91071427765')).toBeInTheDocument();
  expect(screen.getByText('MCAA 10432')).toBeInTheDocument();
  expect(screen.queryByText(/•••/)).toBeNull();
  expect(screen.queryByRole('button', { name: /Pokaż dane|Ukryj dane/ })).toBeNull();
  expect(screen.getByRole('button', { name: 'Skopiuj: Seria i numer dowodu' })).toBeInTheDocument();
});

test('dokument Ewy pokazuje alarm i prowadzi do jej sprawy', () => {
  renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'ewa', now });
  expect(screen.getAllByText(/Dowód traci ważność sob\. 05\.12/).length).toBeGreaterThan(0);
  expect(screen.getByRole('button', { name: /Twój dowód traci ważność/ })).toBeInTheDocument();
});

test('Dokumenty to same karty: uwagi są na Dziś i w szczegółach, termin OC stoi na karcie pojazdu', () => {
  const { container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  expect(screen.queryByText('Wymaga uwagi')).toBeNull();
  expect(container.querySelector('.n-short')).toBeNull();
  expect(container.querySelector('.n-card[data-kind="pojazd"] .n-terms')).toHaveTextContent('OC29.11.2026zostało 12 dni');
});

test('dotknięcie karty odwraca ją na kod QR z licznikiem, a „Wróć do dokumentu” pokazuje znów dane', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const card = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(screen.queryByRole('img', { name: 'Kod QR do weryfikacji' })).toBeNull();
  await user.click(within(card).getByText('Marta Kowalska'));
  expect(card).toHaveClass('flipped');
  expect(within(card).getByRole('img', { name: 'Kod QR do weryfikacji' })).toBeInTheDocument();
  expect(within(card).getByRole('timer')).toHaveTextContent('3:00');
  expect(within(card).queryByRole('button', { name: 'Szczegóły' })).toBeNull();
  await user.click(within(card).getByRole('button', { name: 'Wróć do dokumentu' }));
  expect(card).toHaveClass('unflipped');
  expect(within(card).queryByRole('img', { name: 'Kod QR do weryfikacji' })).toBeNull();
  // Każdy dokument zachowuje własną stronę przy przewijaniu.
  await user.click(within(card).getByText('Marta Kowalska'));
  expect(card).toHaveClass('flipped');
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  expect(card).toHaveClass('back', 'flipped');
  expect(card.querySelector('.n-cqr')).toHaveAttribute('inert');
  const licence = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(licence).not.toHaveClass('flipped');
  await user.click(within(licence).getByText('Marta Kowalska'));
  await user.click(screen.getByRole('button', { name: /^mDowód,/ }));
  expect(card).toHaveClass('front', 'flipped');
  await user.click(within(card).getByRole('button', { name: 'Wróć do dokumentu' }));
  expect(licence).toHaveClass('back', 'flipped');
});

test('powrót z kodu: kod zostaje na karcie do połowy obrotu (bez czytnika i fokusu), a kolejny obrót daje świeży kod z fokusem', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const card = container.querySelector<HTMLElement>('.n-card.front')!;
  await user.click(within(card).getByText('Marta Kowalska'));
  await user.click(within(card).getByRole('button', { name: 'Wróć do dokumentu' }));
  const back = card.querySelector('.n-cqr');
  expect(back).not.toBeNull();
  expect(back).toHaveAttribute('aria-hidden', 'true');
  expect(back).toHaveAttribute('inert');
  await user.click(within(card).getByText('Marta Kowalska'));
  expect(card.querySelectorAll('.n-cqr')).toHaveLength(1);
  expect(within(card).getByRole('timer')).toHaveTextContent('3:00');
  expect(within(card).getByRole('button', { name: 'Wróć do dokumentu' })).toHaveFocus();
});

test('dane widać na karcie od razu, bez „Pokaż dane”; „Szczegóły” otwiera dokument, a skrót prowadzi do sprawy', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).toHaveTextContent('69020312845');
  expect(front).not.toHaveTextContent('Dane ukryte');
  expect(screen.queryByRole('button', { name: 'Pokaż dane' })).toBeNull();
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'mDowód' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Nowy dowód' }));
  expect(screen.getByRole('heading', { level: 1, name: /Twój dowód traci ważność/ })).toBeInTheDocument();
});

test('karta ma jeden przycisk: menu „Więcej”, bez „Pokaż dane” i „Szczegóły”', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).not.toHaveTextContent('Dane ukryte');
  expect(within(front).queryByRole('button', { name: 'Pokaż dane' })).toBeNull();
  expect(within(front).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['Więcej: mPrawo jazdy']);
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

test('u góry karty jest sama nazwa, bez znaczka i bez pigułki statusu (karta obok nie zmienia wyglądu, gdy wjeżdża na środek)', () => {
  const { container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const kdr = screen.getByRole('button', { name: /Karta Dużej Rodziny/ });
  expect(kdr).toHaveAccessibleName(/Ważna bezterminowo/);
  expect(container.querySelector('.n-stack .n-badge')).toBeNull();
  expect(container.querySelector('.n-chip')).toBeNull();
  expect(container.querySelector('.n-card.back[data-kind="pojazd"] .n-pick-back')).toHaveAccessibleName(/OC do/);
  // Ważny dokument na wierzchu: data ważności w treści karty, nie obok nazwy (ucinała ją).
  const front = container.querySelector('.n-card.front')!;
  expect(front.querySelector('.n-cvalid')).toHaveTextContent(/Ważny do/);
});

test('KDR w szczegółach ma dane ze wzoru karty elektronicznej (z jawnym PESEL-em), „Moi bliscy” zamiast danych spoza wzoru, zniżki bez dopisków o przykładzie', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).not.toHaveTextContent(/Liczba osób/);
  expect(front).toHaveTextContent(/Numer karty/);
  expect(within(front).queryByRole('button', { name: 'Pokaż dane' })).toBeNull();
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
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
  // Kod QR jest w kółku pod kartą, więc arkusz go nie powtarza; na dole tylko pomoc asystenta.
  expect(discounts.queryByRole('button', { name: 'Pokaż kod QR' })).toBeNull();
  expect(discounts.getByRole('button', { name: 'Zapytaj asystenta' })).toBeInTheDocument();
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

test('karta pojazdu ma pod tablicą terminy OC i badania (dni do końca, blisko terminu na żółto), a w stopce samo menu; dotknięcie karty otwiera szczegóły', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(container.querySelector<HTMLElement>('.n-card.back[data-kind="pojazd"] button')!);
  const front = container.querySelector('.n-card.front')!;
  const dates = [...front.querySelectorAll('.n-use .n-term')];
  expect(dates.map((d) => d.textContent)).toEqual(['OC29.11.2026zostało 12 dni', 'Badanie12.04.2027zostało 146 dni']);
  expect(dates.map((d) => d.className)).toEqual(['n-term warn', 'n-term']);
  const footer = front.querySelector<HTMLElement>('.n-cfoot')!;
  // Bez imienia i nazwiska: karta mówi o autach, a terminy stoją wyżej.
  expect(footer.textContent).toBe('');
  expect(within(footer).getByRole('button', { name: 'Więcej: Moje pojazdy' })).toBeInTheDocument();
  await user.click(within(front as HTMLElement).getByText('Toyota Corolla 1.8 Hybrid'));
  expect(screen.getByRole('heading', { level: 1, name: 'Pojazd' })).toBeInTheDocument();
});

test('karta kilku aut: wiersz to nazwa i tablica, a z terminów tylko ten blisko, jako żółta plakietka bez liczby dni', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: /Moje pojazdy/ }));
  const rows = [...container.querySelectorAll('.n-card.front .n-cars li')];
  expect(rows.map((r) => [...r.querySelectorAll('.n-cars-due')].map((x) => x.textContent))).toEqual([[], ['OC do 03.12.2026, zostało 16 dni']]);
  // Liczbę dni słyszy tylko czytnik ekranu; na oko termin oznacza żółty kolor.
  expect(rows[1]!.querySelector('.n-cars-due .sr-only')).toHaveTextContent('zostało 16 dni');
  expect(rows.map((r) => r.textContent)).not.toContainEqual(expect.stringMatching(/Badanie/));
});

test('terminy na karcie pojazdu Kacpra: dni liczone od dziś', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Moje pojazdy/ }));
  expect([...container.querySelectorAll('.n-card.front .n-term')].map((d) => d.textContent))
    .toEqual(['OC01.02.2027zostało 76 dni', 'Badanie20.01.2027zostały 64 dni']);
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

test('karuzela: dotknięcie sąsiedniej karty ją przywołuje, kolejność w drzewie zostaje, treść kart z boku jest wyłączona', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  const order = () => [...container.querySelectorAll('.n-card')].map((c) => c.getAttribute('data-doc'));
  const before = order();
  expect(screen.getAllByRole('button', { name: /^Więcej: / })).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  expect(order()).toEqual(before);
  const front = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(front).toHaveTextContent('mPrawo jazdy');
  expect([...container.querySelectorAll('.n-dots i')].map((d) => d.className)).toEqual(['', 'on', '', '', '']);
  expect(front.querySelector('[data-fresh]')).toHaveTextContent('Aktualne dziś, 9:41 · sprawdzone w rejestrze');
  expect(container.querySelector('.n-card.back .n-cfoot')!.closest('[inert]')).not.toBeNull();
  expect(screen.getAllByRole('button', { name: /^Więcej: / })).toHaveLength(1);
});

test('„Moi bliscy”: wiersz otwiera kartę członka rodziny, którą można okazać jak własną', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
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
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
  expect(screen.queryByRole('button', { name: 'Zapytaj o ten dokument' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Zapytaj o Kartę Dużej Rodziny…' }));
  expect(screen.getByText('Pytasz o: Karta Dużej Rodziny')).toBeInTheDocument();
  await pickTip(user, 'Do kiedy jest ważna karta?');
  expect(await within(screen.getByRole('log')).findByText(/Twoja karta jest ważna bezterminowo/)).toBeInTheDocument();
});

test('odpowiedź o zniżkach ma listę z wyróżnionymi liczbami i przycisk do arkusza zniżek', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o Kartę Dużej Rodziny…' }));
  await pickTip(user, 'Jakie mam zniżki z kartą?');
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
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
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
  // Cztery kółka; OC stoi już w danych auta, więc „Sprawdź OC” (lista aut z powrotem tutaj) tu nie wraca.
  expect([...v.container.querySelectorAll('.n-short > *')].map((e) => e.textContent)).toEqual(['Historia pojazdu', 'Sprzedaż', 'mStłuczka', 'Zgubiony?']);
  const reminder = v.container.querySelector('.doc-reminder')!;
  expect(reminder).toHaveTextContent('Polisa w Warcie. Zwykle przedłuża się sama, jeśli jej nie wypowiesz.');
  // Okrągłe przyciski zaraz pod kartą, przypomnienie pod nimi.
  expect(reminder.compareDocumentPosition(v.container.querySelector('.n-short')!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
});

test('mDowód: data ważności tylko w stopce, cztery kółka i żadnych wierszy prowadzących do „niedostępna”', () => {
  const { container, unmount } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'marta', now });
  expect(screen.queryByText('Dowód ważny do')).toBeNull();
  expect(screen.getAllByText(/20\.05\.2031/)).toHaveLength(1);
  expect([...container.querySelectorAll('.n-short > *')].map((e) => e.textContent)).toEqual(['Kod QR', 'Zastrzeż PESEL', 'Nowy dowód', 'Zgubiony?']);
  expect(container.querySelector('.n-short .off')).toBeNull();
  expect(screen.queryByRole('group', { name: 'Usługi' })).toBeNull();
  unmount();
  // U Kacpra w stopce prawa jazdy są punkty, więc „Ważne do” zostaje w danych.
  renderWithApp(<DocumentScreen documentId="prawo-jazdy" />, { persona: 'kacper', now });
  expect(screen.getByText('Ważne do')).toBeInTheDocument();
});

test('mLegitymacja: pola jak we wzorze z aplikacji, flaga, numer albumu pod kartą, ulgi zamiast zastrzegania', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
  const face = container.querySelector<HTMLElement>('.n-card.face[data-kind="legitymacja"]')!;
  expect([...face.querySelectorAll('.n-face-data dt')].map((d) => d.textContent))
    .toEqual(['Imię (imiona)', 'Nazwisko', 'Data urodzenia', 'Numer PESEL', 'Data wydania', 'Nazwa uczelni']);
  expect(face.querySelector('.n-flag')).not.toBeNull();
  expect(face.querySelector('.n-face-rp')).toBeNull();
  expect([...screen.getByRole('group', { name: 'Dane dokumentu' }).querySelectorAll('small')].map((s) => s.textContent)).toEqual(['Numer albumu']);
  expect([...container.querySelectorAll('.n-short > *')].map((e) => e.textContent)).toEqual(['Kod QR', 'Ulgi studenckie', 'Przedłuż', 'Zgubiona?']);
  await user.click(screen.getByRole('button', { name: 'Ulgi studenckie' }));
  const sheet = within(await screen.findByRole('dialog', { name: 'Ulgi studenckie' }));
  expect(sheet.getByText('Przejazdy koleją')).toBeInTheDocument();
  expect(sheet.getByText('Bilety 50% taniej, bez limitu wieku')).toBeInTheDocument();
});

test('historia pojazdu: z ekranu auta, podsumowanie i oś czasu od najnowszego, szkoda istotna wyróżniona', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /^Moje pojazdy,/ }));
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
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

test('koniec karuzeli: wachlarz twoich kart w obecnej kolejności otwiera kolejność, a pod nim „Dodaj dokument” z plusem', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  const end = container.querySelector<HTMLElement>('.n-stack > .n-tail')!;
  expect(end.parentElement!.lastElementChild).toBe(end);
  // Kropka na każdą kartę i jedna na koniec; dotknięcie końca przywołuje go jak kartę.
  expect(container.querySelectorAll('.n-dots i')).toHaveLength(5);
  await user.click(end);
  expect(container.querySelector('.n-card.front')).toBeNull();
  expect(container.querySelector('.n-dots i:last-child')).toHaveClass('on');
  const [reorder, addDoc] = within(end).getAllByRole('button') as [HTMLElement, HTMLElement];
  expect(reorder).toHaveAccessibleName('Twoje karty: 4 Ułóż je w swojej kolejności');
  expect(addDoc).toHaveAccessibleName('Dodaj dokument');
  // Ikona bez tła, jak w wierszach list (.n-ic).
  expect(addDoc.querySelector('svg use')).toHaveAttribute('href', '#i-plus');
  const fan = () => [...end.querySelectorAll('.n-tail-fan i')].map((i) => i.getAttribute('data-kind'));
  expect(fan()).toEqual(['legitymacja', 'mdowod', 'prawo-jazdy', 'pojazd']);
  await user.click(addDoc);
  const add = within(screen.getByRole('dialog', { name: 'Dodaj dokument' }));
  expect(add.getByText('mLegitymacja').closest('.n-r')).toHaveTextContent('Już w Dokumentach');
  expect(add.getByText('Karta Dużej Rodziny').closest('.n-r')).toHaveTextContent('Brak w rejestrze na Twoje dane');
  await user.click(add.getByRole('button', { name: 'Zamknij' }));
  await user.click(reorder);
  await user.click(screen.getByRole('button', { name: 'W dół: mLegitymacja' }));
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  expect(fan()).toEqual(['mdowod', 'legitymacja', 'prawo-jazdy', 'pojazd']);
});

test('Dostosuj widok: karuzela domyślna, stos wysuwa kartę, lista i siatka otwierają dokument', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Więcej: mDowód' }));
  await user.click(screen.getByRole('button', { name: /Zmień kolejność/ }));
  const pick = (name: string) => within(screen.getByRole('radiogroup', { name: 'Układ' })).getByRole('radio', { name: new RegExp(name) });
  expect(pick('Karuzela')).toBeChecked();

  await user.click(pick('Stos'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(container.querySelector('.n-stack')).toBeNull();
  expect(container.querySelector('.n-wfront')).toHaveTextContent('mDowód');
  // Paski nad kartą rozkładają stos; dotknięcie karty kładzie ją na wierzch, składa stos i otwiera szczegóły, ✕ składa bez zmiany.
  await user.click(screen.getByRole('button', { name: 'Pokaż wszystkie karty: 4' }));
  await user.click(screen.getByRole('button', { name: /^mPrawo jazdy,/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'mPrawo jazdy' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Wróć|Wstecz/ }));
  expect(container.querySelector('.n-wfront')).toHaveTextContent('mPrawo jazdy');
  expect(container.querySelector('.n-wallet.open')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Pokaż wszystkie karty: 4' }));
  await user.click(screen.getByRole('button', { name: 'Złóż karty' }));
  expect(container.querySelector('.n-wfront')).toHaveTextContent('mPrawo jazdy');
  // Jak w Portfelu: pierwsze dotknięcie karty rozkłada stos, drugie otwiera dokument.
  await user.click(container.querySelector<HTMLElement>('.n-wfront')!);
  expect(container.querySelector('.n-wallet.open')).not.toBeNull();
  await user.click(container.querySelector<HTMLElement>('.n-wfront')!);
  expect(screen.getByRole('heading', { level: 1, name: 'mPrawo jazdy' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Wróć|Wstecz/ }));

  await user.click(screen.getByRole('button', { name: /Dostosuj widok/ }));
  await user.click(pick('Lista ze statusem'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Dostosuj widok/ })).toHaveTextContent('Układ: Lista ze statusem');
  // Najpierw to, co wymaga uwagi (OC Marty), potem ważne dokumenty.
  const attn = screen.getByRole('group', { name: 'Wymaga uwagi' });
  expect(within(attn).getByRole('button', { name: /Moje pojazdy/ })).toHaveTextContent(/OC do/);
  expect(within(screen.getByRole('group', { name: 'Ważne' })).getAllByRole('button')).toHaveLength(3);

  await user.click(screen.getByRole('button', { name: /Dostosuj widok/ }));
  await user.click(pick('Siatka 2×2'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  // Kafel siatki ma nazwę i stan w środku.
  await user.click(screen.getByRole('button', { name: /^mDowód Ważny do/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'mDowód' })).toBeInTheDocument();
});

test('wybór układu uruchamia zjazd arkusza przed jego zamknięciem', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Więcej: mDowód' }));
  await user.click(screen.getByRole('button', { name: /Zmień kolejność/ }));
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('no-preference'), media: q }));
  try {
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('radio', { name: /Stos/ }));
    expect(dialog.closest('.sheet-layer')).toHaveClass('closing');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  } finally {
    vi.unstubAllGlobals();
  }
});

test('stos: po zmianie kolejności na wierzchu staje pierwszy dokument, nie ostatnio wybrany', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  dispatchForTest({ type: 'setDocLayout', layout: 'stos' });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Pokaż wszystkie karty: 4' }));
  await user.click(screen.getByRole('button', { name: /^Karta Dużej Rodziny,/ }));
  await user.click(screen.getByRole('button', { name: /Wróć|Wstecz/ }));
  expect(container.querySelector('.n-wfront')).toHaveTextContent('Karta Dużej Rodziny');
  await user.click(screen.getByRole('button', { name: /Dostosuj widok/ }));
  await user.click(screen.getByRole('button', { name: 'W dół: mDowód' }));
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  expect(container.querySelector('.n-wfront')).toHaveTextContent('mPrawo jazdy');
});

test('stos: wybrana karta zostaje po powrocie ze szczegółów, a po zmianie zakładki na wierzchu znów jest pierwszy dokument', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  dispatchForTest({ type: 'setDocLayout', layout: 'stos' });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Pokaż wszystkie karty: 4' }));
  await user.click(screen.getByRole('button', { name: /^Karta Dużej Rodziny,/ }));
  await user.click(screen.getByRole('button', { name: /Wróć|Wstecz/ }));
  expect(container.querySelector('.n-wfront')).toHaveTextContent('Karta Dużej Rodziny');
  await user.click(screen.getByRole('button', { name: 'Dziś' }));
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  expect(container.querySelector('.n-wfront')).toHaveTextContent('mDowód');
});

test('poza karuzelą „Moje pojazdy” z kilkoma autami otwiera arkusz z kartą każdego auta', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  dispatchForTest({ type: 'setDocLayout', layout: 'lista' });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /^Moje pojazdy/ }));
  const sheet = screen.getByRole('dialog', { name: 'Moje pojazdy' });
  const cars = within(sheet).getAllByRole('button', { name: /OC do/ });
  expect(cars).toHaveLength(2);
  expect(cars[0]).toHaveTextContent(/Badanie do/);
  await user.click(cars[1]!);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
});

test('menu karty: pełna informacja, kod QR, kolejność i pytania do asystenta o ten dokument', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Więcej: mDowód' }));
  const menu = screen.getByRole('dialog', { name: 'mDowód' });
  expect(within(menu).getAllByRole('button').map((b) => b.querySelector('b')?.textContent).filter(Boolean))
    .toEqual(['Pełna informacja', 'Kod QR', 'Zmień kolejność dokumentów', 'Pytania i odpowiedzi']);
  await user.click(within(menu).getByRole('button', { name: /Kod QR/ }));
  await user.click(within(screen.getByRole('dialog', { name: 'Kod QR' })).getByRole('button', { name: 'Zamknij' }));
  // Kolejność: mDowód w dół, więc pierwsza karta to mPrawo jazdy; zapis zostaje po powrocie.
  await user.click(within(screen.getByRole('dialog', { name: 'mDowód' })).getByRole('button', { name: /Zmień kolejność/ }));
  await user.click(screen.getByRole('button', { name: 'W dół: mDowód' }));
  expect(screen.getByRole('button', { name: 'W górę: mPrawo jazdy' })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  expect([...container.querySelectorAll('.n-card')].slice(0, 2).map((c) => c.getAttribute('data-doc'))).toEqual(['prawo-jazdy', 'mdowod']);
  // Pytania i odpowiedzi otwierają asystenta z pytaniami o ten dokument.
  await user.click(screen.getByRole('button', { name: 'Więcej: mPrawo jazdy' }));
  await user.click(screen.getByRole('button', { name: /Pytania i odpowiedzi/ }));
  expect(screen.getByText('Pytasz o: mPrawo jazdy')).toBeInTheDocument();
});

test('zakładka Kod QR: najpierw skaner, a „Pokaż kod QR” pokazuje kod z licznikiem i wraca do skanera', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Kod QR' }));
  expect(screen.getByText('Nie widzę aparatu w tym urządzeniu.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Pokaż kod QR' }));
  expect(screen.getByRole('timer')).toHaveTextContent('3:00');
  await user.click(screen.getByRole('button', { name: 'Zeskanuj kod' }));
  expect(screen.queryByRole('timer')).toBeNull();
});

test('status wymagający uwagi ma w kółku wykrzyknik, a nie drugą ikonę z własnym kółkiem', () => {
  const { container } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'ewa', now });
  expect(container.querySelector('.n-status.alert .n-okc use')?.getAttribute('href')).toBe('#i-bang');
});

test('wszystkie auta są na jednej karcie „Moje pojazdy”; wiersz otwiera swój pojazd, a menu ma pełną informację dla każdego', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  expect(container.querySelectorAll('.n-card[data-kind="pojazd"]')).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: /^Moje pojazdy,/ }));
  const card = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(within(card).getAllByRole('listitem')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Więcej: Moje pojazdy' }));
  expect(within(screen.getByRole('dialog', { name: 'Moje pojazdy' })).getAllByRole('button', { name: /Pełna informacja/ })).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  await user.click(within(card).getByRole('button', { name: /VW Transporter/ }));
  expect(screen.getByText('OC ważne do')).toBeInTheDocument();
});

test('mPrawo jazdy i Karta Dużej Rodziny mają na karcie numer i dane, nie samą nazwę', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  expect(container.querySelector('.n-card.front')).toHaveTextContent(/Numer prawa jazdy.*Data wydania.*Numer blankietu/);
});

test('karta mPrawa jazdy ma kategorie (posiadane wyróżnione), od kiedy i punkty karne', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  const card = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(within(card).getByText(/^Kategorie/)).toHaveTextContent('Kategorie: B, C');
  expect([...card.querySelectorAll('.n-cats .on')].map((e) => e.textContent)).toEqual(['B', 'C']);
  expect(card).toHaveTextContent('B od 03.06.2002');
  expect(card).toHaveTextContent('Punkty karne 0 z 24');
});

test('karta mDowodu mówi, że osoba jest pełnoletnia, ile ma lat i jakie ma obywatelstwo', async () => {
  const marta = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  expect(marta.container.querySelector('.n-card.front .n-tile')).toHaveTextContent('18+Pełnoletnia35 lat · obywatelstwo polskie');
  marta.unmount();
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: /mDowód/ }));
  expect(container.querySelector('.n-card.front .n-tile')).toHaveTextContent('Pełnoletni43 lata');
});

test('karta mLegitymacji pokazuje główną ulgę studencką (tę samą co w arkuszu „Ulgi studenckie”)', () => {
  const { container } = renderWithApp(<DocumentsScreen />, { persona: 'kacper', now });
  const use = container.querySelector<HTMLElement>('.n-card.front .n-use')!;
  expect(use).toHaveTextContent('Ulgi studenckie');
  expect(use.querySelector('.n-tile')).toHaveTextContent('−51%Przejazdy kolejądo ukończenia 26 lat');
});

test('karta KDR pokazuje, kto jest na karcie, i główne zniżki', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Karta Dużej Rodziny/ }));
  const card = container.querySelector<HTMLElement>('.n-card.front')!;
  expect(card).toHaveTextContent('Rodzina na karcie');
  expect(card).toHaveTextContent('Ty i 4 osoby');
  expect(card.querySelectorAll('.n-fam img')).toHaveLength(4);
  expect(card).toHaveTextContent('Koleją 37% taniej');
  expect(card).toHaveTextContent('Parki narodowe za darmo');
});

test('godło w lewym górnym rogu wraca na „Dziś”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: 'Strona główna' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Dziś' })).toBeInTheDocument();
});

const openDoc = (documentId: string) => dispatchForTest({ type: 'push', screen: { name: 'document', documentId } });

test('kółka „Zgubiony?” i „Nowy dowód” otwierają arkusz z krokami dla tego dokumentu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  openDoc('mdowod');
  await user.click(await screen.findByRole('button', { name: 'Zgubiony?' }));
  const lost = within(await screen.findByRole('dialog', { name: 'Zgubiony dowód' }));
  expect(lost.getByText('Gdy na pewno przepadł. PESEL zastrzeże się sam')).toBeInTheDocument();
  await user.click(lost.getByRole('button', { name: 'Zamknij' }));
  await user.click(screen.getByRole('button', { name: 'Nowy dowód' }));
  const renew = within(await screen.findByRole('dialog', { name: 'Nowy dowód' }));
  expect(renew.getByText('Wniosek złożysz w mObywatelu')).toBeInTheDocument();
  // Pomoc asystenta zaczyna rozmowę od pytania o to samo, a odpowiedź ma te same kroki.
  await user.click(renew.getByRole('button', { name: 'Zapytaj asystenta' }));
  expect(await screen.findByText('Jak wyrobić nowy dowód?')).toBeInTheDocument();
  expect(await screen.findByText(/Wniosek złożysz w mObywatelu\./, {}, { timeout: 3000 })).toBeInTheDocument();
});

test('„Zastrzeż PESEL” to przełącznik, który pamięta stan po ponownym otwarciu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openDoc('mdowod');
  await user.click(await screen.findByRole('button', { name: 'Zastrzeż PESEL' }));
  await user.click(await screen.findByRole('switch', { name: 'PESEL zastrzeżony' }));
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  await user.click(await screen.findByRole('button', { name: 'Zastrzeż PESEL' }));
  expect(await screen.findByRole('switch', { name: 'PESEL zastrzeżony' })).toHaveAttribute('aria-checked', 'true');
});

test('KDR ma te same cztery kółka: pokaż, zniżki, przedłuż, zgubiona', () => {
  const { container } = renderWithApp(<DocumentScreen documentId="kdr" />, { persona: 'jan', now });
  expect([...container.querySelectorAll('.n-short > *')].map((e) => e.textContent)).toEqual(['Kod QR', 'Znajdź zniżki', 'Przedłuż', 'Zgubiona?']);
});
