import { useId, useState } from 'react';
import type { ChoiceStep as Def } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter, usePendingAnswer } from './StepFrame';

export function ChoiceStep({ def, answer, onAnswer, onDefer }: StepProps<Def>) {
  const { now } = useApp();
  const t = useT();
  const labelId = useId();
  // Bez tłumaczenia (np. adres urzędu) tekst zostaje po polsku i tak go oznaczamy dla czytnika.
  const pl = (s: string) => (t.lang !== 'pl' && t(s) === s ? 'pl' : undefined);
  const [selected, setSelected] = useState<string | null>(answer?.kind === 'choice' ? answer.optionId : null);
  usePendingAnswer(selected ? { kind: 'choice', optionId: selected } : null);
  return (
    <>
      <StepBody>
        <span id={labelId} className="sr-only" lang={pl(def.question)}>{t(def.question)}</span>
        <div className="n-grp choice" role="radiogroup" aria-labelledby={labelId}>
          {def.options.map((o) => {
            const on = selected === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={`n-r opt${on ? ' on' : ''}${o.defer ? ' defer' : ''}`}
                onClick={() => (o.defer ? onDefer() : setSelected(o.id))}
              >
                <span className="radio" aria-hidden="true" />
                <span className="tx">
                  <b lang={pl(o.title)}>{fillTemplate(t(o.title), now, t.lang)}</b>
                  {o.meta ? <small lang={pl(o.meta)}>{t(o.meta)}</small> : null}
                </span>
              </button>
            );
          })}
        </div>
        {def.note ? <p className="n-note">{t(def.note)}</p> : null}
      </StepBody>
      <StepFooter>
        <Button disabled={!selected} onClick={() => selected && onAnswer({ kind: 'choice', optionId: selected })}>{t(def.cta)}</Button>
      </StepFooter>
    </>
  );
}
