import { useEffect, useRef, useState } from 'react';
import { animates } from './Sheet';

// Powitanie raz na sesję (do przeładowania), nie po każdym powrocie na ekran z paskiem.
let greeted = false;
/** Najdalej tyle jednostek siatki 24 buźka przesuwa się w stronę kursora (oczy o połowę dalej, CSS). */
const LOOK = 1.8;
/** Od tej odległości kursora (px) buźka patrzy już najdalej; bliżej słabiej, żeby nad samą kulą nie zezowała. */
const LOOK_RANGE = 240;
/** Tyle po ostatnim ruchu kursora buźka jeszcze mruga; potem stoi. */
const ACTIVE_MS = 6000;

/**
 * Buźka asystenta na kuli. Przy pierwszym pokazaniu raz się wita (mrugnięcie i uśmiech, CSS .greet),
 * po najechaniu się cieszy, przy naciśnięciu szeroko uśmiecha (CSS).
 * `alive` (duże buźki: przycisk asystenta i powitanie): patrzy w stronę kursora i, póki się nim rusza, co kilka sekund mruga.
 * Małe buźki w rozmowie stoją, żeby przy kilku odpowiedziach nie ruszało się pół ekranu. Przy ograniczonym ruchu nic się nie rusza.
 */
export function AssistantFace({ alive = false }: { alive?: boolean }) {
  const [greet] = useState(() => !greeted);
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => { greeted = true; }, []);

  useEffect(() => {
    const svg = ref.current;
    if (!alive || !svg || !animates()) return;
    let frame = 0;
    let moved = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const aim = (x: number, y: number) => {
      svg.style.setProperty('--lx', x.toFixed(2));
      svg.style.setProperty('--ly', y.toFixed(2));
    };
    const look = (e: PointerEvent) => {
      moved = Date.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = svg.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / LOOK_RANGE) * LOOK;
        aim((dx / d) * k, (dy / d) * k);
      });
    };
    const center = () => aim(0, 0);
    // Mrugnięcie co 3–7 s, ale tylko gdy ktoś rusza kursorem/palcem w ostatnich sekundach: to odpowiedź na ruch,
    // nie pętla bez końca obok czytanego tekstu (WCAG 2.2.2). Pierwsze po powitaniu (kończy się po ~3,2 s).
    const blink = (wait: number) => {
      timer = setTimeout(() => {
        if (Date.now() - moved > ACTIVE_MS) { blink(1500); return; }
        svg.classList.add('blink');
        timer = setTimeout(() => { svg.classList.remove('blink'); blink(3000 + Math.random() * 4000); }, 140);
      }, wait);
    };
    blink(4000 + Math.random() * 2000);
    window.addEventListener('pointermove', look, { passive: true });
    document.documentElement.addEventListener('pointerleave', center);
    return () => {
      window.removeEventListener('pointermove', look);
      document.documentElement.removeEventListener('pointerleave', center);
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [alive]);

  return (
    <svg ref={ref} className={greet ? 'ai-face greet' : 'ai-face'} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g className="f-look">
        <g className="f-eyes">
          <g className="f-open">
            <rect x="6.9" y="6.4" width="3.6" height="5.8" rx="1.8" />
            <rect x="13.5" y="6.4" width="3.6" height="5.8" rx="1.8" />
          </g>
          <g className="f-happy">
            <path d="M6.8 10.4c.9-1.9 2.9-1.9 3.8 0" />
            <path d="M13.4 10.4c.9-1.9 2.9-1.9 3.8 0" />
          </g>
        </g>
        <path className="f-smile" d="M8.7 15.4c1.9 1.7 4.7 1.7 6.6 0" />
        <path className="f-grin" d="M7.9 14.6c2.2 3.2 6 3.2 8.2 0Z" />
      </g>
    </svg>
  );
}
