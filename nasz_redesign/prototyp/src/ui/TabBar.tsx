import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { IconName } from '../domain/types';
import type { Tab } from '../state/types';
import { Icon } from './Icon';

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Dziś', icon: 'cal' },
  { id: 'documents', label: 'Dokumenty', icon: 'cards' },
  { id: 'services', label: 'Usługi', icon: 'grid' },
  { id: 'qr', label: 'Kod QR', icon: 'qr' },
];

export function TabBar(p: { tab: Tab; onTab: (t: Tab) => void; onAssistant: () => void }) {
  // Jedna kropla przesuwa się pod zaznaczoną zakładkę; animacja dopiero po pierwszej zmianie, nie przy wejściu.
  const capRef = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<{ x: number; w: number } | null>(null);
  const [moved, setMoved] = useState(false);
  const first = useRef(true);
  useLayoutEffect(() => {
    const cap = capRef.current;
    if (!cap) return;
    const measure = () => {
      const b = cap.querySelector<HTMLElement>('button.on');
      if (b) setLens({ x: b.offsetLeft, w: b.offsetWidth });
    };
    measure();
    if (first.current) first.current = false;
    else setMoved(true);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(cap);
    return () => ro?.disconnect();
  }, [p.tab]);

  return (
    <nav className="n-tabs" aria-label="Główna">
      <div className={`n-cap glass${moved ? ' moved' : ''}`} ref={capRef}>
        {lens ? (
          <span className="n-cap-lens" aria-hidden="true"
            style={{ '--lx': `${lens.x}px`, '--lw': `${lens.w}px` } as CSSProperties}>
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
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <button type="button" className="n-fab glass" aria-label="Asystent" onClick={p.onAssistant}>
        <Icon name="spark" />
      </button>
    </nav>
  );
}
