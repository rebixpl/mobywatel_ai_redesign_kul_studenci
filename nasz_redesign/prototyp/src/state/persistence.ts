import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { PersonaId } from '../domain/types';
import { DEFAULT_SETTINGS, defaultNav } from './appReducer';
import type { AppState, PersonaState } from './types';

export const STORAGE_KEY = 'sprawy-na-dzis:v1';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isPersonaId = (v: unknown): v is PersonaId => typeof v === 'string' && (PERSONA_ORDER as string[]).includes(v);

function readPersona(id: PersonaId, raw: unknown): PersonaState | null {
  if (!isObject(raw) || !isObject(raw.cases)) return null;
  const hero = raw.cases[PERSONAS[id].heroCaseId];
  if (!isObject(hero) || typeof hero.status !== 'string' || typeof hero.stepIndex !== 'number') return null;
  const arr = (v: unknown) => (Array.isArray(v) ? v : []);
  return {
    cases: raw.cases as PersonaState['cases'],
    readLetters: arr(raw.readLetters) as string[],
    hiddenItems: arr(raw.hiddenItems) as string[],
    chat: arr(raw.chat) as PersonaState['chat'],
  };
}

/** null: brak zapisu, błąd JSON, zła wersja albo brak sprawy którejś osoby. */
export function loadState(storage: Storage | null): AppState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!isObject(data) || data.version !== 1 || !isPersonaId(data.personaId) || !isObject(data.byPersona)) return null;
    const byPersona = {} as Record<PersonaId, PersonaState>;
    for (const id of PERSONA_ORDER) {
      const p = readPersona(id, data.byPersona[id]);
      if (!p) return null;
      byPersona[id] = p;
    }
    const s = isObject(data.settings) ? data.settings : {};
    const settings = {
      contrast: s.contrast === true,
      largeText: s.largeText === true,
      simulateOffline: s.simulateOffline === true,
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
  } catch {
    /* brak miejsca albo blokada: aplikacja działa dalej w pamięci */
  }
}
