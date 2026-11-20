import type { ConfirmStep as Def } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { keepHyphen } from '../../lib/text';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter } from './StepFrame';

export function ConfirmStep({ def, onAnswer }: StepProps<Def>) {
  const { now } = useApp();
  const t = useT();
  return (
    <>
      <StepBody>
        <div className="n-grp facts" lang="pl">
          {def.facts.map((f) => (
            <div className="n-r n-kv" key={f.label}>
              <span className="tx"><small>{f.label}</small><b>{keepHyphen(fillTemplate(f.value, now))}</b></span>
            </div>
          ))}
        </div>
      </StepBody>
      <StepFooter>
        <Button onClick={() => onAnswer({ kind: 'confirm', value: true })}>{t(def.yes)}</Button>
        <Button variant="tint" onClick={() => onAnswer({ kind: 'confirm', value: false })}>{t(def.no)}</Button>
      </StepFooter>
    </>
  );
}
