import type { ReactNode } from 'react';
import { Icon } from './Icon';

export function Callout(p: { kind: 'info' | 'warn'; children: ReactNode }) {
  if (p.kind === 'warn') return <div className="n-warn">{p.children}</div>;
  return (
    <div className="n-info">
      <Icon name="info" />
      <div>{p.children}</div>
    </div>
  );
}
