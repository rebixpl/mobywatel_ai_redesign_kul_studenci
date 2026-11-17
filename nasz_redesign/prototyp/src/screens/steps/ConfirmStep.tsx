import type { ConfirmStep as Def } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter } from './StepFrame';

export function ConfirmStep({ def, onAnswer }: StepProps<Def>) {
  const { now } = useApp();
  return (
    <>
      <StepBody>
        <div className="n-grp">
          {def.facts.map((f) => (
            <div className="n-r n-kv" key={f.label}>
              <span className="tx"><small>{f.label}</small><b>{fillTemplate(f.value, now)}</b></span>
            </div>
          ))}
        </div>
      </StepBody>
      <StepFooter>
        <Button onClick={() => onAnswer({ kind: 'confirm', value: true })}>{def.yes}</Button>
        <Button variant="secondary" onClick={() => onAnswer({ kind: 'confirm', value: false })}>{def.no}</Button>
      </StepFooter>
    </>
  );
}
