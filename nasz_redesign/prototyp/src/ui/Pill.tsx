import type { ReactNode } from 'react';

export function Pill(p: { children: ReactNode; onClick?: () => void; label?: string; pressed?: boolean; describedBy?: string }) {
  if (!p.onClick) return <span className="n-pill">{p.children}</span>;
  return (
    <button type="button" className="n-pill" onClick={p.onClick} aria-label={p.label} aria-pressed={p.pressed} aria-describedby={p.describedBy}>
      {p.children}
    </button>
  );
}
