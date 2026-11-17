import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import type { Dispatch, ReactNode } from 'react';
import { CASES } from '../domain/cases';
import { initialCaseState } from '../domain/caseEngine';
import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { CaseAction, CaseDef, CaseState, Persona, PersonaId } from '../domain/types';
import { safeLocalStorage } from '../lib/storage';
import { appReducer, initialAppState } from './appReducer';
import { loadState, saveState } from './persistence';
import type { AppAction, AppState, PersonaState } from './types';

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  persona: Persona;
  personaState: PersonaState;
  now: Date;
}

const AppContext = createContext<AppContextValue | null>(null);

function personaFromUrl(): PersonaId | null {
  try {
    const value = new URLSearchParams(window.location.search).get('osoba');
    return value && (PERSONA_ORDER as string[]).includes(value) ? (value as PersonaId) : null;
  } catch {
    return null;
  }
}

function canUseHistory(): boolean {
  return typeof window !== 'undefined' && typeof window.history?.pushState === 'function';
}

export function AppProvider(props: {
  children: ReactNode;
  now?: () => Date;
  storage?: Storage | null;
  initialPersona?: PersonaId;
}) {
  const storageRef = useRef<Storage | null>(props.storage !== undefined ? props.storage : safeLocalStorage());
  const storage = storageRef.current;

  const [state, rawDispatch] = useReducer(appReducer, undefined, () => {
    const loaded = loadState(storage) ?? initialAppState();
    const personaId = props.initialPersona ?? personaFromUrl() ?? loaded.personaId;
    return personaId === loaded.personaId ? loaded : { ...loaded, personaId };
  });

  useEffect(() => {
    saveState(storage, state);
  }, [storage, state]);

  // Adres z ?osoba= idzie za wyborem osoby, żeby odświeżenie nie wracało do poprzedniej.
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const inUrl = url.searchParams.get('osoba');
      if (inUrl !== null && inUrl !== state.personaId) {
        url.searchParams.set('osoba', state.personaId);
        window.history.replaceState(window.history.state, '', url);
      }
    } catch { /* bez adresu */ }
  }, [state.personaId]);

  // Przycisk wstecz przeglądarki zamyka arkusz albo zdejmuje ekran.
  const dispatch = useCallback<Dispatch<AppAction>>((action) => {
    if ((action.type === 'push' || action.type === 'openSheet') && canUseHistory()) {
      try { window.history.pushState({ sdz: true }, ''); } catch { /* bez historii */ }
    }
    rawDispatch(action);
  }, []);

  useEffect(() => {
    const onPop = () => rawDispatch({ type: 'pop' });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const now = (props.now ?? (() => new Date()))();
  const persona = PERSONAS[state.personaId];
  const personaState = state.byPersona[state.personaId];

  const value = useMemo<AppContextValue>(
    () => ({ state, dispatch, persona, personaState, now }),
    // `now` zmienia się przy każdym renderze dostawcy; wartość liczy się z jego czasu.
    [state, dispatch, persona, personaState, now.getTime()],
  );

  return <AppContext.Provider value={value}>{props.children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp poza AppProvider');
  return ctx;
}

export function useCase(caseId: string): { def: CaseDef; state: CaseState; send: (a: CaseAction) => void } {
  const { personaState, dispatch } = useApp();
  const def = CASES[caseId];
  if (!def) throw new Error(`Nieznana sprawa: ${caseId}`);
  const state = personaState.cases[caseId] ?? initialCaseState(def);
  const send = useCallback((action: CaseAction) => dispatch({ type: 'case', caseId, action }), [dispatch, caseId]);
  return { def, state, send };
}
