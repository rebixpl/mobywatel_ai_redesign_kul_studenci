/** Czas symulowanej wysyłki. */
export const SEND_DELAY_MS = 900;

/** "ED-2026-4471": prefiks, rok z `now`, cztery cyfry. */
export function makeReference(prefix: string, now: Date, rand: () => number): string {
  return `${prefix}-${now.getFullYear()}-${1000 + Math.floor(rand() * 9000)}`;
}

export function makeId(rand: () => number): string {
  const part = () => Math.floor(rand() * 36 ** 6).toString(36).padStart(6, '0');
  return `${part()}${part()}`;
}

// ——— symulowana wysyłka ———

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp, useCase } from './AppProvider';
import { SERVICES } from '../domain/services';

/**
 * Wysyłka i sprawdzenie statusu z opóźnieniem. Brak połączenia czytany w chwili końca opóźnienia.
 * Odmontowanie w trakcie opóźnienia anuluje czynność (sprawa zostaje szkicem).
 */
export function useSubmitCase(caseId: string): { sending: boolean; submit: () => void; check: () => void; checking: boolean } {
  const { state, now } = useApp();
  const { def, send } = useCase(caseId);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);
  const live = useRef({ settings: state.settings, now, send, def });
  live.current = { settings: state.settings, now, send, def };

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const submit = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    timer.current = setTimeout(() => {
      const { settings, now: at, send: dispatchCase, def: d } = live.current;
      busy.current = false;
      timer.current = null;
      setSending(false);
      dispatchCase({
        type: 'submit',
        at: at.toISOString(),
        online: !settings.simulateOffline,
        submissionId: makeId(Math.random),
        reference: makeReference(d.refPrefix, at, Math.random),
      });
    }, SEND_DELAY_MS);
  }, []);

  const check = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setChecking(true);
    timer.current = setTimeout(() => {
      const { settings, now: at, send: dispatchCase } = live.current;
      busy.current = false;
      timer.current = null;
      setChecking(false);
      dispatchCase({ type: 'checkStatus', at: at.toISOString(), online: !settings.simulateOffline });
    }, SEND_DELAY_MS);
  }, []);

  return { sending, submit, check, checking };
}

/** Otwiera usługę: sprawę bieżącej osoby, jeśli usługa ją ma, inaczej ekran usługi. */
export function useOpenService(): (serviceId: string) => void {
  const { persona, dispatch } = useApp();
  return useCallback((serviceId: string) => {
    const service = SERVICES.find((s) => s.id === serviceId);
    if (service?.caseIds.includes(persona.heroCaseId)) {
      dispatch({ type: 'push', screen: { name: 'case', caseId: persona.heroCaseId } });
    } else {
      dispatch({ type: 'push', screen: { name: 'service', serviceId } });
    }
  }, [persona.heroCaseId, dispatch]);
}
