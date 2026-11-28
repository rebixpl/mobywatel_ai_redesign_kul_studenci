import { useEffect, useId, useRef } from 'react';
import { reviewRows } from '../../domain/caseSelectors';
import { fillTemplate } from '../../lib/template';
import { keepHyphen } from '../../lib/text';
import { useApp, useCase } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { HoldButton } from '../../ui/HoldButton';
import { useT } from '../../i18n/useT';
import { Group } from '../../ui/Group';
import { InfoRow } from '../../ui/InfoRow';
import { Pill } from '../../ui/Pill';

/** Sprawdzenie przed wysłaniem: dane ze źródłami, skutek, potwierdzenie przytrzymaniem. */
export function ReviewStep(p: { caseId: string; onSubmit: () => void; onSaveLater: () => void }) {
  const { persona, now } = useApp();
  const { def, state, send } = useCase(p.caseId);
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  const baseId = useId();
  const retry = state.status === 'notSent';
  // Kwota zależna od odpowiedzi (np. forma zaświadczenia) wchodzi za {kwota}.
  const kwota = { kwota: def.amount?.(state.answers) ?? '' };

  useEffect(() => {
    const main = ref.current?.closest('main');
    if (main) main.scrollTop = 0;
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <div className="n-pad">
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t('Sprawdź przed wysłaniem')}</h1>
        {retry ? <Callout kind="info"><p>{t('Wysyłka nie dotarła do urzędu. Możesz wysłać ponownie.')}</p></Callout> : null}
        <Group className="facts">
          {reviewRows(def, state, persona, now, t.lang).map((r, i) => (
            <InfoRow key={r.label} labelId={`${baseId}-${i}`} label={`${r.label}, ${r.source}`} value={keepHyphen(r.value)} lang="pl"
              action={r.editStepId ? (
                <Pill describedBy={`${baseId}-${i}`} onClick={() => send({ type: 'edit', stepId: r.editStepId! })}>{t('Zmień')}</Pill>
              ) : null} />
          ))}
        </Group>
        <section className="review-effect">
          <h2>{t('Co się stanie:')}</h2>
          <p>{keepHyphen(fillTemplate(t(def.effect, kwota), now, t.lang))}</p>
        </section>
      </div>
      <div className="grow" />
      <div className="n-end review-actions">
        <HoldButton label={t(retry ? 'Wyślij ponownie' : def.confirmLabel, kwota)} holdLabel={t(def.holdLabel)} onConfirm={p.onSubmit} />
        <Button variant="secondary" onClick={p.onSaveLater}>{t('Zapisz i wróć później')}</Button>
      </div>
    </>
  );
}
