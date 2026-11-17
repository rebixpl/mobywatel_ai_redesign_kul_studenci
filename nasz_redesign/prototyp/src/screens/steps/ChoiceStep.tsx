import { useId, useState } from 'react';
import type { ChoiceStep as Def } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter, usePendingAnswer } from './StepFrame';

export function ChoiceStep({ def, answer, onAnswer, onDefer }: StepProps<Def>) {
  const { now } = useApp();
  const labelId = useId();
  const [selected, setSelected] = useState<string | null>(answer?.kind === 'choice' ? answer.optionId : null);
  usePendingAnswer(selected ? { kind: 'choice', optionId: selected } : null);
  return (
    <>
      <StepBody>
        <span id={labelId} className="sr-only">{def.question}</span>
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
                  <b>{fillTemplate(o.title, now)}</b>
                  {o.meta ? <small>{o.meta}</small> : null}
                </span>
              </button>
            );
          })}
        </div>
        {def.note ? <p className="n-note">{def.note}</p> : null}
      </StepBody>
      <StepFooter>
        <Button disabled={!selected} onClick={() => selected && onAnswer({ kind: 'choice', optionId: selected })}>{def.cta}</Button>
      </StepFooter>
    </>
  );
}
