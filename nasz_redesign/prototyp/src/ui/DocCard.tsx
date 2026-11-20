import type { CSSProperties, ReactNode } from 'react';
import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/**
 * Karta dokumentu z gradientem rodzaju. Ma zawsze pełną treść; z tyłu stosu widać tylko pasek z nazwą,
 * który jest przyciskiem, a reszta jest wyłączona (inert). `slot` to miejsce w stosie, licząc od góry (bez niego karta stoi sama).
 */
export function DocCard(p: {
  doc: DocumentDef; front: boolean; slot?: number; onClick?: () => void; children?: ReactNode; statusText?: string;
}) {
  const t = useT();
  const status = p.statusText ?? p.doc.status.text;
  const chip = !p.front && p.doc.status.tone === 'ok'
    // Z tyłu stosu ważny dokument ma sam znak ✓: długa data ucinała nazwę („Karta Dużej Rodzi…”).
    ? <span className="n-chip ok icon"><Icon name="check" /><span className="sr-only">{status}</span></span>
    : <span className={`n-chip ${p.doc.status.tone}`}>{status}</span>;
  const head = <><span className="n-ctitle">{t(p.doc.title)}</span>{chip}</>;
  return (
    <div className={`n-card ${p.front ? 'front' : 'back'}`} data-kind={p.doc.kind} data-doc={p.doc.id}
      style={p.slot === undefined ? undefined : { '--i': p.slot, zIndex: p.slot } as CSSProperties}>
      {p.front
        ? <span className="n-ctop">{head}</span>
        : <button type="button" className="n-ctop" onClick={p.onClick}>{head}</button>}
      <div className="n-cbody" {...(p.front ? {} : { inert: '', 'aria-hidden': true })}>{p.children}</div>
    </div>
  );
}
