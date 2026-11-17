import { useEffect, useRef } from 'react';
import { reviewRows } from '../../domain/caseSelectors';
import { useApp, useCase } from '../../state/AppProvider';

/** Sprawdzenie przed wysłaniem (rozbudowane w Zadaniu 11). */
export function ReviewStep({ caseId }: { caseId: string }) {
  const { persona, now } = useApp();
  const { def, state } = useCase(caseId);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const main = ref.current?.closest('main');
    if (main) main.scrollTop = 0;
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="n-pad">
      <h1 className="n-h2" ref={ref} tabIndex={-1}>Sprawdź przed wysłaniem</h1>
      <div className="n-grp">
        {reviewRows(def, state, persona, now).map((r) => (
          <div className="n-r n-kv" key={r.label}>
            <span className="tx"><small>{r.label}, {r.source}</small><b>{r.value}</b></span>
          </div>
        ))}
      </div>
    </div>
  );
}
