import { useEffect, useRef } from 'react';
import { animates } from './Sheet';

/** Przesunięcie źrenic (w jednostkach viewBox 24) w stronę punktu odległego o dx, dy px od środka kuli. */
export function gazeOffset(dx: number, dy: number): [number, number] {
  const d = Math.hypot(dx, dy);
  if (!d) return [0, 0];
  const k = Math.min(1, d / 160);
  return [(dx / d) * 2.2 * k, (dy / d) * 1.8 * k];
}

/**
 * Buźka asystenta na kuli. Bez ruchu użytkownika gra w pętli scenkę (rozgląda się, mruga, cieszy się,
 * puszcza oko, zamyśla się, dziwi się); kiedy palec albo kursor jest na ekranie, oczy idą za nim.
 * Przy ograniczonym ruchu stoi.
 */
export function AssistantFace() {
  const gaze = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!animates()) return;
    let raf = 0;
    let idle = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const g = gaze.current;
        const box = g?.ownerSVGElement?.getBoundingClientRect();
        if (!g || !box) return;
        const [x, y] = gazeOffset(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2));
        g.style.transform = `translate(${x}px, ${y}px)`;
      });
      clearTimeout(idle);
      idle = window.setTimeout(() => { if (gaze.current) gaze.current.style.transform = ''; }, 1800);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      cancelAnimationFrame(raf);
      clearTimeout(idle);
    };
  }, []);

  return (
    <svg className="ai-face" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g className="f-gaze" ref={gaze}>
        <g className="f-look">
          <g className="f-open">
            <rect className="f-eye-l" x="6.9" y="6.4" width="3.6" height="5.8" rx="1.8" />
            <rect className="f-eye-r" x="13.5" y="6.4" width="3.6" height="5.8" rx="1.8" />
          </g>
          <g className="f-happy">
            <path d="M6.8 10.4c.9-1.9 2.9-1.9 3.8 0" />
            <path d="M13.4 10.4c.9-1.9 2.9-1.9 3.8 0" />
          </g>
          <path className="f-smile" d="M8.7 15.4c1.9 1.7 4.7 1.7 6.6 0" />
          <path className="f-grin" d="M7.9 14.6c2.2 3.2 6 3.2 8.2 0Z" />
          <path className="f-flat" d="M9.6 16h4.8" />
          <ellipse className="f-o" cx="12" cy="16" rx="1.6" ry="1.9" />
        </g>
      </g>
    </svg>
  );
}
