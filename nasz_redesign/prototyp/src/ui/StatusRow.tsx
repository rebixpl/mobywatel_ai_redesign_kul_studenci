import type { Ref } from 'react';
import type { Tone } from '../domain/types';
import { Icon } from './Icon';

export function StatusRow(p: { tone: Tone; title: string; subtitle?: string; titleRef?: Ref<HTMLParagraphElement> }) {
  return (
    <div className={`n-status ${p.tone}`}>
      <span className="n-okc" aria-hidden="true"><Icon name={p.tone === 'ok' ? 'check' : 'info'} /></span>
      <span>
        <b ref={p.titleRef} tabIndex={-1}>{p.title}</b>
        {p.subtitle ? <small>{p.subtitle}</small> : null}
      </span>
    </div>
  );
}
