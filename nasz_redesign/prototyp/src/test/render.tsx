import { render } from '@testing-library/react';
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
export function setSettingForTest(key: keyof import('../state/types').Settings, value: boolean) {
  lastDispatch?.({ type: 'setSetting', key, value });
}

export function renderWithApp(
  ui: ReactElement,
  opts: { persona?: PersonaId; now?: Date; storage?: Storage | null } = {},
): RenderResult & { user: UserEvent; storage: Storage } {
  const storage = opts.storage ?? memoryStorage();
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
import { fillTemplate } from '../lib/template';
import { appReducer, initialAppState } from '../state/appReducer';
import { saveState } from '../state/persistence';
import type { AppState, Settings } from '../state/types';

/** „Główna" odpowiedź kroku: tak, wszystkie załączniki, pierwsza opcja, szkic, przykładowy plik. */
export function happyAnswer(step: StepDef, answers: Answers, now: Date = TEST_NOW): Answer {
  switch (step.kind) {
    case 'confirm':
      return { kind: 'confirm', value: true };
    case 'attachments':
      return { kind: 'attachments', selected: step.items.map((i) => i.id) };
    case 'choice':
      return { kind: 'choice', optionId: step.options.find((o) => !o.defer)!.id };
    case 'text':
      return { kind: 'text', value: fillTemplate(step.draft(answers), now), edited: false };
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

/** Sprawa przeprowadzona ścieżką sukcesu i wysłana. */
export function storageWithSentCase(persona: PersonaId, caseId: string): Storage {
  const def = CASES[caseId]!;
  const actions = caseActions(caseId, def.steps.length);
  actions.push({ type: 'submit', at: AT, online: true, submissionId: 'test-submission', reference: `${def.refPrefix}-${TEST_NOW.getFullYear()}-4471` });
  return storageFrom(stateWith(persona, caseId, actions));
}

/** Jedna wiadomość osoby zapisana w jej rozmowie z asystentem. */
export function storageWithChat(persona: PersonaId, text: string): Storage {
  return storageFrom(appReducer(initialAppState(persona), {
    type: 'chatAppend', message: { id: 'test-chat', role: 'user', text, at: AT },
  }));
}
