import { CASES } from '../domain/cases';
import { caseReducer, initialCaseState } from '../domain/caseEngine';
import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { PersonaId } from '../domain/types';
import type { AppAction, AppState, NavState, PersonaState, Settings } from './types';

export const DEFAULT_SETTINGS: Settings = { contrast: false, largeText: false, simulateOffline: false, lang: 'pl', theme: 'auto', docLayout: 'karuzela' };
export const defaultNav = (): NavState => ({ tab: 'today', stack: [], sheet: null });

/** Historia rozmów: tyle ostatnich zostaje, starsze wypadają. */
export const MAX_CHATS = 20;

/** Bieżąca rozmowa jako wpis historii. Tytuł: pierwsze pytanie człowieka, a gdy agent zaczął sam, tytuł sprawy
 * (klucz tłumaczenia z szablonem daty; ekran historii przepuszcza go przez t() i fillTemplate). */
function archive(p: PersonaState, id: string, at: string): PersonaState['chats'] {
  const ask = p.chat.find((m) => m.role === 'user' && !m.agent);
  const intro = p.chat.find((m) => m.agent?.kind === 'intro')?.agent;
  const text = ask?.text ?? (intro && 'caseId' in intro ? CASES[intro.caseId]?.title : undefined) ?? p.chat[0]!.text;
  const title = text.length > 80 ? `${text.slice(0, 79)}…` : text;
  return [{ id, title, at, messages: p.chat }, ...p.chats].slice(0, MAX_CHATS);
}

export function initialPersonaState(id: PersonaId): PersonaState {
  const p = PERSONAS[id];
  const def = CASES[p.heroCaseId];
  return {
    cases: def ? { [def.id]: initialCaseState(def) } : {},
    readLetters: p.inbox.filter((l) => !l.unreadByDefault).map((l) => l.id),
    hiddenItems: [],
    archivedLetters: [],
    deletedLetters: [],
    chat: [],
    paid: [],
    docOrder: [],
    chats: [],
    extracts: {},
  };
}

export function initialAppState(personaId: PersonaId = 'marta'): AppState {
  const byPersona = Object.fromEntries(PERSONA_ORDER.map((id) => [id, initialPersonaState(id)])) as Record<PersonaId, PersonaState>;
  return { version: 1, personaId, byPersona, settings: { ...DEFAULT_SETTINGS }, nav: defaultNav() };
}

function updatePersona(state: AppState, fn: (p: PersonaState) => PersonaState): AppState {
  const current = state.byPersona[state.personaId];
  const next = fn(current);
  if (next === current) return state;
  return { ...state, byPersona: { ...state.byPersona, [state.personaId]: next } };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'selectPersona':
      return { ...state, personaId: action.personaId, nav: defaultNav() };

    case 'selectTab':
      return { ...state, nav: { tab: action.tab, stack: [], sheet: null } };

    case 'setWalletFront':
      return { ...state, nav: { ...state.nav, front: action.front } };

    case 'push':
      return { ...state, nav: { ...state.nav, stack: [...state.nav.stack, action.screen], sheet: null } };

    case 'pop':
      if (state.nav.sheet) return { ...state, nav: { ...state.nav, sheet: null } };
      if (state.nav.stack.length === 0) return state;
      return { ...state, nav: { ...state.nav, stack: state.nav.stack.slice(0, -1) } };

    case 'popToRoot':
      return { ...state, nav: { ...state.nav, stack: [], sheet: null } };

    case 'openSheet':
      return { ...state, nav: { ...state.nav, sheet: action.sheet } };

    case 'closeSheet':
      if (!state.nav.sheet) return state;
      return { ...state, nav: { ...state.nav, sheet: null } };

    case 'case': {
      const def = CASES[action.caseId];
      if (!def || def.personaId !== state.personaId) return state;
      return updatePersona(state, (p) => {
        const before = p.cases[def.id] ?? initialCaseState(def);
        const after = caseReducer(def, before, action.action);
        if (after === p.cases[def.id]) return p;
        return { ...p, cases: { ...p.cases, [def.id]: after } };
      });
    }

    case 'setSetting':
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };
    case 'setLang':
      return { ...state, settings: { ...state.settings, lang: action.lang } };
    case 'setTheme':
      return { ...state, settings: { ...state.settings, theme: action.theme } };
    case 'setDocLayout':
      return { ...state, settings: { ...state.settings, docLayout: action.layout } };

    case 'setDocOrder':
      return updatePersona(state, (p) => ({ ...p, docOrder: action.order }));

    case 'markLetterRead':
      return updatePersona(state, (p) =>
        p.readLetters.includes(action.letterId) ? p : { ...p, readLetters: [...p.readLetters, action.letterId] });

    case 'deleteLetter':
      return updatePersona(state, (p) => p.deletedLetters.includes(action.letterId) ? p : {
        ...p, archivedLetters: p.archivedLetters.filter((id) => id !== action.letterId),
        deletedLetters: [...p.deletedLetters, action.letterId],
      });
    case 'archiveLetter':
      return updatePersona(state, (p) => {
        if (p.deletedLetters.includes(action.letterId)) return p;
        const rest = p.archivedLetters.filter((id) => id !== action.letterId);
        return { ...p, archivedLetters: action.archived ? [...rest, action.letterId] : rest };
      });

    case 'unhideItem':
      return updatePersona(state, (p) => ({ ...p, hiddenItems: p.hiddenItems.filter((id) => id !== action.itemId) }));

    case 'hideItem':
      return updatePersona(state, (p) =>
        p.hiddenItems.includes(action.itemId) ? p : { ...p, hiddenItems: [...p.hiddenItems, action.itemId] });

    case 'issueExtract':
      return updatePersona(state, (p) => ({ ...p, extracts: { ...p.extracts, [action.extractId]: action.at } }));

    case 'payItem':
      return updatePersona(state, (p) => (p.paid.includes(action.itemId) ? p : { ...p, paid: [...p.paid, action.itemId] }));

    case 'chatGuideAnswers': {
      const def = CASES[action.caseId];
      if (!def || def.personaId !== state.personaId) return state;
      return updatePersona(state, p => {
        const message = p.chat.at(-1);
        let current = p.cases[def.id];
        if (!current || message?.role !== 'user' || message.id !== action.messageId || message.agent) return p;
        let lastStep: string | undefined;
        for (const { stepId, answer } of action.choices) {
          if (current.status !== 'draft' || def.steps[current.stepIndex]?.id !== stepId) break;
          const next = caseReducer(def, current, { type: 'answer', stepId, answer, at: message.at });
          if (next === current) break;
          current = next;
          lastStep = stepId;
        }
        if (!lastStep) return p;
        return { ...p, cases: { ...p.cases, [def.id]: current }, chat: [...p.chat.slice(0, -1),
          { ...message, agent: { kind: 'answer', caseId: def.id, stepId: lastStep } }] };
      });
    }
    case 'chatAppend':
      // To samo id drugi raz (np. podwójny efekt w StrictMode) nie dubluje wiadomości.
      return updatePersona(state, (p) => (p.chat.some((m) => m.id === action.message.id) ? p : { ...p, chat: [...p.chat, action.message] }));

    case 'chatRetry':
      return updatePersona(state, p => {
        const last = p.chat.at(-1);
        return last?.id === action.errorId && last.error && p.chat.at(-2)?.role === 'user'
          ? { ...p, chat: p.chat.slice(0, -1) } : p;
      });

    case 'chatClear':
      return updatePersona(state, (p) => (p.chat.length === 0 ? p : { ...p, chat: [] }));

    case 'chatNew':
      return updatePersona(state, (p) => (p.chat.length === 0 ? p : { ...p, chat: [], chats: archive(p, action.id, action.at) }));

    case 'chatOpen':
      // Wybrana rozmowa wraca na ekran, a bieżąca (jeśli coś w niej jest) idzie do historii na jej miejsce.
      return updatePersona(state, (p) => {
        const picked = p.chats.find((c) => c.id === action.id);
        if (!picked) return p;
        const rest = { ...p, chats: p.chats.filter((c) => c !== picked) };
        return { ...rest, chat: picked.messages, chats: rest.chat.length ? archive(rest, action.newId, action.at) : rest.chats };
      });

    case 'resetPersona':
      return {
        ...state,
        byPersona: { ...state.byPersona, [state.personaId]: initialPersonaState(state.personaId) },
        nav: defaultNav(),
      };

    case 'syncFromOtherTab':
      return { ...state, byPersona: action.byPersona, settings: action.settings };
  }
}
