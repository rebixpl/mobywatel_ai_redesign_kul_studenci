import type { ReactNode } from 'react';
import { Icon } from './Icon';

export function NavBar(p: { title: string; onBack?: () => void; onClose?: () => void; trailing?: ReactNode }) {
  return (
    <div className="n-nav">
      {p.onBack ? (
        <button type="button" className="n-circ glass" aria-label="Wstecz" onClick={p.onBack}>
          <Icon name="back" />
        </button>
      ) : p.onClose ? (
        <button type="button" className="n-circ glass" aria-label="Zamknij" onClick={p.onClose}>
          <Icon name="close" />
        </button>
      ) : (
        <span />
      )}
      <p className="n-nav-title">{p.title}</p>
      <span className="n-nav-trail">{p.trailing}</span>
    </div>
  );
}
