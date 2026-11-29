import { act, fireEvent, screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { dispatchForTest, pickTip, pickTipNow, renderWithApp, setLangForTest, storageWithChat } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);
const AI_NOTE = 'Rozmawiasz ze sztuczną inteligencją. Może się pomylić, a płatność lub wysyłkę zatwierdzisz osobno.';

test('podpowiedź daje odpowiedź ze źródłem i akcją prowadzącą do sprawy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  // Bez „Tryb: Przygotowane odpowiedzi” i dopisku o prototypie; o AI jedno zdanie na starcie.
  expect(screen.queryByText(/Przygotowane odpowiedzi|prototypie/)).toBeNull();
  expect(screen.getByText(AI_NOTE)).toBeInTheDocument();
  await pickTip(user, 'Co to za pismo z Urzędu Skarbowego?');
  const log = screen.getByRole('log');
  expect(await within(log).findByText(/faktury za docieplenie domu/)).toBeInTheDocument();
  await user.click(within(log).getByRole('button', { name: 'Otwórz sprawę' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Urząd prosi o 3 faktury do ulgi w PIT-37' })).toBeInTheDocument();
});

test('rozmowa jednej osoby nie przechodzi do drugiej', async () => {
  const st = storageWithChat('marta', 'Co to za pismo?');
  renderWithApp(<Shell />, { persona: 'jan', now, storage: st });
  fireEvent.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.queryByText('Co to za pismo?')).not.toBeInTheDocument();
});

test('pytanie wpisane ręcznie, kontekst sprawy i czyszczenie rozmowy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Mandat 200 zł/ }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o tę sprawę…' }));
  expect(screen.getByText('Pytasz o: Mandat 200 zł')).toBeInTheDocument();
  const field = screen.getByRole('textbox', { name: 'Twoje pytanie' });
  expect(screen.getByRole('button', { name: 'Wyślij' })).toBeDisabled();
  await user.type(field, 'o co chodzi?{Enter}');
  const log = screen.getByRole('log');
  expect(within(log).getByText('o co chodzi?')).toBeInTheDocument();
  expect(await within(log).findByText(/przekroczenie prędkości o 18 km\/h/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Nowa rozmowa' }));
  expect(within(screen.getByRole('log')).queryByText('o co chodzi?')).not.toBeInTheDocument();
  expect(screen.queryByText('Pytasz o: Mandat 200 zł')).not.toBeInTheDocument();
  expect(screen.getByText(AI_NOTE)).toBeInTheDocument();
});

test('„Zapytaj asystenta” z Usług wysyła wpisany tekst', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.type(screen.getByRole('searchbox'), 'zgubiłam portfel');
  await user.click(screen.getByRole('button', { name: 'Zapytaj asystenta' }));
  const log = screen.getByRole('log');
  expect(within(log).getByText('zgubiłam portfel')).toBeInTheDocument();
  expect(await within(log).findByText(/zastrzeż dokument i PESEL/)).toBeInTheDocument();
});

test('podpowiedź nie otwiera klawiatury, a asystent pokazuje „Myślę…”', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await pickTip(user, 'Kiedy kończy się OC?');
  expect(screen.getByRole('textbox', { name: 'Twoje pytanie' })).not.toHaveFocus();
  expect(within(screen.getByRole('log')).getByText('Myślę…')).toBeVisible();
});

test('sprawdzenie terminu OC trwa krócej niż pytanie o skutki w sprawie', async () => {
  vi.useFakeTimers();
  try {
    renderWithApp(<Shell />, { persona: 'marta', now });
    fireEvent.click(screen.getByRole('button', { name: 'Asystent' }));
    pickTipNow('Kiedy kończy się OC?');
    const log = within(screen.getByRole('log'));

    await act(async () => { await vi.advanceTimersByTimeAsync(550); });
    expect(log.getByText(/^OC pojazdu Toyota Corolla/)).toBeInTheDocument();

    const field = screen.getByRole('textbox', { name: 'Twoje pytanie' });
    fireEvent.change(field, { target: { value: 'Co będzie, jeśli nie odpowiem w terminie?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Wyślij' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(550); });
    expect(log.getByText('Myślę…')).toBeVisible();
    expect(log.queryByText(/^Termin mija/)).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(450); });
    expect(log.getByText(/^Termin mija/)).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

test('źródła są listą „Na podstawie”, a pod odpowiedzią jest jedno dopytanie, reszta pod ✦', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await pickTip(user, 'Co to za pismo z Urzędu Skarbowego?');
  const log = screen.getByRole('log');
  const sources = await within(log).findByRole('list', { name: 'Na podstawie' });
  expect(within(sources).getAllByRole('listitem').length).toBeGreaterThan(0);
  const more = screen.getByRole('group', { name: 'Możesz też zapytać' });
  const asks = within(more).getAllByRole('button').map((b) => b.textContent);
  expect(asks).toHaveLength(1);
  expect(asks).not.toContain('Co to za pismo z Urzędu Skarbowego?');
  await user.click(screen.getByRole('button', { name: 'Podpowiedzi' }));
  const tips = within(screen.getByRole('dialog', { name: 'Podpowiedzi' })).getAllByRole('button').map((b) => b.textContent);
  expect(tips).toContain(asks[0]);
  expect(tips).not.toContain('Co to za pismo z Urzędu Skarbowego?');
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Zamknij' }));
  await user.click(within(more).getAllByRole('button')[0]!);
  expect(within(log).getByText(asks[0]!)).toBeInTheDocument();
});

test('przycisk „Nowa” odkłada rozmowę do historii (z „Cofnij”), a z historii można do niej wrócić', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await pickTip(user, 'Kiedy kończy się OC?');
  await within(screen.getByRole('log')).findByRole('list', { name: 'Na podstawie' });
  const newChat = screen.getByRole('button', { name: 'Nowa rozmowa' });
  expect(newChat.querySelector('svg.ic')).not.toBeNull();
  await user.click(newChat);
  expect(within(screen.getByRole('log')).queryByText('Kiedy kończy się OC?')).not.toBeInTheDocument();
  expect(screen.getByText('Poprzednia rozmowa jest w historii.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Cofnij' }));
  expect(within(screen.getByRole('log')).getByText('Kiedy kończy się OC?')).toBeInTheDocument();
  expect(screen.queryByText('Poprzednia rozmowa jest w historii.')).not.toBeInTheDocument();
  // Druga „Nowa” i powrót z historii: wpis ma tytuł pierwszego pytania.
  await user.click(screen.getByRole('button', { name: 'Nowa rozmowa' }));
  await user.click(screen.getByRole('button', { name: 'Historia rozmów' }));
  await user.click(within(screen.getByRole('dialog', { name: 'Historia rozmów' })).getByRole('button', { name: /^Kiedy kończy się OC\?/ }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(within(screen.getByRole('log')).getByText('Kiedy kończy się OC?')).toBeInTheDocument();
});

test('przy sprawie podpowiedzi dotyczą tej sprawy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Mandat 200 zł/ }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o tę sprawę…' }));
  const sugg = screen.getByRole('group', { name: 'Przykładowe pytania' });
  expect(within(sugg).getAllByRole('button').map((b) => b.textContent)).toEqual(['Załatw to za mnie']);
  await user.click(screen.getByRole('button', { name: 'Podpowiedzi' }));
  expect(within(screen.getByRole('dialog')).getAllByRole('button').filter((b) => !b.getAttribute('aria-label')).map((b) => b.textContent))
    .toEqual(['Załatw to za mnie', 'O co chodzi w tej sprawie?', 'Co mam zrobić?', 'Co będzie, jeśli tego nie zrobię?']);
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Co mam zrobić?' }));
  expect(await within(screen.getByRole('log')).findByText(/Przeprowadzę Cię przez to/)).toBeInTheDocument();
});

test('asystent otwiera się nad ekranem, który pod nim zostaje', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Asystent AI' })).toBeInTheDocument();
  expect(screen.getByText('Asystent AI', { selector: '.n-nav-title' })).toBeVisible();
  expect(screen.getByRole('log').closest('.assistant-layer')).not.toBeNull();
  expect(document.querySelector('main.app-body')).toHaveAttribute('inert');
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  expect(screen.queryByRole('log')).not.toBeInTheDocument();
  expect(document.querySelector('main.app-body')).not.toHaveAttribute('inert');
  expect(screen.getByRole('heading', { level: 1, name: 'Dziś' })).toBeInTheDocument();
});

test('start: buźka, „W czym pomóc?” i jedno zdanie o AI; bez „Nowa”, podpowiedzi przy polu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  const hello = screen.getByRole('heading', { level: 2, name: 'W czym pomóc?' }).closest('.chat-hello')!;
  expect(hello.querySelector('svg.ai-face')).not.toBeNull();
  const note = within(hello as HTMLElement).getByText(AI_NOTE);
  expect(note.closest('form')).toBeNull();
  expect(note.compareDocumentPosition(screen.getByRole('log')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.queryByText(/nie człowiekiem/)).toBeNull();
  expect(screen.queryByRole('button', { name: 'Nowa rozmowa' })).toBeNull();
  expect(screen.getByRole('group', { name: 'Przykładowe pytania' }).closest('form')).not.toBeNull();
});

test('w rozmowie: odpowiedź jest kartą „Asystent AI” z buźką, dopytania stoją przy polu, start znika', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await pickTip(user, 'Kiedy kończy się OC?');
  const log = screen.getByRole('log');
  await within(log).findByRole('list', { name: 'Na podstawie' });
  const who = log.querySelector('.chat-msg.bot .chat-who')!;
  expect(who).toHaveTextContent('Asystent AI');
  expect(who).toHaveAttribute('aria-hidden', 'true');
  expect(who.querySelector('svg.ai-face')).not.toBeNull();
  expect(screen.getByRole('group', { name: 'Możesz też zapytać' }).closest('form')).not.toBeNull();
  expect(screen.queryByRole('heading', { name: 'W czym pomóc?' })).toBeNull();
  expect(screen.getByText('Odpowiedzi sztucznej inteligencji mogą zawierać błędy.')).toBeInTheDocument();
});

test('podpowiedź, którą asystent załatwia sam, ma znak AI i zaczyna sprawę', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  const agent = screen.getByRole('button', { name: 'Przygotuj płatność mandatu' });
  expect(agent).toHaveClass('ai-edge');
  // Reszta podpowiedzi (bez znaku AI) jest pod ✦.
  expect(screen.queryByRole('button', { name: 'Ile mam punktów karnych?' })).toBeNull();
  await user.click(agent);
  expect(await within(screen.getByRole('log')).findByText(/Przygotuję to za Ciebie/)).toBeInTheDocument();
});

test('dymek rośnie z tekstem, a źródła, akcje i dopytania pojawiają się po odpowiedzi', async () => {
  vi.useFakeTimers();
  const mm = vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ matches: q.includes('no-preference'), media: q, onchange: null,
    addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }) as MediaQueryList);
  try {
    renderWithApp(<Shell />, { persona: 'marta', now });
    fireEvent.click(screen.getByRole('button', { name: 'Asystent' }));
    pickTipNow('Co to za pismo z Urzędu Skarbowego?');
    const log = screen.getByRole('log');
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(within(log).getByText('Myślę…')).toBeVisible();
    expect(log.querySelector('.chat-stream-part')).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(340); });
    expect(within(log).queryByText('Myślę…')).toBeNull();
    const full = within(log).getByText(/faktury za docieplenie domu/, { selector: '.sr-only' });
    const visible = log.querySelector<HTMLElement>('.chat-stream-part')!;
    expect(visible.textContent).toBe('Urz');
    expect(visible.querySelector('.chat-stream-cursor')).toHaveTextContent('z');
    expect(visible.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(visible.querySelector('p')?.textContent).toBe('Urz');
    expect(within(log).queryByRole('list', { name: 'Na podstawie' })).not.toBeInTheDocument();
    expect(within(log).queryByRole('button', { name: 'Otwórz sprawę' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Możesz też zapytać' })).not.toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(850); });
    expect(visible).toHaveClass('live');
    await act(async () => { await vi.advanceTimersByTimeAsync(350); });
    expect(visible.textContent).toBe(full.textContent);
    expect(visible.querySelector('.chat-stream-cursor')).toBeNull();
    const sourceRow = log.querySelector<HTMLElement>('.src-note li')!;
    const actions = log.querySelector<HTMLElement>('.chat-acts')!;
    expect(sourceRow).toHaveClass('panel-field-in');
    expect(parseInt(actions.style.getPropertyValue('--panel-delay'))).toBeGreaterThan(parseInt(sourceRow.style.getPropertyValue('--panel-delay')));
    expect(within(log).getByRole('list', { name: 'Na podstawie' })).toBeInTheDocument();
    expect(within(log).getByRole('button', { name: 'Otwórz sprawę' })).toBeEnabled();
    expect(screen.getByRole('group', { name: 'Możesz też zapytać' })).toBeInTheDocument();
  } finally {
    mm.mockRestore();
    vi.useRealTimers();
  }
});

test('nowe pytanie staje na górze widoku (odpowiedź czyta się od początku), a czytanie starszych nie jest przerywane', async () => {
  vi.useFakeTimers();
  try {
    renderWithApp(<Shell />, { persona: 'marta', now });
    fireEvent.click(screen.getByRole('button', { name: 'Asystent' }));
    const log = screen.getByRole('log');
    const scroll = log.closest<HTMLElement>('.assistant-scroll, .assistant-layer')!;
    Object.defineProperties(scroll, { scrollHeight: { value: 1200 }, clientHeight: { value: 400 } });
    // Ostatnie pytanie leży 500 px w głąb rozmowy; dno jest na 800. Liczy się miejsce w układzie (offsetTop),
    // nie na ekranie: dymek, który właśnie wjeżdża, jest chwilowo przesunięty animacją.
    const rect = vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return this.matches('.chat-msg.me') ? 500 : 0;
    });
    pickTipNow('Co to za pismo z Urzędu Skarbowego?');
    await act(async () => { await vi.advanceTimersByTimeAsync(20); });
    expect(scroll.scrollTop).toBe(484);

    scroll.scrollTop = 100;
    fireEvent.scroll(scroll);
    await act(async () => { await vi.advanceTimersByTimeAsync(850); });
    await act(async () => { await vi.advanceTimersByTimeAsync(20); });
    expect(within(log).getByRole('button', { name: 'Otwórz sprawę' })).toBeInTheDocument();
    expect(scroll.scrollTop).toBe(100);

    const followUp = screen.getByRole('group', { name: 'Możesz też zapytać' });
    fireEvent.click(within(followUp).getAllByRole('button')[0]!);
    await act(async () => { await vi.advanceTimersByTimeAsync(20); });
    expect(scroll.scrollTop).toBe(484);
    rect.mockRestore();
  } finally {
    vi.useRealTimers();
  }
});

test('po angielsku chip „Pytasz o” pokazuje przetłumaczoną nazwę dokumentu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  act(() => setLangForTest('en'));
  await user.click(screen.getByRole('button', { name: 'Documents' }));
  await user.click(screen.getByRole('button', { name: /^Large Family Card/ }));
  await user.click(screen.getByRole('button', { name: /^More: / }));
  await user.click(screen.getByRole('button', { name: /Full information/ }));
  await user.click(screen.getByRole('button', { name: 'Ask about the Large Family Card…' }));
  expect(screen.getByText('You are asking about: Large Family Card')).toBeInTheDocument();
});

test('punkty karne w odpowiedzi: duża liczba i pasek z kratką na każdy punkt limitu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await pickTip(user, 'Ile mam punktów karnych?');
  const log = screen.getByRole('log');
  await within(log).findByRole('list', { name: 'Na podstawie' });
  const stat = log.querySelector('.chat-msg.bot .chat-stat')!;
  // Liczby są też w tekście odpowiedzi, więc czytnik nie słyszy ich drugi raz.
  expect(stat).toHaveAttribute('aria-hidden', 'true');
  expect(stat.querySelector('b')).toHaveTextContent(/^3$/);
  expect(stat).toHaveTextContent('z 20 punktów');
  expect(stat.querySelectorAll('.chat-seg i')).toHaveLength(20);
  expect(stat.querySelectorAll('.chat-seg i.on')).toHaveLength(3);
});

test('lista pojazdów w odpowiedzi jest czytelna dla czytnika (nazwa, dni, ubezpieczyciel, data)', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await pickTip(user, 'Kiedy kończy się OC Transportera?');
  const list = await within(screen.getByRole('log')).findByRole('list', { name: 'Ubezpieczenie OC' });
  const rows = within(list).getAllByRole('listitem');
  expect(rows).toHaveLength(2);
  expect(rows[1]).toHaveTextContent(/VW Transporter 2\.0 TDI.*zostało 16 dni.*KR 2M884.*Allianz.*ważne do/);
});

test('karta z liczbą: czytnik słyszy ją, gdy tekst jej nie powtarza, a pomija, gdy tekst mówi to samo', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await pickTip(user, 'Do kiedy ważna jest legitymacja?');
  const log = screen.getByRole('log');
  // Ważność: zdanie pod kartą podaje tę samą datę.
  await vi.waitFor(() => expect(log.querySelector('.chat-stat')).toHaveAttribute('aria-hidden', 'true'), { timeout: 3000 });
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), 'O co chodzi z tym mandatem?{Enter}');
  // Termin sprawy: tylko na karcie.
  await vi.waitFor(() => expect(log.querySelectorAll('.chat-stat')).toHaveLength(2), { timeout: 3000 });
  const deadline = log.querySelectorAll('.chat-stat')[1]!;
  expect(deadline).not.toHaveAttribute('aria-hidden');
  expect(deadline).toHaveTextContent(/Termin.*zostało 5 dni/);
});

test('każda podpowiedź ma ikonę swojego tematu, a „Odpowiedz za mnie” znak AI', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Podpowiedzi' }));
  const rows = within(screen.getByRole('dialog', { name: 'Podpowiedzi' })).getAllByRole('button').filter((b) => b.textContent !== 'Zamknij');
  const icon = (b: HTMLElement) => b.querySelector('use')?.getAttribute('href');
  expect(icon(rows.find((b) => b.textContent === 'Odpowiedz urzędowi za mnie')!)).toBe('#i-spark');
  expect(icon(rows.find((b) => b.textContent === 'Kiedy kończy się OC?')!)).toBe('#i-insurance');
  expect(new Set(rows.map(icon)).size).toBe(rows.length);
});

test('pytanie z przycisku poza czatem zaczyna nową rozmowę; o starej tylko informacja, że jest w historii', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithChat('jan', 'Co to za pismo?') });
  dispatchForTest({ type: 'push', screen: { name: 'assistant', context: { documentId: 'mdowod' }, ask: 'Co zrobić, gdy zgubię dowód?' } });
  const log = within(await screen.findByRole('log'));
  expect(log.getByText('Co zrobić, gdy zgubię dowód?')).toBeInTheDocument();
  expect(log.queryByText('Co to za pismo?')).not.toBeInTheDocument();
  expect(screen.getByText('Poprzednia rozmowa jest w historii.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Cofnij' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Historia rozmów' }));
  expect(screen.getByRole('button', { name: /Co to za pismo\?/ })).toBeInTheDocument();
});

test('informację o historii zamyka kliknięcie (albo ✕), ze zjazdem zamiast znikania', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithChat('jan', 'Co to za pismo?') });
  dispatchForTest({ type: 'push', screen: { name: 'assistant', ask: 'Co zrobić, gdy zgubię dowód?' } });
  const note = await screen.findByText('Poprzednia rozmowa jest w historii.');
  await user.click(note);
  expect(note.parentElement).toHaveClass('out');
  await act(() => new Promise((r) => setTimeout(r, 250)));
  expect(screen.queryByText('Poprzednia rozmowa jest w historii.')).toBeNull();
});

test('pasek ważności w karcie zapełnia się w miarę zbliżania terminu: 21 dni do badania to prawie pełny', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), 'Kiedy mam badanie techniczne?');
  await user.click(screen.getByRole('button', { name: 'Wyślij' }));
  const log = screen.getByRole('log');
  await within(log).findByText(/^Badanie techniczne pojazdu/, undefined, { timeout: 3000 });
  expect(parseFloat(log.querySelector<HTMLElement>('.chat-bar i')!.style.width)).toBeGreaterThan(90);
});

test('polecenie po ukraińsku zmienia język całego interfejsu', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), 'зміни мені пріложуху по українські{Enter}');
  expect(await screen.findByText('Мову застосунку змінено на українську.')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Ваше запитання' })).toBeVisible();
});

test('Marta dopytuje o fakturę i otwiera pismo, którego dotyczyła odpowiedź', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  const field = screen.getByRole('textbox', { name: 'Twoje pytanie' });
  await user.type(field, 'czego chce urząd?{Enter}');
  expect(await within(screen.getByRole('log')).findByText(/faktury za docieplenie/)).toBeVisible();
  await user.type(field, 'której faktury brakuje?{Enter}');
  expect(await screen.findByText(/W plikach są wszystkie faktury.*Docieplenie dachu/)).toBeVisible();
  await user.type(field, 'pokaż mi to pismo{Enter}');
  expect(await screen.findByRole('heading', { name: 'Wezwanie do przedłożenia dokumentów' })).toBeVisible();
});

test('bez wskazania pisma można wybrać tytuł ze skrzynki Marty', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), 'pokaż mi to pismo{Enter}');
  await user.click(await screen.findByRole('button', { name: 'Decyzja podatkowa 2026' }));
  expect(await screen.findByRole('heading', { name: 'Decyzja podatkowa 2026' })).toBeVisible();
});

test('polecenie włącza kontrast i otwiera mDowód', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), 'włącz wysoki kontrast i pokaż mój dowód{Enter}');
  expect(await screen.findByRole('heading', { name: 'mDowód' })).toBeVisible();
  expect(container.querySelector('[data-contrast="on"]')).toBeInTheDocument();
});

test('„ty mi zmień” po rozmowie o języku zmienia ukraiński interfejs na polski', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  act(() => setLangForTest('uk'));
  const field = screen.getByRole('textbox', { name: 'Ваше запитання' });
  await user.type(field, 'po polsku teraz gadaj jestesmy w polsce{Enter}');
  await screen.findByRole('button', { name: 'Скопіювати відповідь' });
  await user.type(field, 'a apka dalej po ukrainsku{Enter}');
  expect(await screen.findByText('Przełączyć też aplikację na polski?')).toBeVisible();
  await user.type(field, 'ty mi zmien{Enter}');
  expect(await screen.findByRole('textbox', { name: 'Twoje pytanie' })).toBeVisible();
  expect(screen.getByText('Język aplikacji ustawiony na polski.')).toBeVisible();
});
