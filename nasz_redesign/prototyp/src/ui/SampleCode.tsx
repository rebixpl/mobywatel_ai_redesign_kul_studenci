import { useMemo } from 'react';
import { useT } from '../i18n/useT';

const SIZE = 25;

/** Prosty generator liczb z ziarnem (mulberry32), żeby kod nie zmieniał się przy każdym renderze. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inFinder(x: number, y: number) {
  const corner = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
  return corner(0, 0) || corner(SIZE - 7, 0) || corner(0, SIZE - 7);
}

export function SampleCode({ seed, label }: { seed: number; label?: string }) {
  const t = useT();
  const cells = useMemo(() => {
    const r = rng(seed);
    const out: [number, number][] = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      if (!inFinder(x, y) && r() > 0.52) out.push([x, y]);
    }
    return out;
  }, [seed]);
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} rx={1.4} fill="#15172B" />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={0.9} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.6} fill="#15172B" />
    </g>
  );
  return (
    <svg className="qr-code" viewBox={`-1 -1 ${SIZE + 2} ${SIZE + 2}`} role="img" aria-label={label ?? t('Kod QR')}>
      <rect x={-1} y={-1} width={SIZE + 2} height={SIZE + 2} fill="#fff" />
      {/* Jedna ścieżka zamiast osobnych kwadratów: przeglądarka nie wygładza styków, więc nie ma jasnych szczelin. */}
      <path d={cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')} fill="#15172B" />
      {finder(0, 0)}{finder(SIZE - 7, 0)}{finder(0, SIZE - 7)}
    </svg>
  );
}
