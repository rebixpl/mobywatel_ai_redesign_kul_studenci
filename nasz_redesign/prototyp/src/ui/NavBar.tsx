import type { ReactNode } from 'react';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

export function NavBar(p: { title: string; onBack?: () => void; onClose?: () => void; trailing?: ReactNode }) {
  const t = useT();
  return (
    <div className="n-nav">
      {p.onBack ? (
        <button type="button" className="n-circ glass" aria-label={t('Wstecz')} onClick={p.onBack}>
          <Icon name="back" />
        </button>
      ) : p.onClose ? (
        <button type="button" className="n-circ glass" aria-label={t('Zamknij')} onClick={p.onClose}>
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
