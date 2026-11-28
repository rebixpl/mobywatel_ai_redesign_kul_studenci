import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Answer } from '../../domain/types';

/** Wspólne części ramy kroku: nagłówek i linki kroku. */
export const StepFrameContext = createContext<{
  head: ReactNode; links: ReactNode;
  /** Krok zgłasza odpowiedź widoczną na ekranie, ale jeszcze niezatwierdzoną (dla „Zapisz i wyjdź"). */
  setPending?: (answer: Answer | null) => void;
}>({ head: null, links: null });

/** Zgłasza bieżącą niezatwierdzoną odpowiedź kroku po każdym renderze. */
export function usePendingAnswer(answer: Answer | null): void {
  const { setPending } = useContext(StepFrameContext);
  useEffect(() => { setPending?.(answer); });
}

export function StepBody({ children }: { children: ReactNode }) {
  const { head, links } = useContext(StepFrameContext);
  return (
    <div className="n-pad step-body">
      {head}
      {children}
      {links}
    </div>
  );
}

export function StepFooter({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="grow" />
      <div className="n-end">
        {children}
      </div>
    </>
  );
}
