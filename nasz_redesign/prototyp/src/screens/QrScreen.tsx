import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { rng, SampleCode } from '../ui/SampleCode';
import { TopBar } from './TopBar';
import { useFocusOnChange } from '../ui/useFocusOnChange';
import { useQrForKiosk } from '../state/kiosk';

const VALID_S = 180;

function ShowCode() {
  const { now } = useApp();
  const t = useT();
  const [seed, setSeed] = useState(() => Math.floor(now.getTime() / 1000));
  const [left, setLeft] = useState(VALID_S);
  const digitsRef = useRef<HTMLParagraphElement>(null);
  useFocusOnChange(seed, digitsRef);
  useQrForKiosk();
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

type Camera = 'starting' | 'live' | 'denied' | 'busy' | 'none';
const CAMERA_TEXT: Record<Exclude<Camera, 'live'>, string> = {
  starting: 'Włączam aparat…',
  denied: 'Brak dostępu do aparatu. Zezwól na aparat w ustawieniach strony.',
  busy: 'Aparat jest zajęty przez inną aplikację.',
  none: 'Nie widzę aparatu w tym urządzeniu.',
};

/**
 * Podgląd z aparatu (tylny w telefonie, kamerka w komputerze, wtedy jak lustro). Aparat gaśnie po wyjściu ze skanera.
 * Uproszczenie: tylko podgląd, kod nie jest odczytywany; do odczytu BarcodeDetector (Chrome na Androidzie) albo biblioteka.
 */
function Scanner() {
  const t = useT();
  const video = useRef<HTMLVideoElement>(null);
  const [camera, setCamera] = useState<Camera>('starting');
  const [mirror, setMirror] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const devices = navigator.mediaDevices;
    // Bez bezpiecznego połączenia (http poza localhost) przeglądarka nie daje aparatu wcale.
    if (!devices?.getUserMedia) { setCamera('none'); return; }
    let stream: MediaStream | undefined;
    let gone = false;
    setCamera('starting');
    devices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then((s) => {
      if (gone) { s.getTracks().forEach((track) => track.stop()); return; }
      stream = s;
      setMirror(s.getVideoTracks()[0]?.getSettings().facingMode !== 'environment');
      if (video.current) video.current.srcObject = s;
      setCamera('live');
    }, (e: unknown) => {
      if (gone) return;
      const name = e instanceof DOMException ? e.name : '';
      setCamera(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotReadableError' ? 'busy' : 'none');
    });
    return () => { gone = true; stream?.getTracks().forEach((track) => track.stop()); };
  }, [attempt]);
  return (
    <div className={`qr-finder${camera === 'live' ? ' live' : ''}`}>
      <video ref={video} className={mirror ? 'mirror' : undefined} autoPlay playsInline muted aria-hidden="true" />
      <Icon name={camera === 'live' ? 'frame' : 'scan'} />
      {camera === 'live' ? <p>{t('Skieruj aparat na kod QR')}</p> : <p role="status">{t(CAMERA_TEXT[camera])}</p>}
      {camera === 'denied' || camera === 'busy' ? (
        <button type="button" className="qr-retry" onClick={() => setAttempt((a) => a + 1)}>{t('Spróbuj ponownie')}</button>
      ) : null}
    </div>
  );
}

/** Zakładka otwiera się od razu na skanerze (najczęstsze użycie); kod do okazania jest pod jednym przyciskiem. */
export function QrScreen() {
  const t = useT();
  const [mode, setMode] = useState<'scan' | 'show'>('scan');
  return (
    <div className="screen qr">
      <TopBar title={t('Kod QR')} subtitle={<>
        <span style={{ visibility: mode === 'scan' ? 'visible' : 'hidden' }}>{t('Sprawdzisz dane z kodu innej osoby')}</span>
        <span style={{ visibility: mode === 'show' ? 'visible' : 'hidden' }}>{t('Druga osoba zeskanuje go swoim telefonem')}</span>
      </>} />
      <div className="n-pad qr-body">
        {mode === 'scan' ? (
          <Scanner />
        ) : <ShowCode />}
        <Button variant="secondary" onClick={() => setMode(mode === 'scan' ? 'show' : 'scan')}>
          {t(mode === 'scan' ? 'Pokaż kod QR' : 'Zeskanuj kod')}
        </Button>
      </div>
    </div>
  );
}
