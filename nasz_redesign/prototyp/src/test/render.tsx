import { render, within } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { AppProvider, useApp } from '../state/AppProvider';
import type { PersonaId } from '../domain/types';

type UserEvent = ReturnType<typeof userEvent.setup>;

export const TEST_NOW = new Date(2026, 10, 17, 9, 41);

/** Pamięć zgodna z interfejsem Storage, trzymana w Map. */
export function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
    key: (i: number) => Array.from(m.keys())[i] ?? null,
    get length() { return m.size; },
  } as Storage;
}

let lastDispatch: ((a: import('../state/types').AppAction) => void) | null = null;

function DispatchGrabber() {
  lastDispatch = useApp().dispatch;
  return null;
}

/** Zmienia ustawienie w ostatnio wyrenderowanym dostawcy (jak panel demonstracji). */
export function setLangForTest(lang: import('../i18n').Lang) {
  lastDispatch?.({ type: 'setLang', lang });
}

/** Dowolna akcja aplikacji z testu (np. otwarcie asystenta z parametrem, którego nie daje jeszcze żaden przycisk). */
export function dispatchForTest(action: import('../state/types').AppAction) {
  lastDispatch?.(action);
}

export function setSettingForTest(key: import('../state/types').SettingToggle, value: boolean) {
  lastDispatch?.({ type: 'setSetting', key, value });
}

export function renderWithApp(
  ui: ReactElement,
  opts: { persona?: PersonaId; now?: Date; storage?: Storage | null } = {},
): RenderResult & { user: UserEvent; storage: Storage | null } {
  // null znaczy „bez pamięci przeglądarki”, więc tylko brak opcji daje pamięć testową.
  const storage = opts.storage === undefined ? memoryStorage() : opts.storage;
  const now = opts.now ?? TEST_NOW;
  const user = userEvent.setup();
  const result = render(
    <AppProvider storage={storage} now={() => now} initialPersona={opts.persona}>
      <DispatchGrabber />
      {ui}
    </AppProvider>,
  );
  return { ...result, user, storage };
}

// ——— stany zapisane przed renderem ———

import { CASES } from '../domain/cases';
import { caseReducer, initialCaseState } from '../domain/caseEngine';
import type { Answer, Answers, CaseAction, CaseState, StepDef } from '../domain/types';
import { appReducer, initialAppState } from '../state/appReducer';
import { saveState } from '../state/persistence';
import type { AppState, Settings } from '../state/types';

/** „Główna" odpowiedź kroku: tak, wszystkie załączniki, pierwsza opcja, szkic (jako szablon, jak w aplikacji), przykładowy plik. */
export function happyAnswer(step: StepDef, answers: Answers): Answer {
  switch (step.kind) {
    case 'confirm':
      return { kind: 'confirm', value: true };
    case 'attachments':
      return { kind: 'attachments', selected: step.items.map((i) => i.id) };
    case 'choice':
      return { kind: 'choice', optionId: step.options.find((o) => !o.defer)!.id };
    case 'text':
      return { kind: 'text', value: step.draft(answers), edited: false };
    case 'upload':
      return { kind: 'upload', fileName: step.sampleFileName };
  }
}

const AT = TEST_NOW.toISOString();

function caseActions(caseId: string, answered: number): CaseAction[] {
  const def = CASES[caseId]!;
  const actions: CaseAction[] = [{ type: 'start', at: AT }];
  let state: CaseState = caseReducer(def, initialCaseState(def), actions[0]!);
  for (const step of def.steps.slice(0, answered)) {
    const a: CaseAction = { type: 'answer', stepId: step.id, answer: happyAnswer(step, state.answers), at: AT };
    state = caseReducer(def, state, a);
    actions.push(a);
  }
  return actions;
}

function storageFrom(state: AppState): Storage {
  const st = memoryStorage();
  saveState(st, state);
  return st;
}

function stateWith(persona: PersonaId, caseId: string, actions: CaseAction[], settings?: Partial<Settings>): AppState {
  let s = initialAppState(persona);
  for (const action of actions) s = appReducer(s, { type: 'case', caseId, action });
  if (settings) s = { ...s, settings: { ...s.settings, ...settings } };
  return s;
}

/** Szkic z odpowiedziami na pierwsze `answered` pytań. */
export function storageWithDraft(persona: PersonaId, caseId: string, answered: number, settings?: Partial<Settings>): Storage {
  return storageFrom(stateWith(persona, caseId, caseActions(caseId, answered), settings));
}

/** Sprawa przeprowadzona ścieżką sukcesu i wysłana; `online: false` to wysyłka bez sieci („Nie wiemy, czy dotarło”). */
export function storageWithSentCase(persona: PersonaId, caseId: string, online = true): Storage {
  const def = CASES[caseId]!;
  const actions = caseActions(caseId, def.steps.length);
  actions.push({ type: 'submit', at: AT, online, submissionId: 'test-submission', reference: `${def.refPrefix}-${TEST_NOW.getFullYear()}-4471` });
  return storageFrom(stateWith(persona, caseId, actions));
}

/** Jedna wiadomość osoby zapisana w jej rozmowie z asystentem. */
export function storageWithChat(persona: PersonaId, text: string): Storage {
  return storageFrom(appReducer(initialAppState(persona), {
    type: 'chatAppend', message: { id: 'test-chat', role: 'user', text, at: AT },
  }));
}

// ——— przejście sprawy samym interfejsem ———

import { act, fireEvent, screen } from '@testing-library/react';
import { SEND_DELAY_MS } from '../state/effects';
import { FACE_ID_MS } from '../ui/FaceId';

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Klika „główną" odpowiedź kroku, tak jak zrobiłaby to osoba. */
async function answerHappyInUi(user: UserEvent, step: StepDef): Promise<void> {
  switch (step.kind) {
    case 'confirm':
      await user.click(screen.getByRole('button', { name: step.yes }));
      return;
    case 'attachments':
      await user.click(screen.getByRole('button', { name: step.decision ? step.decision.yes : 'Dalej' }));
      return;
    case 'choice': {
      const first = step.options.find((o) => !o.defer)!;
      await user.click(screen.getByRole('radio', { name: new RegExp(`^${escapeRe(first.title)}`) }));
      await user.click(screen.getByRole('button', { name: step.cta }));
      return;
    }
    case 'text':
      await user.click(screen.getByRole('button', { name: step.keep }));
      return;
    case 'upload':
      await user.click(screen.getByRole('button', { name: /^Dodaj (zdjęcie|plik)$/ }));
      await user.click(screen.getByRole('button', { name: 'Dalej' }));
  }
}

/** Odpowiada na pierwsze `count` pytań sprawy (przebieg musi być otwarty). */
export async function answerSteps(user: UserEvent, caseId: string, count: number): Promise<void> {
  for (const step of CASES[caseId]!.steps.slice(0, count)) await answerHappyInUi(user, step);
}

/** Odpowiada na wszystkie pytania sprawy i kończy na ekranie sprawdzenia. */
export async function answerAllStepsHappyPath(user: UserEvent, caseId: string): Promise<void> {
  await answerSteps(user, caseId, CASES[caseId]!.steps.length);
}

/** Przytrzymanie przycisku potwierdzenia klawiaturą i odczekanie wysyłki (wymaga sztucznych zegarów). */
export async function holdConfirm(): Promise<void> {
  const button = document.querySelector<HTMLElement>('.hold-btn');
  if (!button) throw new Error('Brak przycisku potwierdzenia przez przytrzymanie');
  fireEvent.keyDown(button, { key: 'Enter' });
  await act(async () => { vi.advanceTimersByTime(1200 + FACE_ID_MS + SEND_DELAY_MS); });
}

/** Podpowiedź asystenta: nad polem stoi tylko pierwsza, resztę wybiera się z arkusza pod ✦ (`.chat-tips`). */
export async function pickTip(user: UserEvent, name: string) {
  const chip = screen.queryAllByRole('button', { name }).find((b) => b.closest('.chat-sugg'));
  if (chip) return user.click(chip);
  await user.click(document.querySelector<HTMLElement>('.chat-tips')!);
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name }));
}

/** To samo bez czekania (testy na sztucznym zegarze z fireEvent). */
export function pickTipNow(name: string) {
  const chip = screen.queryAllByRole('button', { name }).find((b) => b.closest('.chat-sugg'));
  if (chip) return void fireEvent.click(chip);
  fireEvent.click(document.querySelector<HTMLElement>('.chat-tips')!);
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name }));
}
