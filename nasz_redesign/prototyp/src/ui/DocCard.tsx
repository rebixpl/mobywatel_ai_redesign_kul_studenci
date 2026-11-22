import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import type { DocKind, DocumentDef, IconName } from '../domain/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/** Ikona rodzaju dokumentu: znaczek w rogu karty (zamiast godła i logo urzędów) i wiersze list. */
export const DOC_ICON: Record<DocKind, IconName> = { mdowod: 'id', 'prawo-jazdy': 'wheel', kdr: 'fam', pojazd: 'car', legitymacja: 'cap' };

/**
 * Karta dokumentu z gradientem rodzaju. Ma zawsze pełną treść; z tyłu stosu widać tylko pasek z nazwą,
 * który jest przyciskiem, a reszta jest wyłączona (inert). `slot` to miejsce w stosie, licząc od góry (bez niego karta stoi sama).
 */
export function DocCard(p: {
  doc: DocumentDef; front: boolean; slot?: number; onSelect?: () => void; onOpen?: () => void; children?: ReactNode; statusText?: string;
  /** Jasna karta na ekranie dokumentu (jak w mObywatelu); status jest tam w wierszu pod kartą. */
  face?: boolean;
}) {
  const t = useT();
  const status = p.statusText ?? p.doc.status.text;
  const ok = p.doc.status.tone === 'ok';
  // Na pasku: nazwa i znaczek rodzaju; status obok nazwy ucinał ją („P…”). Na wierzchu status jest w treści karty.
  // Z tyłu stosu status wymagający uwagi stoi pod nazwą; nazwa przycisku to zawsze „nazwa, status” (ważny tylko dla czytnika).
  const chip = p.front || ok ? null : <span className={`n-chip ${p.doc.status.tone}`}>{status}</span>;
  const head = <>
    <span className="n-cname"><span className="n-ctitle">{t(p.doc.title)}</span>{chip}</span>
    <span className="n-badge" aria-hidden="true"><Icon name={DOC_ICON[p.doc.kind]} /></span>
  </>;

  function openFromSurface(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element) || event.target.closest('button, a')) return;
    if (event.currentTarget.ownerDocument.getSelection()?.isCollapsed === false) return;
    p.onOpen?.();
  }

  return (
    <div className={`n-card ${p.front ? 'front' : 'back'}${p.face ? ' face' : ''}`} data-kind={p.doc.kind} data-doc={p.doc.id}
      onClick={p.front && p.onOpen ? openFromSurface : undefined}
      style={p.slot === undefined ? undefined : { '--i': p.slot, zIndex: p.slot } as CSSProperties}>
      {p.front
        ? <span className="n-ctop">{head}</span>
        : <button type="button" className="n-ctop" aria-label={`${t(p.doc.title)}, ${status}`} onClick={p.onSelect}>{head}</button>}
      <div className="n-cbody" {...(p.front ? {} : { inert: '', 'aria-hidden': true })}>
        {p.face || p.doc.kind === 'pojazd' || p.doc.kind === 'kdr' ? null : <p className="n-cvalid">{ok ? status : <span className={`n-chip ${p.doc.status.tone}`}>{status}</span>}</p>}
        {p.children}
      </div>
    </div>
  );
}
