import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { Answer, TextStep as Def } from '../../domain/types';
import { replyText } from '../../domain/cases/helpers';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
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
  const shown = replyText(def, answers, now, answer);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(shown);
  const typed = (): Answer => (value.trim() === draft.trim()
    ? { kind: 'text', value: template, edited: false }
    : { kind: 'text', value: value.trim(), edited: true });
  usePendingAnswer(editing && value.trim() !== '' ? typed() : null);
  // Pole rośnie z tekstem, więc edycja wygląda jak to samo pismo, tylko z kursorem.
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [editing, value]);
  const startEditing = () => {
    setValue(shown);
    setEditing(true);
    requestAnimationFrame(() => {
      const el = field.current;
      el?.focus();
      el?.setSelectionRange(el.value.length, el.value.length);
    });
  };

  if (editing) {
    const changed = value.trim() !== draft.trim();
    return (
      <>
        <StepBody>
          <div className="draft editing">
            <label htmlFor={fieldId} className="draft-cap">{t('Treść odpowiedzi')}</label>
            <textarea id={fieldId} ref={field} lang="pl" value={value} maxLength={def.maxLength} rows={4}
              onChange={(e) => setValue(e.target.value)} />
            {/* Licznik dopiero przy końcu limitu: wcześniej to tylko szum. */}
            {value.length > def.maxLength * 0.8
              ? <p className="text-count" aria-live="polite">{value.length}/{def.maxLength}</p> : null}
          </div>
        </StepBody>
        <StepFooter>
          <Button disabled={value.trim() === ''}
            onClick={() => onAnswer(typed())}>
            {t('Zapisz treść')}
          </Button>
          {changed
            ? <Button variant="secondary" onClick={() => setValue(draft)}>{t('Przywróć szkic')}</Button>
            : <Button variant="secondary" onClick={() => setEditing(false)}>{t('Anuluj')}</Button>}
        </StepFooter>
      </>
    );
  }

  return (
    <>
      <StepBody>
        <figure className="draft">
          <figcaption className={own ? 'draft-cap' : 'ai-who'}>{own ? null : <Icon name="spark" />}{t(own ? 'Twoja treść' : 'Szkic asystenta')}</figcaption>
          <p lang="pl">{shown}</p>
        </figure>
      </StepBody>
      <StepFooter>
        <Button onClick={() => onAnswer(own !== null ? { kind: 'text', value: own, edited: true } : { kind: 'text', value: template, edited: false })}>{t(def.keep)}</Button>
        <Button variant="secondary" onClick={startEditing}>{t(def.edit)}</Button>
      </StepFooter>
    </>
  );
}
