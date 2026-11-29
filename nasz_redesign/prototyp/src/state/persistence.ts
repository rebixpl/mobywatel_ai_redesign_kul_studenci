import { isLang } from '../i18n';
import { extractDef } from '../domain/extracts';
import { CASES } from '../domain/cases';
import { initialCaseState } from '../domain/caseEngine';
import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { Answers, CaseDef, CaseState, CaseStatus, LogEntry, PersonaId, StepDef } from '../domain/types';
import { DEFAULT_SETTINGS, defaultNav, initialPersonaState } from './appReducer';
import type { AppState, ChatMessage, DocLayout, PersonaState, Theme } from './types';

export const STORAGE_KEY = 'mobywatel:v1';
export const LEGACY_KEY = 'sprawy-na-dzis:v1';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isPersonaId = (v: unknown): v is PersonaId => typeof v === 'string' && (PERSONA_ORDER as string[]).includes(v);

const STATUSES: CaseStatus[] = ['new', 'draft', 'exited', 'unknown', 'notSent', 'sent', 'delivered'];
const LOG_TYPES: LogEntry['type'][] = ['started', 'saved', 'exited', 'sendFailed', 'checkedOffline', 'checkedNotSent', 'sent', 'parentConsent', 'delivered'];
const str = (v: unknown): v is string => typeof v === 'string';

function validAnswer(step: StepDef, a: unknown): boolean {
  if (!isObject(a) || a.kind !== step.kind) return false;
  switch (step.kind) {
    case 'confirm':
      return typeof a.value === 'boolean';
    case 'attachments':
      return Array.isArray(a.selected) && a.selected.every((id) => step.items.some((i) => i.id === id));
    case 'choice':
      return step.options.some((o) => o.id === a.optionId && !o.defer);
    case 'text':
      return str(a.value) && typeof a.edited === 'boolean';
    case 'upload':
      return str(a.fileName);
  }
}

/**
 * Sprawa z zapisu albo, gdy zapis nie pasuje do obecnej definicji (inny kształt,
 * zmienione pytania po aktualizacji prototypu), sprawa od początku.
 */
function readCase(def: CaseDef, raw: unknown): CaseState {
  const fresh = initialCaseState(def);
  if (!isObject(raw)) return fresh;
  const { status, stepIndex, answers, log } = raw;
  if (!STATUSES.includes(status as CaseStatus)) return fresh;
  if (typeof stepIndex !== 'number' || !Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex > def.steps.length) return fresh;
  if (!isObject(answers) || !Array.isArray(log)) return fresh;
  if (!log.every((e) => isObject(e) && str(e.at) && LOG_TYPES.includes(e.type as LogEntry['type']))) return fresh;
  for (const [id, a] of Object.entries(answers)) {
    const step = def.steps.find((s) => s.id === id);
    if (!step || !validAnswer(step, a)) return fresh;
  }
  if (def.steps.slice(0, stepIndex).some((s) => !answers[s.id])) return fresh;
  const afterReview = status === 'unknown' || status === 'notSent' || status === 'sent' || status === 'delivered';
  if (afterReview && def.steps.some((s) => !answers[s.id])) return fresh;
  if ((status === 'sent' || status === 'delivered') && !str(raw.reference)) return fresh;
  if (status === 'exited' && !def.steps.some((s) => s.id === raw.exitStepId && s.kind === 'confirm')) return fresh;
  const state: CaseState = {
    caseId: def.id,
    status: status as CaseStatus,
    stepIndex,
    answers: answers as Answers,
    returnToReview: raw.returnToReview === true,
    attempts: typeof raw.attempts === 'number' && raw.attempts >= 0 ? raw.attempts : 0,
    log: log as LogEntry[],
  };
  if (str(raw.exitStepId)) state.exitStepId = raw.exitStepId;
  if (str(raw.submissionId)) state.submissionId = raw.submissionId;
  if (str(raw.reference)) state.reference = raw.reference;
  if (str(raw.sentAt)) state.sentAt = raw.sentAt;
  return state;
}

const AGENT_FIELDS: Record<string, string[]> = {
  intro: ['caseId'], step: ['caseId', 'stepId'], consent: ['caseId'], answer: ['caseId', 'stepId'], paused: ['caseId'], exit: ['caseId', 'stepId'], payment: ['itemId'],
};
const validAgent = (a: unknown) => a === undefined
  || (isObject(a) && typeof a.kind === 'string' && AGENT_FIELDS[a.kind] !== undefined && AGENT_FIELDS[a.kind]!.every((f) => str(a[f])));

function readChat(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((m): m is ChatMessage =>
    isObject(m) && str(m.id) && (m.role === 'user' || m.role === 'assistant') && str(m.text)
    && (m.sources === undefined || (Array.isArray(m.sources) && m.sources.every((x) => isObject(x) && str(x.label))))
    && (m.actions === undefined || (Array.isArray(m.actions) && m.actions.every((x) => isObject(x) && str(x.label) && str(x.kind))))
    // Wiadomość agenta musi mieć tekst (czytnik ekranu i historia rozmowy go czytają).
    && validAgent(m.agent) && (m.agent === undefined || (m.text as string).length > 0));
}

function readChats(raw: unknown): PersonaState['chats'] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((c) => {
    if (!isObject(c) || !str(c.id) || !str(c.title) || !str(c.at)) return [];
    const messages = readChat(c.messages);
    return messages.length ? [{ id: c.id, title: c.title, at: c.at, messages }] : [];
  });
}

function readPersona(id: PersonaId, raw: unknown): PersonaState | null {
  if (!isObject(raw) || !isObject(raw.cases)) return null;
  if (!isObject(raw.cases[PERSONAS[id].heroCaseId])) return null;
  const cases: PersonaState['cases'] = {};
  for (const def of Object.values(CASES)) {
    if (def.personaId === id && raw.cases[def.id] !== undefined) cases[def.id] = readCase(def, raw.cases[def.id]);
  }
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter(str) : []);
  return {
    cases,
    readLetters: strings(raw.readLetters),
    hiddenItems: strings(raw.hiddenItems),
    archivedLetters: strings(raw.archivedLetters),
    deletedLetters: strings(raw.deletedLetters),
    chat: readChat(raw.chat),
    paid: strings(raw.paid),
    docOrder: strings(raw.docOrder),
    chats: readChats(raw.chats),
    extracts: isObject(raw.extracts)
      ? Object.fromEntries(Object.entries(raw.extracts).filter(([id, at]) => extractDef(id) && str(at) && !Number.isNaN(Date.parse(at))) as [string, string][])
      : {},
  };
}

/** null: brak zapisu, błąd JSON albo zła wersja. Uszkodzona osoba wraca do stanu początkowego, reszta zostaje. */
export function loadState(storage: Storage | null): AppState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY) ?? storage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!isObject(data) || data.version !== 1 || !isPersonaId(data.personaId) || !isObject(data.byPersona)) return null;
    const byPersona = {} as Record<PersonaId, PersonaState>;
    for (const id of PERSONA_ORDER) {
      byPersona[id] = readPersona(id, data.byPersona[id]) ?? initialPersonaState(id);
    }
    const s = isObject(data.settings) ? data.settings : {};
    const settings = {
      contrast: s.contrast === true,
      largeText: s.largeText === true,
      simulateOffline: s.simulateOffline === true,
      lang: isLang(s.lang) ? s.lang : 'pl' as const,
      theme: (s.theme === 'light' || s.theme === 'dark' ? s.theme : 'auto') as Theme,
      docLayout: (['stos', 'lista', 'siatka'].includes(s.docLayout as string) ? s.docLayout : 'karuzela') as DocLayout,
    };
    return { version: 1, personaId: data.personaId, byPersona, settings: { ...DEFAULT_SETTINGS, ...settings }, nav: defaultNav() };
  } catch {
    return null;
  }
}

/** Zapisuje wszystko oprócz nawigacji. Nigdy nie rzuca. */
export function saveState(storage: Storage | null, state: AppState): void {
  if (!storage) return;
  try {
    const { nav: _nav, ...rest } = state;
    storage.setItem(STORAGE_KEY, JSON.stringify(rest));
    storage.removeItem(LEGACY_KEY);
  } catch {
    /* brak miejsca albo blokada: aplikacja działa dalej w pamięci */
  }
}
