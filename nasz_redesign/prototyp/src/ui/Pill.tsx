import type { ReactNode } from 'react';

export function Pill(p: { children: ReactNode; onClick: () => void; pressed?: boolean; describedBy?: string }) {
  return (
    <button type="button" className="n-pill" onClick={p.onClick} aria-pressed={p.pressed} aria-describedby={p.describedBy}>
      {p.children}
    </button>
  );
}
