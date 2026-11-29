import type { ConfirmStep as Def } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { keepHyphen } from '../../lib/text';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter } from './StepFrame';
import { Group } from '../../ui/Group';
import { InfoRow } from '../../ui/InfoRow';

export function ConfirmStep({ def, onAnswer }: StepProps<Def>) {
  const { now } = useApp();
  const t = useT();
  return (
    <>
      <StepBody>
        <Group className="facts" lang={t.lang}>
          {def.facts.map((f) => <InfoRow key={f.label} label={t(f.label)} value={keepHyphen(fillTemplate(t(f.value), now, t.lang))} />)}
        </Group>
      </StepBody>
      <StepFooter>
        <Button onClick={() => onAnswer({ kind: 'confirm', value: true })}>{t(def.yes)}</Button>
        <Button variant="tint" onClick={() => onAnswer({ kind: 'confirm', value: false })}>{t(def.no)}</Button>
      </StepFooter>
    </>
  );
}
