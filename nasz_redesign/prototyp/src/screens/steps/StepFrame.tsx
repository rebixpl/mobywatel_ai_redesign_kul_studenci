import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

/** Wspólne części ramy kroku: nagłówek i linki nad treścią, „Zapisz i wyjdź" pod przyciskami. */
export const StepFrameContext = createContext<{ head: ReactNode; links: ReactNode; foot: ReactNode }>({
  head: null, links: null, foot: null,
});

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
  const { foot } = useContext(StepFrameContext);
  return (
    <>
      <div className="grow" />
      <div className="n-end">
        {children}
        {foot}
      </div>
    </>
  );
}
