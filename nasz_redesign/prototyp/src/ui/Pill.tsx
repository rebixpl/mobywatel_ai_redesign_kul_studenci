import type { ReactNode } from 'react';

export function Pill(p: { children: ReactNode; onClick?: () => void; label?: string }) {
  if (!p.onClick) return <span className="n-pill">{p.children}</span>;
  return (
    <button type="button" className="n-pill" onClick={p.onClick} aria-label={p.label}>
      {p.children}
    </button>
  );
}
