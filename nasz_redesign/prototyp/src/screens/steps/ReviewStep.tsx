import { useEffect, useId, useRef } from 'react';
import { reviewRows } from '../../domain/caseSelectors';
import { fillTemplate } from '../../lib/template';
import { keepHyphen } from '../../lib/text';
import { useApp, useCase } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { HoldButton } from '../../ui/HoldButton';
import { useT } from '../../i18n/useT';

/** Sprawdzenie przed wysłaniem: dane ze źródłami, skutek, potwierdzenie przytrzymaniem. */
export function ReviewStep(p: { caseId: string; onSubmit: () => void; onSaveLater: () => void }) {
  const { persona, now } = useApp();
  const { def, state, send } = useCase(p.caseId);
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  const baseId = useId();
  const retry = state.status === 'notSent';

  useEffect(() => {
    const main = ref.current?.closest('main');
    if (main) main.scrollTop = 0;
    ref.current?.focus({ preventScroll: true });
  }, []);

  const sim = t(def.kind === 'payment'
    ? 'Symulacja. Żadne pieniądze nie zostaną pobrane.'
    : 'Symulacja. Podpis nie jest prawdziwy.');

  return (
    <>
      <div className="n-pad">
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t('Sprawdź przed wysłaniem')}</h1>
        {retry ? <Callout kind="info"><p>{t('Wysyłka nie dotarła do urzędu. Możesz wysłać ponownie.')}</p></Callout> : null}
        <div className="n-grp facts">
          {reviewRows(def, state, persona, now, t.lang).map((r, i) => (
            <div className="n-r n-kv" key={r.label}>
              <span className="tx">
                <small id={`${baseId}-${i}`}>{r.label}, {r.source}</small>
                <b lang="pl">{keepHyphen(r.value)}</b>
              </span>
              {r.editStepId ? (
                <button type="button" className="n-pill" aria-describedby={`${baseId}-${i}`}
                  onClick={() => send({ type: 'edit', stepId: r.editStepId! })}>
                  {t('Zmień')}
                </button>
              ) : null}
            </div>
          ))}
        </div>
        <Callout kind="warn"><p><b>{t('Co się stanie:')}</b> {keepHyphen(fillTemplate(t(def.effect), now, t.lang))}</p></Callout>
      </div>
      <div className="grow" />
      <div className="n-end">
        <HoldButton label={t(retry ? 'Wyślij ponownie' : def.confirmLabel)} holdLabel={t(def.holdLabel)} onConfirm={p.onSubmit} />
        <Button variant="secondary" onClick={p.onSaveLater}>{t('Zapisz i wróć później')}</Button>
        <p className="n-sim">{sim}</p>
      </div>
    </>
  );
}
