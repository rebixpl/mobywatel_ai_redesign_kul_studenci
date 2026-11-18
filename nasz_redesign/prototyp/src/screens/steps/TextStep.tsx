import { useId, useState } from 'react';
import type { Answer, TextStep as Def } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter, usePendingAnswer } from './StepFrame';

export function TextStep({ def, answer, answers, onAnswer }: StepProps<Def>) {
  const { now } = useApp();
  const t = useT();
  const fieldId = useId();
  // Niezmieniony szkic zapisujemy jako szablon: daty liczą się od dnia, w którym sprawa jest otwarta.
  const template = def.draft(answers);
  const draft = fillTemplate(template, now);
  const own = answer?.kind === 'text' && answer.edited ? answer.value : null;
  const shown = own ?? draft;
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(shown);
  const typed = (): Answer => (value.trim() === draft.trim()
    ? { kind: 'text', value: template, edited: false }
    : { kind: 'text', value: value.trim(), edited: true });
  usePendingAnswer(editing && value.trim() !== '' ? typed() : null);

  if (editing) {
    return (
      <>
        <StepBody>
          <div className="text-edit">
            <label htmlFor={fieldId}>{t('Treść odpowiedzi')}</label>
            <textarea id={fieldId} value={value} maxLength={def.maxLength} rows={8}
              onChange={(e) => setValue(e.target.value)} />
            <p className="text-count" aria-live="polite">{value.length}/{def.maxLength}</p>
          </div>
        </StepBody>
        <StepFooter>
          <Button disabled={value.trim() === ''}
            onClick={() => onAnswer(typed())}>
            {t('Zapisz treść')}
          </Button>
          <Button variant="secondary" onClick={() => setValue(draft)}>{t('Przywróć szkic')}</Button>
        </StepFooter>
      </>
    );
  }

  return (
    <>
      <StepBody>
        <figure className="draft">
          <figcaption>{t(own ? 'Twoja treść' : 'Szkic asystenta')}</figcaption>
          <p lang="pl">{shown}</p>
        </figure>
      </StepBody>
      <StepFooter>
        <Button onClick={() => onAnswer(own !== null ? { kind: 'text', value: own, edited: true } : { kind: 'text', value: template, edited: false })}>{t(def.keep)}</Button>
        <Button variant="secondary" onClick={() => { setValue(shown); setEditing(true); }}>{t(def.edit)}</Button>
      </StepFooter>
    </>
  );
}
