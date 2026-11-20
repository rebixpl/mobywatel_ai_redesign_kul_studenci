import type { ReactNode } from 'react';
import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/** Karta dokumentu z gradientem rodzaju. Karta z tyłu stosu jest przyciskiem. */
export function DocCard(p: { doc: DocumentDef; front: boolean; onClick?: () => void; children?: ReactNode; statusText?: string }) {
  const t = useT();
  const status = p.statusText ?? p.doc.status.text;
  const head = (
    <span className="n-ctop">
      <span className="n-ctitle">{t(p.doc.title)}</span>
      {/* Z tyłu stosu ważny dokument ma sam znak ✓: długa data ucinała nazwę („Karta Dużej Rodzi…”). */}
      {!p.front && p.doc.status.tone === 'ok'
        ? <span className="n-chip ok icon"><Icon name="check" /><span className="sr-only">{status}</span></span>
        : <span className={`n-chip ${p.doc.status.tone}`}>{status}</span>}
    </span>
  );
  if (!p.front) {
    return (
      <button type="button" className="n-card back" data-kind={p.doc.kind} data-doc={p.doc.id} onClick={p.onClick}>
        {head}
      </button>
    );
  }
  return (
    <div className="n-card front" data-kind={p.doc.kind} data-doc={p.doc.id}>
      {head}
      {p.children}
    </div>
  );
}
