import type { ReactNode } from 'react';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/** `large`: tytuł ekranu jako duży nagłówek obok przycisku wstecz (ekrany bez własnego nagłówka niżej). */
export function NavBar(p: { title: string; large?: boolean; onBack?: () => void; onClose?: () => void; trailing?: ReactNode }) {
  const t = useT();
  return (
    <div className={p.large ? 'n-nav big' : 'n-nav'}>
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
      {p.large ? <><h1 className="n-lt" tabIndex={-1}>{p.title}</h1>{p.trailing ? <span className="n-nav-trail">{p.trailing}</span> : null}</> : (
        <>
          <p className="n-nav-title">{p.title}</p>
          <span className="n-nav-trail">{p.trailing}</span>
        </>
      )}
    </div>
  );
}
