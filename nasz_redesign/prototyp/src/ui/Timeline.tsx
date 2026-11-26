import type { ReactNode } from 'react';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';
import { STAGE_TEXT } from './stageText';

export function Timeline(p: {
  stages: { label: string; note?: ReactNode; state: 'done' | 'now' | 'todo'; action?: ReactNode }[];
}) {
  const t = useT();
  return (
    <ol className="n-tl">
      {p.stages.map((s, i) => (
        <li key={i} className={s.state} aria-current={s.state === 'now' ? 'step' : undefined}>
          <span className="n-dot" aria-hidden="true">{s.state === 'done' ? <Icon name="check" /> : null}</span>
          <b>{s.label}</b>
          <span className="sr-only">, {t(STAGE_TEXT[s.state])}</span>
          {s.note ? <small>{s.note}</small> : null}
          {s.action ? <div className="n-tl-act">{s.action}</div> : null}
        </li>
      ))}
    </ol>
  );
}
