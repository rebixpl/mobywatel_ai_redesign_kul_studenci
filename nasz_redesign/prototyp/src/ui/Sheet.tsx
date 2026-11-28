import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

const FOCUSABLE = 'button, a[href], input, textarea, select, [tabindex]';
/** Tyle trwa zjazd arkusza (.sheet-layer.closing w components.css). */
export const EXIT_MS = 200;
// Bez matchMedia (testy) albo przy ograniczonym ruchu arkusz znika od razu.
export const animates = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

/** Arkusz otwarty jako kolejna strona (push) albo powrót (pop): bez wjazdu od dołu, treść wchodzi z boku. */
export const SheetVia = createContext<'push' | 'pop' | undefined>(undefined);

/**
 * Arkusz od dołu: dialog modalny z pułapką fokusu i powrotem fokusu po zamknięciu.
 * `onBack`: strona otwarta z innego arkusza; po lewej ‹ wraca, × zamyka wszystko.
 * `closeGoesBack`: ×, Escape i tło wracają (bez zjazdu) i nie ma osobnego ‹, gdy ta strona jest tylko na chwilę, jak kod QR ze zniżek.
 */
export function Sheet(p: { title: string; onClose: () => void; onBack?: () => void; closeGoesBack?: boolean; children: ReactNode | ((close: () => void) => ReactNode); titleLang?: string }) {
  const t = useT();
  const via = useContext(SheetVia);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const onCloseRef = useRef(p.onClose);
  onCloseRef.current = p.closeGoesBack && p.onBack ? p.onBack : p.onClose;
  const instant = Boolean(p.closeGoesBack && p.onBack);
  const [closing, setClosing] = useState(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Zamknięcie z wnętrza arkusza (X, tło, Escape): najpierw zjazd, potem onClose.
  const close = () => {
    if (exitTimer.current) return;
    if (instant || !animates()) {
      onCloseRef.current();
      return;
    }
    setClosing(true);
    exitTimer.current = setTimeout(() => onCloseRef.current(), EXIT_MS);
  };

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    headingRef.current?.focus({ preventScroll: true });
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (exitTimer.current) clearTimeout(exitTimer.current);
      // Fokus wraca do otwierającego tylko z arkusza (albo z body, gdy zniknął razem z arkuszem),
      // nie z panelu demonstracji obok telefonu.
      const active = document.activeElement;
      const fromSheet = !active || active === document.body || (dialog?.contains(active) ?? false);
      if (fromSheet && opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const trap = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) =>
      el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert], [hidden]') &&
      (el.checkVisibility?.({ visibilityProperty: true }) ?? true));
    if (items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === headingRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={`sheet-layer${closing ? ' closing' : via ? ` step-${via}` : ''}`}>
      <div className="sheet-scrim" onClick={close} aria-hidden="true" />
      <div
        ref={dialogRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trap}
      >
        <div className={p.onBack && !instant ? 'sheet-head paged' : 'sheet-head'}>
          {p.onBack && !instant ? (
            <button type="button" className="n-circ glass" aria-label={t('Wstecz')} onClick={p.onBack}>
              <Icon name="back" />
            </button>
          ) : null}
          <h2 id={titleId} ref={headingRef} tabIndex={-1} lang={p.titleLang}>{p.title}</h2>
          <button type="button" className="n-circ glass" aria-label={t('Zamknij')} onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sheet-body">{typeof p.children === 'function' ? p.children(close) : p.children}</div>
      </div>
    </div>
  );
}
