import { act, screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

/** Rozpoznawanie mowy przeglądarki na niby: test sam „mówi” przez `say` i kończy przez `end`. */
class FakeRec {
  static last: FakeRec | undefined;
  lang = ''; continuous = false; interimResults = false;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  constructor() { FakeRec.last = this; }
  start() {}
  stop() { this.onend?.(); }
  abort() {}
  say(text: string, isFinal = true) { this.onresult?.({ results: [{ isFinal, 0: { transcript: text } }] }); }
  end() { this.onend?.(); }
}
const w = window as unknown as { webkitSpeechRecognition?: unknown };
beforeEach(() => { w.webkitSpeechRecognition = FakeRec; FakeRec.last = undefined; });
afterEach(() => { delete w.webkitSpeechRecognition; });

test('mikrofon dyktuje do pola, a puste pole zamiast „Wyślij” ma rozmowę głosową', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.getByRole('button', { name: 'Rozmowa głosowa' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Wyślij' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Dyktuj' }));
  expect(FakeRec.last!.lang).toBe('pl-PL');
  act(() => FakeRec.last!.say('Kiedy kończy się', false));
  expect(screen.getByRole('textbox', { name: 'Twoje pytanie' })).toHaveValue('Kiedy kończy się');
  await user.click(screen.getByRole('button', { name: 'Zatrzymaj dyktowanie' }));
  expect(screen.getByRole('button', { name: 'Dyktuj' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('button', { name: 'Wyślij' })).toBeEnabled();
});

test('rozmowa głosowa: słucha, wysyła pytanie do czatu, mówi odpowiedź; Escape zamyka tylko ją', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  const voice = screen.getByRole('dialog', { name: 'Rozmowa głosowa' });
  expect(within(voice).getByRole('status')).toHaveTextContent('Słucham…');
  act(() => { FakeRec.last!.say('Kiedy kończy się OC?'); FakeRec.last!.end(); });
  expect(within(voice).getByRole('status')).toHaveTextContent('Myślę…');
  expect(within(screen.getByRole('log')).getByText('Kiedy kończy się OC?')).toBeInTheDocument();
  expect(await within(voice).findByText('Mówię…', {}, { timeout: 5000 })).toBeInTheDocument();
  expect(within(voice).getByText(/OC/)).toBeInTheDocument();
  await user.click(within(voice).getByRole('button', { name: 'Wycisz mikrofon' }));
  expect(within(voice).getByRole('button', { name: 'Wycisz mikrofon' })).toHaveAttribute('aria-pressed', 'true');
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog', { name: 'Rozmowa głosowa' })).toBeNull();
  expect(screen.getByRole('textbox', { name: 'Twoje pytanie' })).toBeInTheDocument();
});

test('bez rozpoznawania mowy (Firefox) nie ma mikrofonu ani rozmowy głosowej', async () => {
  delete w.webkitSpeechRecognition;
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.queryByRole('button', { name: 'Dyktuj' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Wyślij' })).toBeDisabled();
});

test('Brave (rozpoznawanie bez usługi, błąd „network”) mówi, czemu mikrofon nie działa, zamiast po cichu gasnąć', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  await user.click(screen.getByRole('button', { name: 'Dyktuj' }));
  act(() => { FakeRec.last!.onerror?.({ error: 'network' }); FakeRec.last!.end(); });
  expect(document.querySelector('.chat-note')).toHaveTextContent('Ta przeglądarka nie rozpoznaje mowy Otwórz prototyp w Chrome albo Edge.');
  await user.click(screen.getByRole('button', { name: 'Rozmowa głosowa' }));
  act(() => { FakeRec.last!.onerror?.({ error: 'network' }); FakeRec.last!.end(); });
  expect(within(screen.getByRole('dialog', { name: 'Rozmowa głosowa' })).getByRole('status'))
    .toHaveTextContent('Ta przeglądarka nie rozpoznaje mowy');
});
