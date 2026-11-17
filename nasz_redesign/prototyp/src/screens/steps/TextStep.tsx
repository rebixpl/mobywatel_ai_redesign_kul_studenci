import { useId, useState } from 'react';
import type { TextStep as Def } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter, usePendingAnswer } from './StepFrame';

export function TextStep({ def, answer, answers, onAnswer }: StepProps<Def>) {
  const { now } = useApp();
  const fieldId = useId();
  const draft = fillTemplate(def.draft(answers), now);
  const own = answer?.kind === 'text' && answer.edited ? answer.value : null;
  const shown = own ?? draft;
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(shown);
  usePendingAnswer(editing && value.trim() !== '' ? { kind: 'text', value: value.trim(), edited: value.trim() !== draft.trim() } : null);

  if (editing) {
    return (
      <>
        <StepBody>
          <div className="text-edit">
            <label htmlFor={fieldId}>Treść odpowiedzi</label>
            <textarea id={fieldId} value={value} maxLength={def.maxLength} rows={8}
              onChange={(e) => setValue(e.target.value)} />
            <p className="text-count" aria-live="polite">{value.length}/{def.maxLength}</p>
          </div>
        </StepBody>
        <StepFooter>
          <Button disabled={value.trim() === ''}
            onClick={() => onAnswer({ kind: 'text', value: value.trim(), edited: value.trim() !== draft.trim() })}>
            Zapisz treść
          </Button>
          <Button variant="secondary" onClick={() => setValue(draft)}>Przywróć szkic</Button>
        </StepFooter>
      </>
    );
  }

  return (
    <>
      <StepBody>
        <figure className="draft">
          <figcaption>{own ? 'Twoja treść' : 'Szkic asystenta'}</figcaption>
          <p>{shown}</p>
        </figure>
      </StepBody>
      <StepFooter>
        <Button onClick={() => onAnswer({ kind: 'text', value: shown, edited: own !== null })}>{def.keep}</Button>
        <Button variant="secondary" onClick={() => { setValue(shown); setEditing(true); }}>{def.edit}</Button>
      </StepFooter>
    </>
  );
}
