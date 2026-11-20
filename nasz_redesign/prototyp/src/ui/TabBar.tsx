import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import type { IconName } from '../domain/types';
import type { Tab } from '../state/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Dziś', icon: 'cal' },
  { id: 'documents', label: 'Dokumenty', icon: 'cards' },
  { id: 'services', label: 'Usługi', icon: 'grid' },
  { id: 'qr', label: 'Kod QR', icon: 'qr' },
];

export function TabBar(p: { tab: Tab; onTab: (t: Tab) => void; onAssistant: () => void }) {
  const tr = useT();
  // Jedna kropla przesuwa się pod zaznaczoną zakładkę; animacja dopiero po pierwszej zmianie, nie przy wejściu.
  const capRef = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<{ x: number; w: number } | null>(null);
  const [moved, setMoved] = useState(false);
  const shownTab = useRef(p.tab);
  useLayoutEffect(() => {
    const cap = capRef.current;
    if (!cap) return;
    const measure = () => {
      const b = cap.querySelector<HTMLElement>('button.on');
      if (b) setLens({ x: b.offsetLeft, w: b.offsetWidth });
    };
    measure();
    if (shownTab.current !== p.tab) {
      shownTab.current = p.tab;
      setMoved(true);
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(cap);
    return () => ro?.disconnect();
  }, [p.tab]);

  // Przeciąganie palcem po pasku: kropla idzie za palcem, po puszczeniu wybiera najbliższą zakładkę.
  // Ruch krótszy niż 6 px to zwykłe stuknięcie i obsługuje go onClick przycisku.
  const drag = useRef<{ id: number; startX: number; active: boolean } | null>(null);
  const skipClick = useRef(false);
  const [dragX, setDragX] = useState<number | null>(null);
  const nearest = (clientX: number): Tab => {
    const buttons = Array.from(capRef.current?.querySelectorAll('button') ?? []);
    let best = 0;
    let bestDist = Infinity;
    buttons.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - clientX);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    return TABS[best]!.id;
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button === 0) drag.current = { id: e.pointerId, startX: e.clientX, active: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const cap = capRef.current;
    if (!d || d.id !== e.pointerId || !cap || !lens) return;
    if (!d.active) {
      if (Math.abs(e.clientX - d.startX) < 6) return;
      d.active = true;
      cap.setPointerCapture?.(e.pointerId);
      setMoved(true);
    }
    const left = e.clientX - cap.getBoundingClientRect().left - lens.w / 2;
    setDragX(Math.min(Math.max(left, 5), cap.clientWidth - 5 - lens.w));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    setDragX(null);
    skipClick.current = true;
    const t = nearest(e.clientX);
    if (t !== p.tab) p.onTab(t);
  };
  const onCancel = () => {
    drag.current = null;
    setDragX(null);
  };

  return (
    <nav className="n-tabs" aria-label={tr('Główna')}>
      <div className={`n-cap glass${moved ? ' moved' : ''}${dragX !== null ? ' dragging' : ''}`} ref={capRef}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}
        onClickCapture={(e) => {
          if (!skipClick.current) return;
          skipClick.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}>
        {lens ? (
          <span className="n-cap-lens" aria-hidden="true"
            style={{ '--lx': `${dragX ?? lens.x}px`, '--lw': `${lens.w}px` } as CSSProperties}>
            <i key={p.tab} />
          </span>
        ) : null}
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={t.id === p.tab ? 'on' : undefined}
            aria-current={t.id === p.tab ? 'page' : undefined}
            onClick={() => p.onTab(t.id)}
          >
            <Icon name={t.icon} />
            <span>{tr(t.label)}</span>
          </button>
        ))}
      </div>
      <button type="button" className="n-fab glass" aria-label={tr('Asystent')} onClick={p.onAssistant}>
        {/* Ta sama ikona co `assistant`, ale wbudowana, żeby kreski fali mogły się ruszać osobno. */}
        <svg className="ic fab-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-4.5 3.5V18H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" />
          <path className="w" d="M8.5 10v2" /><path className="w" d="M10.8 8.5v5" />
          <path className="w" d="M13.2 9.3v3.4" /><path className="w" d="M15.5 10.3v1.4" />
        </svg>
      </button>
    </nav>
  );
}
