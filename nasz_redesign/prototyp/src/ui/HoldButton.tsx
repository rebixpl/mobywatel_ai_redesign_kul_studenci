import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { FACE_ID_MS, FaceId } from './FaceId';

/**
 * Potwierdzenie przez przytrzymanie (mysz, dotyk, spacja lub Enter).
 * Puszczenie przed czasem nic nie robi. Po potwierdzeniu przycisk się blokuje.
 * Czytnik ekranu aktywuje przycisk samym kliknięciem, bez wciśnięcia wskaźnika
 * ani klawisza; takie kliknięcie potwierdza od razu, bo przytrzymać się nie da.
 * Po przytrzymaniu na ekranie gra Face ID i dopiero po nim idzie potwierdzenie.
 */
export function HoldButton(p: { label: string; holdLabel: string; onConfirm: () => void; holdMs?: number; disabled?: boolean }) {
  const holdMs = p.holdMs ?? 1200;
  const hintId = useId();
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const [scanning, setScanning] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const rewind = useRef<Animation | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const faceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneRef = useRef(false);
  // Czy kliknięcie poprzedziło wciśnięcie wskaźnika albo klawisza.
  const pressed = useRef(false);
  const confirmRef = useRef(p.onConfirm);
  confirmRef.current = p.onConfirm;

  const cancel = () => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    if (fill.current && window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
      const scale = new DOMMatrixReadOnly(getComputedStyle(fill.current).transform).a;
      rewind.current = fill.current.animate(
        [{ transform: `scaleX(${scale})` }, { transform: 'scaleX(0)' }],
        { duration: 360, easing: 'cubic-bezier(.2,.85,.25,1)' },
      );
    }
    timer.current = null;
    setHolding(false);
  };

  const confirm = () => {
    timer.current = null;
    doneRef.current = true;
    setDone(true);
    setHolding(false);
    confirmRef.current();
  };

  const scan = () => {
    timer.current = null;
    doneRef.current = true;
    setDone(true);
    setHolding(false);
    setScanning(true);
    faceTimer.current = setTimeout(() => { faceTimer.current = null; setScanning(false); confirmRef.current(); }, FACE_ID_MS);
  };

  const start = () => {
    pressed.current = true;
    if (p.disabled || doneRef.current || timer.current) return;
    rewind.current?.cancel();
    setHolding(true);
    timer.current = setTimeout(scan, holdMs);
  };

  const onClick = () => {
    const wasPressed = pressed.current;
    pressed.current = false;
    if (wasPressed || p.disabled || doneRef.current || timer.current) return;
    confirm();
  };

  useEffect(() => () => {
    rewind.current?.cancel();
    if (timer.current) clearTimeout(timer.current);
    if (faceTimer.current) clearTimeout(faceTimer.current);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    start();
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    // Klawisz z wyłączonym domyślnym działaniem nie wywoła kliknięcia.
    pressed.current = false;
    cancel();
  };

  return (
    <div className="hold">
      <button
        ref={button}
        type="button"
        className={`n-btn hold-btn${holding ? ' holding' : ''}${done ? ' done' : ''}`}
        style={{ '--hold-ms': `${holdMs}ms` } as CSSProperties}
        disabled={p.disabled || done}
        aria-describedby={hintId}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); start(); }}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={cancel}
        onClick={onClick}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span ref={fill} className="hold-fill" aria-hidden="true" />
        <span className="hold-label">{p.label}</span>
      </button>
      <p className="hold-hint" id={hintId}>{p.holdLabel}</p>
      {scanning ? createPortal(<FaceId />, button.current?.closest('.app') ?? document.body) : null}
    </div>
  );
}
