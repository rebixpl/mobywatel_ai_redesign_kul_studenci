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
          <span className={s.state === 'now' ? 'n-dot awaiting-delivery' : 'n-dot'} aria-hidden="true">
            {s.state === 'done' && <Icon name="check" />}
            {s.state === 'now' && (
              <svg className="delivery-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" focusable="false">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 12 8.6 9.8" />
                <path className="minute-hand" d="M12 12V5.8" />
                <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
              </svg>
            )}
          </span>
          <b>{s.label}</b>
          <span className="sr-only">, {t(STAGE_TEXT[s.state])}</span>
          {s.note ? <small>{s.note}</small> : null}
          {s.action ? <div className="n-tl-act">{s.action}</div> : null}
        </li>
      ))}
    </ol>
  );
}
