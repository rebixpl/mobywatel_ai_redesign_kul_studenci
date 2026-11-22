import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Callout } from '../ui/Callout';
import { Icon } from '../ui/Icon';
import { rng, SampleCode } from '../ui/SampleCode';
import { TopBar } from './TopBar';
import { useFocusOnChange } from '../ui/useFocusOnChange';

const VALID_S = 180;

function ShowCode() {
  const { now } = useApp();
  const t = useT();
  const [seed, setSeed] = useState(() => Math.floor(now.getTime() / 1000));
  const [left, setLeft] = useState(VALID_S);
  const digitsRef = useRef<HTMLParagraphElement>(null);
  useFocusOnChange(seed, digitsRef);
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
      <p className="qr-digits" ref={digitsRef} tabIndex={-1} aria-label={t('Kod: {digits}', { digits: digits.split('').join(' ') })}>{digits.slice(0, 3)} {digits.slice(3)}</p>
      {left > 0 ? (
        <>
          <p className="qr-timer">{t('Kod ważny jeszcze')} <span role="timer" aria-live="off">{mm}:{ss}</span></p>
          <i className="qr-bar" aria-hidden="true" style={{ '--p': left / VALID_S } as CSSProperties} />
        </>
      ) : (
        <Button onClick={() => { setSeed((s) => s + 1); setLeft(VALID_S); }}>{t('Odśwież kod')}</Button>
      )}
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
