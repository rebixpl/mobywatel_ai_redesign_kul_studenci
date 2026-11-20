import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Callout } from '../ui/Callout';
import { Icon } from '../ui/Icon';
import { TopBar } from './TopBar';

const SIZE = 25;
const VALID_S = 180;

/** Prosty generator liczb z ziarnem (mulberry32), żeby kod nie zmieniał się przy każdym renderze. */
function rng(seed: number) {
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

function SampleCode({ seed }: { seed: number }) {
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
    <svg className="qr-code" viewBox={`-1 -1 ${SIZE + 2} ${SIZE + 2}`} role="img" aria-label={t('Przykładowy kod QR')}>
      <rect x={-1} y={-1} width={SIZE + 2} height={SIZE + 2} fill="#fff" />
      {cells.map(([x, y]) => <rect key={`${x}.${y}`} x={x} y={y} width={1.02} height={1.02} fill="#15172B" />)}
      {finder(0, 0)}{finder(SIZE - 7, 0)}{finder(0, SIZE - 7)}
    </svg>
  );
}

function ShowCode() {
  const { now } = useApp();
  const t = useT();
  const [seed, setSeed] = useState(() => Math.floor(now.getTime() / 1000));
  const [left, setLeft] = useState(VALID_S);
  const running = left > 0;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running, seed]);
  const digits = String(Math.floor(rng(seed + 7)() * 1_000_000)).padStart(6, '0');
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="qr-panel">
      <SampleCode seed={seed} />
      <p className="qr-digits" aria-label={t('Kod: {digits}', { digits: digits.split('').join(' ') })}>{digits.slice(0, 3)} {digits.slice(3)}</p>
      {left > 0 ? (
        <>
          <p className="qr-timer">{t('Kod ważny jeszcze')} <span role="timer" aria-live="off">{mm}:{ss}</span></p>
          <i className="qr-bar" aria-hidden="true" style={{ '--p': left / VALID_S } as CSSProperties} />
        </>
      ) : (
        <Button onClick={() => { setSeed((s) => s + 1); setLeft(VALID_S); }}>{t('Odśwież kod')}</Button>
      )}
      <p className="n-sim">{t('Kod przykładowy. Niczego nie potwierdza.')}</p>
    </div>
  );
}

export function QrScreen() {
  const t = useT();
  const [mode, setMode] = useState<'show' | 'scan' | null>(null);
  return (
    <div className="screen qr">
      <TopBar title={t('Kod QR')} subtitle={t('Potwierdź swoje dane albo sprawdź dane innej osoby.')} />
      <div className="qr-tiles">
        <button type="button" className={`qr-tile${mode === 'show' ? ' on' : ''}`} aria-pressed={mode === 'show'} onClick={() => setMode('show')}>
          <span className="n-ic violet"><Icon name="qr" /></span>
          <b>{t('Pokaż kod')}</b>
          <small>{t('Druga osoba zeskanuje go swoim telefonem')}</small>
        </button>
        <button type="button" className={`qr-tile${mode === 'scan' ? ' on' : ''}`} aria-pressed={mode === 'scan'} onClick={() => setMode('scan')}>
          <span className="n-ic blue"><Icon name="scan" /></span>
          <b>{t('Zeskanuj kod')}</b>
          <small>{t('Sprawdzisz dane z kodu innej osoby')}</small>
        </button>
      </div>
      <div className="n-pad">
        {mode === 'show' ? <ShowCode /> : null}
        {mode === 'scan' ? <Callout kind="info"><p>{t('Skanowanie nie działa w prototypie, bo prototyp nie używa kamery.')}</p></Callout> : null}
      </div>
    </div>
  );
}
