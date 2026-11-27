import { useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import type { DocKind, DocumentDef, IconName } from '../domain/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/** Ikona rodzaju dokumentu: znaczek w rogu karty (zamiast godła i logo urzędów) i wiersze list. */
export const DOC_ICON: Record<DocKind, IconName> = { mdowod: 'id', 'prawo-jazdy': 'wheel', kdr: 'fam', pojazd: 'car', legitymacja: 'cap' };

// Grubość karty: warstwy za licem i kopia lica nad nimi. Stoją na początku karty, bo Chromium przy obrocie
// w jedną stronę rysuje je w kolejności z drzewa, a własne tło karty zawsze pod spodem.
const EDGE_LAYERS = [
  ...Array.from({ length: 8 }, (_, k) => (
    <i key={`edge-${k}`} className="n-cedge" style={{ '--z': k + 1 } as CSSProperties} aria-hidden="true" />
  )),
  <i key="face" className="n-cface" aria-hidden="true" />,
];

/**
 * Karta dokumentu z gradientem rodzaju. Ma zawsze pełną treść; w karuzeli karty obok środkowej (`front: false`)
 * mają nazwę jako przycisk, który je przywołuje, a reszta jest wyłączona (inert).
 */
export function DocCard(p: {
  /** Tył karty (kod QR) i stan odwrócenia: `true` pokazuje tył, `false` wraca na przód (z animacją), bez wartości karta jeszcze się nie odwracała. */
  back?: ReactNode; flipped?: boolean;
  /** Nazwa karty inna niż nazwa dokumentu (np. „Moje pojazdy”). */
  title?: string;
  doc: DocumentDef; front: boolean; onSelect?: () => void; onOpen?: () => void; onHold?: () => void; children?: ReactNode; statusText?: string;
  /** Jasna karta na ekranie dokumentu (jak w mObywatelu); status jest tam w wierszu pod kartą. */
  face?: boolean;
}) {
  const t = useT();
  const title = p.title ?? t(p.doc.title);
  const status = p.statusText ?? p.doc.status.text;
  const ok = p.doc.status.tone === 'ok';
  // Status stoi w treści karty (karta obok jest widoczna cała); nazwa przycisku to „nazwa, status” dla czytnika.
  // Każde odwrócenie na tył montuje kod od nowa (świeży licznik, fokus na „Wróć do dokumentu”);
  // przy powrocie ten sam kod zostaje, aż karta stanie bokiem (CSS chowa go w połowie obrotu).
  const [turns, setTurns] = useState(0);
  const [wasFlipped, setWasFlipped] = useState(p.flipped);
  if (p.flipped !== wasFlipped) {
    setWasFlipped(p.flipped);
    if (p.flipped) setTurns(turns + 1);
  }
  const head = <span className="n-cname"><span className="n-ctitle">{title}</span></span>;

  // Czas oceniamy dopiero przy puszczeniu: nawet po długiej pauzie można zacząć przewijać.
  const press = useRef<{ id: number; x: number; y: number; start: number } | null>(null);
  const release = useRef<'tap' | 'hold' | 'cancel'>('tap');
  const cancelPress = () => {
    press.current = null;
    release.current = 'cancel';
  };

  function openFromSurface(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element) || event.target.closest('button, a')) return;
    if (event.currentTarget.ownerDocument.getSelection()?.isCollapsed === false) return;
    if (event.detail && p.onHold) {
      if (release.current === 'cancel') return;
      if (release.current === 'hold') { p.onHold(); return; }
    }
    p.onOpen?.();
  }

  return (
    <div className={`n-card ${p.front ? 'front' : 'back'}${p.face ? ' face' : ''}${p.flipped ? ' flipped' : p.flipped === false ? ' unflipped' : ''}`} data-kind={p.doc.kind} data-doc={p.doc.id}
      onPointerDown={(e) => {
        if (!p.front || !p.onHold) return;
        cancelPress();
        if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('button, a')) return;
        press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: e.timeStamp };
      }}
      onPointerMove={(e) => {
        const start = press.current;
        if (start && start.id === e.pointerId && Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 6) cancelPress();
      }}
      onPointerLeave={() => { if (press.current) cancelPress(); }} onPointerCancel={cancelPress}
      onPointerUp={(e) => {
        const start = press.current;
        if (!start || start.id !== e.pointerId) return;
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) {
          release.current = e.timeStamp - start.start >= 500 ? 'hold' : 'tap';
        }
        press.current = null;
      }}
      onContextMenu={(e) => { if (press.current) e.preventDefault(); }}
      onClick={p.front ? (p.onOpen ? openFromSurface : undefined) : p.onSelect}>
      {p.face ? null : EDGE_LAYERS}
      {p.front
        ? <span className="n-ctop" {...(p.flipped ? { inert: '' } : {})}>{head}</span>
        : <button type="button" className="n-ctop" aria-label={`${title}, ${status}`} onClick={p.onSelect}>{head}</button>}
      <div className="n-cbody" {...(p.front && !p.flipped ? {} : { inert: '', 'aria-hidden': true })}>
        {p.face || p.doc.kind === 'pojazd' || p.doc.kind === 'kdr' ? null : <p className={ok ? 'n-cvalid' : 'n-cvalid warn'}>{ok ? null : <Icon name="alert" />}{status}</p>}
        {p.children}
      </div>
      {p.back && p.flipped !== undefined
        ? <div key={turns} className="n-cqr" {...(p.flipped ? {} : { inert: '', 'aria-hidden': true })}>{p.back}</div>
        : null}
    </div>
  );
}
