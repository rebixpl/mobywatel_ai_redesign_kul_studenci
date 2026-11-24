import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Button } from '../ui/Button';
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

/** Zakładka otwiera się od razu na skanerze (najczęstsze użycie); kod do okazania jest pod jednym przyciskiem. */
export function QrScreen() {
  const t = useT();
  const [mode, setMode] = useState<'scan' | 'show'>('scan');
  return (
    <div className="screen qr">
      <TopBar title={t('Kod QR')} subtitle={t(mode === 'scan' ? 'Sprawdzisz dane z kodu innej osoby' : 'Druga osoba zeskanuje go swoim telefonem')} />
      <div className="n-pad qr-body">
        {mode === 'scan' ? (
          <div className="qr-finder">
            <Icon name="scan" />
            <p>{t('Skanowanie jest niedostępne. Aplikacja nie używa kamery.')}</p>
          </div>
        ) : <ShowCode />}
        <Button variant="secondary" onClick={() => setMode(mode === 'scan' ? 'show' : 'scan')}>
          {t(mode === 'scan' ? 'Pokaż kod QR' : 'Zeskanuj kod')}
        </Button>
      </div>
    </div>
  );
}
