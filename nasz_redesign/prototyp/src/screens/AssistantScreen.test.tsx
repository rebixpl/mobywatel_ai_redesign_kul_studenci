import { fireEvent, screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp, storageWithChat } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('podpowiedź daje odpowiedź ze źródłem i akcją prowadzącą do sprawy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.getByText('Przygotowane odpowiedzi')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Co to za pismo z Urzędu Skarbowego?' }));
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
  await user.click(screen.getByRole('button', { name: /Mandat 200 zł do zapłaty/ }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o tę sprawę' }));
  expect(screen.getByText('Pytasz o: Mandat 200 zł do zapłaty')).toBeInTheDocument();
  const field = screen.getByRole('textbox', { name: 'Twoje pytanie' });
  expect(screen.getByRole('button', { name: 'Wyślij' })).toBeDisabled();
  await user.type(field, 'o co chodzi?{Enter}');
  const log = screen.getByRole('log');
  expect(within(log).getByText('o co chodzi?')).toBeInTheDocument();
  expect(await within(log).findByText(/przekroczenie prędkości o 18 km\/h/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wyczyść rozmowę' }));
  expect(within(screen.getByRole('log')).queryByText('o co chodzi?')).not.toBeInTheDocument();
  expect(screen.getByText(/Odpowiedzi sztucznej inteligencji mogą zawierać błędy/)).toBeInTheDocument();
});

test('„Zapytaj asystenta” z Usług wysyła wpisany tekst', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.type(screen.getByRole('searchbox'), 'zgubiłam portfel');
  await user.click(screen.getByRole('button', { name: 'Zapytaj asystenta' }));
  const log = screen.getByRole('log');
  expect(within(log).getByText('zgubiłam portfel')).toBeInTheDocument();
  expect(await within(log).findByText(/zastrzec dokument i PESEL/)).toBeInTheDocument();
});

test('podpowiedź nie otwiera klawiatury, a „Piszę…” to dymek asystenta', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Kiedy kończy się OC?' }));
  expect(screen.getByRole('textbox', { name: 'Twoje pytanie' })).not.toHaveFocus();
  expect(within(screen.getByRole('log')).getByText('Piszę…').closest('.chat-msg.bot')).not.toBeNull();
});

test('źródła są listą „Na podstawie”, a pod odpowiedzią są dwa dopytania', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Co to za pismo z Urzędu Skarbowego?' }));
  const log = screen.getByRole('log');
  const sources = await within(log).findByRole('list', { name: 'Na podstawie' });
  expect(within(sources).getAllByRole('listitem').length).toBeGreaterThan(0);
  const more = screen.getByRole('group', { name: 'Możesz też zapytać' });
  const asks = within(more).getAllByRole('button').map((b) => b.textContent);
  expect(asks).toHaveLength(2);
  expect(asks).not.toContain('Co to za pismo z Urzędu Skarbowego?');
  await user.click(within(more).getAllByRole('button')[0]!);
  expect(within(log).getByText(asks[0]!)).toBeInTheDocument();
});

test('wyczyszczoną rozmowę można przywrócić', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Kiedy kończy się OC?' }));
  await within(screen.getByRole('log')).findByRole('list', { name: 'Na podstawie' });
  await user.click(screen.getByRole('button', { name: 'Wyczyść rozmowę' }));
  expect(within(screen.getByRole('log')).queryByText('Kiedy kończy się OC?')).not.toBeInTheDocument();
  expect(screen.getByText('Rozmowa wyczyszczona.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Cofnij' }));
  expect(within(screen.getByRole('log')).getByText('Kiedy kończy się OC?')).toBeInTheDocument();
  expect(screen.queryByText('Rozmowa wyczyszczona.')).not.toBeInTheDocument();
});

test('przy sprawie podpowiedzi dotyczą tej sprawy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Mandat 200 zł do zapłaty/ }));
  await user.click(screen.getByRole('button', { name: 'Zapytaj o tę sprawę' }));
  const sugg = screen.getByRole('group', { name: 'Przykładowe pytania' });
  expect(within(sugg).getAllByRole('button').map((b) => b.textContent))
    .toEqual(['O co chodzi w tej sprawie?', 'Co mam zrobić?', 'Co będzie, jeśli tego nie zrobię?']);
  await user.click(within(sugg).getByRole('button', { name: 'Co mam zrobić?' }));
  expect(await within(screen.getByRole('log')).findByText(/Przeprowadzę Cię przez to/)).toBeInTheDocument();
});

test('asystent otwiera się nad ekranem, który pod nim zostaje', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.getByRole('log').closest('.assistant-layer')).not.toBeNull();
  expect(document.querySelector('main.app-body')).toHaveAttribute('inert');
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  expect(screen.queryByRole('log')).not.toBeInTheDocument();
  expect(document.querySelector('main.app-body')).not.toHaveAttribute('inert');
  expect(screen.getByRole('heading', { level: 1, name: 'Dzień dobry, Marto' })).toBeInTheDocument();
});

test('ostrzeżenie o błędach AI jest raz, na początku rozmowy, a nie przy polu pisania', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  const note = screen.getByText(/Odpowiedzi sztucznej inteligencji mogą zawierać błędy/);
  expect(note.closest('form')).toBeNull();
  expect(note.compareDocumentPosition(screen.getByRole('log')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('odpowiedź pisze się na żywo (czytnik dostaje całość od razu), a przyciski i dopytania wchodzą po niej', async () => {
  const mm = vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ matches: q.includes('no-preference'), media: q, onchange: null,
    addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }) as MediaQueryList);
  try {
    const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
    await user.click(screen.getByRole('button', { name: 'Asystent' }));
    await user.click(screen.getByRole('button', { name: 'Co to za pismo z Urzędu Skarbowego?' }));
    const log = screen.getByRole('log');
    // Pełny tekst jest od razu dla czytnika; widoczny dymek dopiero się zapełnia.
    const full = await within(log).findByText(/faktury za docieplenie domu/);
    const visible = log.querySelector<HTMLElement>('.chat-msg.bot .chat-text[aria-hidden="true"]')!;
    expect(visible.textContent!.length).toBeLessThan(full.textContent!.length);
    expect(within(log).queryByRole('button', { name: 'Otwórz sprawę' })).toBeNull();
    // Po chwili dymek ma całą odpowiedź, a pod nią przycisk.
    expect(await within(log).findByRole('button', { name: 'Otwórz sprawę' }, { timeout: 4000 })).toBeInTheDocument();
    expect(visible.textContent).toBe(full.textContent);
  } finally {
    mm.mockRestore();
  }
});
