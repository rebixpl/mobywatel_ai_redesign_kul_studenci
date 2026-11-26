import type { Lang } from '../i18n';
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Dispatch, ReactNode } from 'react';
import { CASES } from '../domain/cases';
import { initialCaseState } from '../domain/caseEngine';
import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { CaseAction, CaseDef, CaseState, Letter, Persona, PersonaId } from '../domain/types';
import { caseDone } from '../domain/caseSelectors';
import { safeLocalStorage } from '../lib/storage';
import { appReducer, initialAppState } from './appReducer';
import { STORAGE_KEY, loadState, saveState } from './persistence';
import type { AppAction, AppState, PersonaState } from './types';

/**
 * Ostrzeżenie dokumentu, które bierze się z jego sprawy (punkty z niezapłaconego mandatu), gaśnie po wysłaniu sprawy:
 * dokument wychodzi z „Wymaga uwagi”, a tekst (np. „3 z 20 punktów”) zostaje, bo zapłata punktów nie kasuje.
 * Alarm zostaje (dowód Ewy traci ważność, dopóki nie odbierze nowego).
 */
export function withCaseProgress(persona: Persona, cases: Partial<Record<string, CaseState>>): Persona {
  const done = (id: string) => cases[id]?.status === 'sent' || cases[id]?.status === 'delivered';
  const ready = (l: Letter) => !l.afterCase || caseDone(cases[l.afterCase], l.afterCaseIf);
  const pending = persona.inbox.some((l) => !ready(l));
  if (!pending && !persona.documents.some((d) => d.status.tone === 'warn' && d.relatedCaseIds.some(done))) return persona;
  return {
    ...persona,
    documents: persona.documents.map((d) => (d.status.tone === 'warn' && d.relatedCaseIds.some(done)
      ? { ...d, status: { ...d.status, tone: 'ok' } } : d)),
    inbox: persona.inbox.filter(ready),
  };
}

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
  const [storage] = useState<Storage | null>(() => (props.storage !== undefined ? props.storage : safeLocalStorage()));

  const [state, dispatch] = useReducer(appReducer, undefined, () => {
    const loaded = loadState(storage) ?? initialAppState();
    const personaId = props.initialPersona ?? personaFromUrl() ?? loaded.personaId;
    return personaId === loaded.personaId ? loaded : { ...loaded, personaId };
  });

  // Zapis tylko przy zmianie danych, nie nawigacji. Dane z drugiej karty nie wracają do niej echem.
  const fromOtherTab = useRef(false);
  useEffect(() => {
    if (fromOtherTab.current) {
      fromOtherTab.current = false;
      return;
    }
    saveState(storage, state);
    // `state` bez nawigacji to dokładnie te trzy pola; zmiana samej nawigacji nie zapisuje.
  }, [storage, state.byPersona, state.settings, state.personaId]);

  // Druga karta zapisała dane osób: ta karta je przejmuje, zostaje przy swojej osobie i ekranie.
  useEffect(() => {
    if (!storage) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const loaded = loadState(storage);
      if (!loaded) return;
      fromOtherTab.current = true;
      dispatch({ type: 'syncFromOtherTab', byPersona: loaded.byPersona, settings: loaded.settings });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [storage]);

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

  // Historia przeglądarki idzie za głębokością nawigacji (ekrany + arkusz): wpis `{ sdz, sid }` na poziom.
  // Wstecz przeglądarki zdejmuje poziomy, Dalej jest cofane, a zejście w aplikacji zjada własne wpisy.
  const depth = state.nav.stack.length + (state.nav.sheet ? 1 : 0);
  const sid = useState(() => Math.random().toString(36).slice(2))[0];
  const pos = useRef(0); // poziom wpisu, na którym według aplikacji stoi przeglądarka

  useEffect(() => {
    if (!canUseHistory()) return;
    try {
      const prev: unknown = window.history.state;
      window.history.replaceState({ ...(typeof prev === 'object' ? prev : null), sdz: 0, sid }, '');
    } catch { /* bez historii */ }
    pos.current = 0;
    const onPop = (e: PopStateEvent) => {
      const s = (typeof e.state === 'object' && e.state !== null ? e.state : {}) as { sdz?: unknown; sid?: unknown };
      // Wpis sprzed odświeżenia (inna sesja; nawigacja się nie zapisuje, więc jego ekranu już nie ma):
      // przechodzimy o jeden wpis dalej, aż do zwykłej strony. Wstecz nie trafia więc w puste wpisy,
      // a z ekranu głównego wychodzi z aplikacji. Nigdy nie skaczemy o kilka wpisów w ciemno.
      if (typeof s.sid === 'string' && s.sid !== sid) {
        try { window.history.back(); } catch { /* bez historii */ }
        return;
      }
      const target = typeof s.sdz === 'number' ? s.sdz : 0;
      if (target < pos.current) {
        const steps = pos.current - target;
        pos.current = target;
        for (let i = 0; i < steps; i++) dispatch({ type: 'pop' });
      } else if (target > pos.current) {
        // Dalej prowadzi do ekranu, którego już nie ma: przeglądarka wraca tam, gdzie jest aplikacja.
        try { window.history.go(pos.current - target); } catch { /* bez historii */ }
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [sid]);

  useEffect(() => {
    if (!canUseHistory() || depth === pos.current) return;
    try {
      if (depth > pos.current) {
        for (let d = pos.current + 1; d <= depth; d++) window.history.pushState({ sdz: d, sid }, '');
      } else {
        window.history.go(depth - pos.current);
      }
    } catch { /* bez historii */ }
    pos.current = depth;
  }, [depth, sid]);

  // Co pełną minutę nowy render: zegar na pasku i godziny w historii idą, choć nikt nie klika. Z `props.now` (testy) czas stoi.
  const [, setMinute] = useState(0);
  useEffect(() => {
    if (props.now) return;
    let timer = window.setTimeout(function tick() {
      setMinute((m) => m + 1);
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000));
    }, 60_000 - (Date.now() % 60_000));
    return () => window.clearTimeout(timer);
  }, [props.now]);
  const now = (props.now ?? (() => new Date()))();
  const personaState = state.byPersona[state.personaId];
  const persona = useMemo(() => withCaseProgress(PERSONAS[state.personaId], personaState.cases), [state.personaId, personaState.cases]);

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

/** Bieżący język; poza AppProvider (np. w testach pojedynczych komponentów) polski. */
export function useLang(): Lang {
  return useContext(AppContext)?.state.settings.lang ?? 'pl';
}

export function useCase(caseId: string): { def: CaseDef; state: CaseState; send: (a: CaseAction) => void } {
  const { personaState, dispatch } = useApp();
  const def = CASES[caseId];
  if (!def) throw new Error(`Nieznana sprawa: ${caseId}`);
  const state = personaState.cases[caseId] ?? initialCaseState(def);
  const send = useCallback((action: CaseAction) => dispatch({ type: 'case', caseId, action }), [dispatch, caseId]);
  return { def, state, send };
}
