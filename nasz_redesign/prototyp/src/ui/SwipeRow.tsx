import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { IconName } from '../domain/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';
import { EXIT_MS } from './Sheet';

const SWIPE_DONE = 96;
const COLLAPSE_MS = 240;
/** Ile pikseli elementu przypada na piksel ekranu: na komputerze ramka telefonu jest skalowana, a karta ma iść równo z kursorem. */
export function localScale(el: HTMLElement) {
  const w = el.getBoundingClientRect().width;
  return w ? el.offsetWidth / w : 1;
}

/** Wiersze przywracane przez „Cofnij”: przy ponownym pojawieniu się rosną na swoje miejsce i wjeżdżają z lewej. */
const restoring = new Set<string>();

/**
 * Wiersz, który przesunięty w lewo odsłania czynność (schowaj, archiwizuj) i ją wykonuje. Po zjeździe zwija się do zera,
 * a gdy był ostatni w sekcji (`last`), zwija się cała sekcja, więc to, co niżej, podjeżdża płynnie.
 * Gest ma zawsze odpowiednik bez gestu w szczegółach (przycisk), bo nie każdy przesunie.
 */
export function SwipeRow(p: { id: string; label: string; icon: IconName; last?: boolean; onDone: () => void; rightAction?: { label: string; onRelease: () => void }; children: ReactNode }) {
  const [dx, setDx] = useState(0);
  const [gone, setGone] = useState(false);
  // Po puszczeniu wiersz wraca jeszcze chwilę; do tego czasu zostaje zaokrąglony.
  const [settling, setSettling] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; on: boolean } | null>(null);
  const moved = useRef(false);
  const collapse = () => {
    const el = p.last ? ref.current?.closest<HTMLElement>('.n-grp-wrap') ?? ref.current?.closest<HTMLElement>('.n-grp') : ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { p.onDone(); return; }
    el.style.height = `${el.offsetHeight}px`;
    el.classList.add('n-collapse');
    void el.offsetHeight;
    el.style.height = '0px';
    setTimeout(p.onDone, COLLAPSE_MS);
  };
  // Odwrotność zniknięcia: najpierw rośnie miejsce (albo cała sekcja, gdy wiersz był w niej sam), potem wiersz wjeżdża z lewej.
  useLayoutEffect(() => {
    if (!restoring.delete(p.id) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const row = ref.current;
    const el = (p.last ? row?.closest<HTMLElement>('.n-grp-wrap') ?? row?.closest<HTMLElement>('.n-grp') : row) ?? null;
    if (!row || !el?.animate) return;
    const cs = getComputedStyle(el);
    el.style.overflow = 'hidden';
    el.animate([{ height: '0px', marginTop: '0px', opacity: 0 }, { height: `${el.offsetHeight}px`, marginTop: cs.marginTop, opacity: 1 }],
      { duration: COLLAPSE_MS, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { el.style.overflow = ''; };
    row.querySelector<HTMLElement>('.n-swipe-fg')?.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }],
      { duration: 280, delay: 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }, []);
  const end = (cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    if (!cancelled && dx >= SWIPE_DONE) p.rightAction?.onRelease();
    if (!cancelled && dx <= -SWIPE_DONE) { setGone(true); setTimeout(collapse, EXIT_MS); return; }
    setDx(0);
    setSettling(true);
    setTimeout(() => setSettling(false), EXIT_MS + 40);
  };
  return (
    <div ref={ref} className={gone ? 'n-swipe out' : 'n-swipe'}>
      <span className={dx > 0 ? 'n-swipe-bg delete' : 'n-swipe-bg'} aria-hidden="true" style={{ opacity: Math.min(1, Math.abs(dx) / SWIPE_DONE) }}>
        <Icon name={dx > 0 ? 'trash' : p.icon} />{dx > 0 ? p.rightAction?.label : p.label}
      </span>
      <div className={['n-swipe-fg', drag.current?.on && 'drag', (dx < 0 || settling) && 'moved'].filter(Boolean).join(' ')}
        style={dx ? { transform: `translateX(${dx}px)` } : undefined}
        onPointerDown={(e) => { if (e.button === 0) { drag.current = { x: e.clientX, y: e.clientY, on: false }; moved.current = false; } }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const x = e.clientX - d.x;
          if (!d.on) {
            if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(e.clientY - d.y)) return;
            d.on = moved.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          setDx((p.rightAction ? x : Math.min(0, x)) * localScale(e.currentTarget));
        }}
        onPointerUp={() => end(false)} onPointerCancel={() => end(true)}
        // Po przesunięciu puszczenie palca nie jest kliknięciem.
        onClickCapture={(e) => { if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false; } }}>
        {p.children}
      </div>
    </div>
  );
}

/** Pasek „… Cofnij” nad paskiem zakładek na 5 s; `show` podmienia poprzedni. */
export function useUndo() {
  const t = useT();
  const [undo, setUndo] = useState<{ text: string; run: () => void; id?: string; leaving?: boolean } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => (undo.leaving ? setUndo(null) : setUndo({ ...undo, leaving: true })), undo.leaving ? EXIT_MS : 5000);
    return () => clearTimeout(timer);
  }, [undo]);
  const bar = undo ? (
    <div className={undo.leaving ? 'chat-undo today-undo out' : 'chat-undo today-undo'} role="status">
      <span>{undo.text}</span>
      <button type="button" onClick={() => { if (undo.id) restoring.add(undo.id); undo.run(); setUndo(null); }}>{t('Cofnij')}</button>
    </div>
  ) : null;
  // `id`: wiersz SwipeRow, który wróci; dostanie animację powrotu.
  return { show: (text: string, run: () => void, id?: string) => setUndo({ text, run, id }), bar };
}
