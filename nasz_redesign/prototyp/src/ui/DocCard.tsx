import type { ReactNode } from 'react';
import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';

/** Karta dokumentu z gradientem rodzaju. Karta z tyłu stosu jest przyciskiem. */
export function DocCard(p: { doc: DocumentDef; front: boolean; onClick?: () => void; children?: ReactNode; statusText?: string }) {
  const t = useT();
  const status = p.statusText ?? p.doc.status.text;
  const head = (
    <span className="n-ctop">
      <span className="n-ctitle">{t(p.doc.title)}</span>
      <span className={`n-chip ${p.doc.status.tone}`}>{status}</span>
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
