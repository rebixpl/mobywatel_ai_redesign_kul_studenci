import { act, screen, within } from '@testing-library/react';
import { FACE_ID_MS } from '../ui/FaceId';
import { CASES } from '../domain/cases';
import type { CaseDef } from '../domain/types';
import { Shell } from '../shell/Shell';
import {
  answerSteps, dispatchForTest, happyAnswer, holdConfirm, renderWithApp, setLangForTest, setSettingForTest, storageWithDraft,
} from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);
const AT = now.toISOString();

const openGuide = (caseId: string) => act(() => dispatchForTest({ type: 'push', screen: { name: 'assistant', start: caseId } }));
const log = () => within(screen.getByRole('log'));
const activeSteps = () => document.querySelectorAll('.chat-log .chat-step');

describe.each(Object.values(CASES).map((d) => [d.id, d] as const))('%s z czatu', (_id, def: CaseDef) => {
  test('wstęp, wszystkie kroki w rozmowie, karta zgody, wysłanie; ekran sprawy pokazuje wysłane', async () => {
    const { user } = renderWithApp(<Shell />, { persona: def.personaId, now });
    openGuide(def.id);
    expect(log().getByText(/Przygotuję to za Ciebie/)).toBeInTheDocument();
    expect(activeSteps()).toHaveLength(1);
    await answerSteps(user, def.id, def.steps.length);
    // Odpowiedzi w rozmowie nie trafiają do dostawcy odpowiedzi.
    expect(log().queryByText(/nie umiem odpowiedzieć/)).toBeNull();
    expect(log().queryByText('Myślę…')).toBeNull();
    const card = screen.getByRole('group', { name: /Gotowe do/ });
    for (const row of def.review) expect(card).toHaveTextContent(row.label);
    // Odbiorca raz: gdy jest wiersz „Do kogo”, karta nie dopisuje „Do: …” pod tytułem.
    expect(card.textContent!.split(def.authority).length - 1).toBeLessThanOrEqual(1);
    vi.useFakeTimers();
    try {
      await holdConfirm();
    } finally {
      vi.useRealTimers();
    }
    expect(card).toHaveTextContent(def.sentTitle.replace(/\{.*?\}/g, '').trim().slice(0, 12));
    await user.click(within(card).getByRole('button', { name: 'Otwórz sprawę' }));
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});

const jan = CASES['jan-vat']!;

test('krok odpowiedziany na innym ekranie: stary dymek gaśnie, czat pyta o następny', () => {
  renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithDraft('jan', jan.id, 1) });
  openGuide(jan.id);
  const step = jan.steps[1]!;
  expect(log().getAllByText(step.question.slice(0, 20), { exact: false }).length).toBeGreaterThan(0);
  act(() => dispatchForTest({ type: 'case', caseId: jan.id, action: { type: 'answer', stepId: step.id, answer: happyAnswer(step, {}), at: AT } }));
  expect(activeSteps()).toHaveLength(1);
  expect(log().getAllByText(jan.steps[2]!.question.slice(0, 20), { exact: false }).length).toBeGreaterThan(0);
});

test('po przeładowaniu rozmowa wraca do tego samego kroku z aktywnym dymkiem', async () => {
  const first = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  await answerSteps(first.user, jan.id, 1);
  const storage = first.storage;
  first.unmount();
  renderWithApp(<Shell />, { persona: 'jan', now, storage });
  act(() => dispatchForTest({ type: 'push', screen: { name: 'assistant' } }));
  expect(activeSteps()).toHaveLength(1);
  expect(document.querySelector('.chat-step')!.closest('.chat-msg')).toHaveTextContent(jan.steps[1]!.question.slice(0, 20));
});

test('bez połączenia karta pokazuje ponowienie; po powrocie sieci wysyła', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  await answerSteps(user, jan.id, jan.steps.length);
  act(() => setSettingForTest('simulateOffline', true));
  vi.useFakeTimers();
  try {
    await holdConfirm();
    const card = screen.getByRole('group', { name: /Gotowe do/ });
    expect(card).toHaveTextContent('Nie wiemy, czy dotarło.');
    act(() => setSettingForTest('simulateOffline', false));
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.click(within(card).getByRole('button', { name: 'Sprawdź status' }));
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(card).toHaveTextContent('Wysyłka nie dotarła do urzędu. Możesz wysłać ponownie.');
    await holdConfirm();
    expect(card).toHaveTextContent(/JPK|VAT|wysłan/i);
    expect(within(card).getByRole('button', { name: 'Otwórz sprawę' })).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

test('po angielsku wstęp jest przetłumaczony, a pytanie sprawy zostaje po polsku', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => setLangForTest('en'));
  openGuide(jan.id);
  expect(log().getByText(/I will prepare it for you/)).toBeInTheDocument();
  expect(document.querySelector('.chat-step')!.closest('.chat-msg')!.querySelector('[lang="pl"]')).not.toBeNull();
});

test('zamknięcie asystenta w trakcie wysyłki: sprawa zostaje w sprawdzeniu, karta znów aktywna', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  await answerSteps(user, jan.id, jan.steps.length);
  vi.useFakeTimers();
  try {
    const button = document.querySelector<HTMLElement>('.hold-btn')!;
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.keyDown(button, { key: 'Enter' });
    await act(async () => { vi.advanceTimersByTime(1300 + FACE_ID_MS); });
    act(() => dispatchForTest({ type: 'pop' }));
    await act(async () => { vi.advanceTimersByTime(2000); });
  } finally {
    vi.useRealTimers();
  }
  act(() => dispatchForTest({ type: 'push', screen: { name: 'assistant' } }));
  expect(document.querySelector('.hold-btn')).not.toBeNull();
});

test('„Zmień” wraca do kroku: w logu jeden aktywny krok, po odpowiedzi znów jedna karta', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  await answerSteps(user, jan.id, jan.steps.length);
  const editable = jan.review.findIndex((r) => r.editStepId);
  const card = screen.getByRole('group', { name: /Gotowe do/ });
  await user.click(within(card).getAllByRole('button', { name: 'Zmień' })[0]!);
  expect(activeSteps()).toHaveLength(1);
  const stepIndex = jan.steps.findIndex((s) => s.id === jan.review[editable]!.editStepId);
  const step = jan.steps[stepIndex]!;
  const answerBtn = step.kind === 'text' ? step.keep : step.kind === 'confirm' ? step.yes : null;
  if (answerBtn) await user.click(within(document.querySelector<HTMLElement>('.chat-step')!).getByRole('button', { name: answerBtn }));
  else {
    const { fireEvent } = await import('@testing-library/react');
    const buttons = document.querySelector<HTMLElement>('.chat-step')!.querySelectorAll<HTMLElement>('button');
    for (const b of buttons) if (/Dalej|Wybierz|Zapisz/.test(b.textContent ?? '')) { fireEvent.click(b); break; }
  }
  expect(activeSteps()).toHaveLength(0);
  expect(document.querySelectorAll('.chat-log .hold-btn')).toHaveLength(1);
});

test('pytanie wpisane w trakcie: odpowiedź dostawcy, potem znów bieżący krok, wciąż jeden aktywny', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), 'O co chodzi w tej sprawie?{Enter}');
  // Odpowiedź o prowadzonej sprawie, nie „nie umiem odpowiedzieć”.
  await screen.findByText(/Urząd Skarbowy|urząd/i, { selector: '.chat-text p' }, { timeout: 3000 });
  await vi.waitFor(() => expect(document.querySelectorAll('.chat-log .chat-msg.bot').length).toBeGreaterThanOrEqual(4));
  expect(activeSteps()).toHaveLength(1);
});

test('„Nie wiem, muszę sprawdzić”: szkic zapisany, bez ponownego pytania', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  const deferIndex = jan.steps.findIndex((s) => s.kind === 'choice' && s.options.some((o) => o.defer));
  await answerSteps(user, jan.id, deferIndex);
  await user.click(within(document.querySelector<HTMLElement>('.chat-step')!).getByRole('radio', { name: /Nie wiem, muszę sprawdzić/ }));
  expect(log().getByText('Zapisałem szkic. Wróć, gdy sprawdzisz fakturę.')).toBeInTheDocument();
  expect(activeSteps()).toHaveLength(0);
});

test('„Nie” na kroku potwierdzenia kończy sprawę i czat mówi, co dalej', async () => {
  const ewa = CASES['ewa-dowod']!;
  const confirm = ewa.steps.find((s) => s.kind === 'confirm')!;
  if (confirm.kind !== 'confirm') throw new Error('brak kroku potwierdzenia');
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  openGuide(ewa.id);
  await answerSteps(user, ewa.id, ewa.steps.indexOf(confirm));
  await user.click(within(document.querySelector<HTMLElement>('.chat-step')!).getByRole('button', { name: confirm.no }));
  expect(log().getByText(confirm.exit.title)).toBeInTheDocument();
});

const ask = async (user: ReturnType<typeof renderWithApp>['user'], text: string) => {
  act(() => dispatchForTest({ type: 'push', screen: { name: 'assistant' } }));
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), `${text}{Enter}`);
};

test('„Pokaż kod QR dowodu”: przycisk w odpowiedzi otwiera arkusz z kodem', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await ask(user, 'Pokaż kod QR dowodu');
  await user.click(await screen.findByRole('button', { name: 'Pokaż kod QR' }, { timeout: 3000 }));
  expect(screen.getByRole('dialog', { name: 'Kod QR' })).toBeInTheDocument();
});

test('składka ZUS z czatu: karta zgody, przytrzymanie, „Zapłacone”, pozycja znika z Dziś', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  expect(screen.getByText(/Składki ZUS za/)).toBeInTheDocument();
  await ask(user, 'Zapłać składkę ZUS');
  const card = await screen.findByRole('group', { name: 'Gotowe do zapłaty' }, { timeout: 3000 });
  expect(card).toHaveTextContent(/1\s926,76\szł/);
  expect(card).toHaveTextContent('Zakład Ubezpieczeń Społecznych');
  expect(card).toHaveTextContent(/Składki ZUS za/);
  expect(card).toHaveTextContent('przelew natychmiastowy z Twojego banku');
  expect(card).toHaveTextContent('Przytrzymaj, żeby zapłacić');
  vi.useFakeTimers();
  try {
    await holdConfirm();
  } finally {
    vi.useRealTimers();
  }
  // Krótka karta: „Zapłacone” raz, w nagłówku. Dopytania wracają i nie proponują już składek.
  expect(card).toHaveAccessibleName('Zapłacone');
  expect(card.textContent!.match(/Zapłacone/g)).toHaveLength(1);
  expect(card.querySelector('.hold-btn')).toBeNull();
  const more = within(screen.getByRole('group', { name: 'Możesz też zapytać' })).getAllByRole('button').map((b) => b.textContent);
  expect(more).not.toContain('Ile mam do zapłaty w ZUS?');
  await user.type(screen.getByRole('textbox', { name: 'Twoje pytanie' }), 'Ile mam zapłacić ZUS?{Enter}');
  expect(await screen.findByText('Składki są zapłacone.', undefined, { timeout: 3000 })).toBeInTheDocument();
  act(() => dispatchForTest({ type: 'pop' }));
  expect(screen.queryByText(/Składki ZUS za/)).toBeNull();
});

test('po angielsku podpowiedź w pustym czacie zaczyna sprawę', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  act(() => setLangForTest('en'));
  act(() => dispatchForTest({ type: 'push', screen: { name: 'assistant' } }));
  await user.click(screen.getByRole('button', { name: 'Get me a new ID card' }));
  expect(await log().findByText(/I will prepare it for you/, undefined, { timeout: 3000 })).toBeInTheDocument();
});

test('„Sprawdź status” bez sieci mówi, że nadal nie ma połączenia', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  await answerSteps(user, jan.id, jan.steps.length);
  act(() => setSettingForTest('simulateOffline', true));
  vi.useFakeTimers();
  try {
    await holdConfirm();
    const card = screen.getByRole('group', { name: /Gotowe do/ });
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.click(within(card).getByRole('button', { name: 'Sprawdź status' }));
    expect(card).toHaveTextContent('Sprawdzanie…');
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(card).toHaveTextContent('Nadal brak połączenia. Spróbuj za chwilę.');
  } finally {
    vi.useRealTimers();
  }
});

test('składka ZUS bez sieci: nic nie zapłacone, przytrzymanie wraca, po powrocie sieci płaci', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  await ask(user, 'Zapłać składkę ZUS');
  const card = await screen.findByRole('group', { name: 'Gotowe do zapłaty' }, { timeout: 3000 });
  act(() => setSettingForTest('simulateOffline', true));
  vi.useFakeTimers();
  try {
    await holdConfirm();
    expect(card).not.toHaveTextContent('Zapłacone');
    expect(card).toHaveTextContent('Brak połączenia. Przelew nie wyszedł, pieniądze są na Twoim koncie.');
    expect(card.querySelector('.hold-btn')).not.toBeNull();
    act(() => setSettingForTest('simulateOffline', false));
    await holdConfirm();
    expect(card).toHaveTextContent('Zapłacone');
  } finally {
    vi.useRealTimers();
  }
});

test('po odpowiedzi w rozmowie fokus przechodzi na nowy dymek, nie na początek strony', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  openGuide(jan.id);
  await answerSteps(user, jan.id, 1);
  const active = document.querySelector('.chat-step')!.closest('.chat-guide');
  expect(document.activeElement).toBe(active);
});

const mandat = Object.values(CASES).find((d) => d.personaId === 'kacper')!;

test('po zapłaceniu mandatu karta mówi „Zapłacone”, wynik wjeżdża na widok, a podpowiedzi nie proponują już tej sprawy', async () => {
  const into = vi.fn();
  Element.prototype.scrollIntoView = into;
  try {
    const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
    openGuide(mandat.id);
    await answerSteps(user, mandat.id, mandat.steps.length);
    const card = screen.getByRole('group', { name: 'Gotowe do zapłaty' });
    // Pieniądze idą do urzędu skarbowego (wiersz „Odbiorca płatności”), więc karta nie pisze „Do: komenda”.
    expect(card).not.toHaveTextContent('Do: Komenda');
    expect(into).not.toHaveBeenCalled();
    vi.useFakeTimers();
    try {
      await holdConfirm();
    } finally {
      vi.useRealTimers();
    }
    expect(card).toHaveAccessibleName('Zapłacone');
    // Tytuł nie mówi „do zapłaty” pod „Zapłacone”; „do zapłaty” niesie etykieta na Dziś.
    expect(within(card).getByRole('heading', { level: 3 })).toHaveTextContent(/^Mandat 200 zł$/);
    // Na dole, gdzie był przycisk: znak i numer płatności. „Zapłacone” widać raz (w nagłówku), czytnik słyszy je też tu.
    const result = card.querySelector('.consent-ok')!;
    expect(result).toHaveTextContent('Numer płatności');
    expect(result.querySelector('.sr-only')).toHaveTextContent('Zapłacone');
    expect([...result.childNodes].filter((n) => !(n instanceof Element && n.classList.contains('sr-only'))).map((n) => n.textContent).join('')).not.toContain('Zapłacone');
    expect(card).toHaveClass('done');
    expect(into).toHaveBeenCalled();
    const more = within(screen.getByRole('group', { name: 'Możesz też zapytać' })).getAllByRole('button').map((b) => b.textContent);
    expect(more).toEqual(['Ile mam punktów karnych?']);
    await user.click(screen.getByRole('button', { name: 'Nowa rozmowa' }));
    const start = within(screen.getByRole('group', { name: 'Przykładowe pytania' }));
    expect(start.queryByRole('button', { name: 'Przygotuj płatność mandatu' })).toBeNull();
    expect(start.queryByRole('button', { name: 'Jak zapłacić mandat?' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Podpowiedzi' }));
    const tips = within(screen.getByRole('dialog'));
    expect(tips.queryByRole('button', { name: 'Przygotuj płatność mandatu' })).toBeNull();
    expect(tips.queryByRole('button', { name: 'Jak zapłacić mandat?' })).toBeNull();
  } finally {
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  }
});

test('wstęp agenta to plan: co już ma, ze źródłem, i pytania, które odhaczają się po odpowiedzi', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  openGuide(mandat.id);
  const have = [...document.querySelectorAll('.chat-have li')].map((li) => li.textContent!.replace(/\s/gu, ' '));
  expect(have).toContain('Kwota200,00 zł · z mandatu');
  expect(have).toHaveLength(mandat.review.filter((r) => !r.editStepId).length);
  const need = () => [...document.querySelectorAll('.chat-need li')].map((li) => [li.textContent, li.className]);
  expect(need()).toEqual([['Czy to Twój mandat?', 'now'], ['Jak chcesz zapłacić?', '']]);
  // Bez znaków „✓” i „○” wpisanych w tekst.
  expect(document.querySelector('.chat-plan')!.textContent).not.toMatch(/[✓○]/);
  await answerSteps(user, mandat.id, 1);
  expect(need()).toEqual([['Czy to Twój mandat?', 'done'], ['Jak chcesz zapłacić?', 'now']]);
});
