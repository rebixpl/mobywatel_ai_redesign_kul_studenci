import { useId, useState } from 'react';

/** Przełącznik z `role="switch"`. Nazwą jest etykieta, podpowiedź jest opisem. */
export function Switch(p: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  // Gałka rozciąga się w drodze dopiero po kliknięciu, żeby nie jechała przy otwarciu ekranu.
  const [moved, setMoved] = useState(false);
  return (
    <button type="button" role="switch" aria-checked={p.checked} className={`n-r n-switch${moved ? ' moved' : ''}`}
      aria-labelledby={`${id}-l`} aria-describedby={p.hint ? `${id}-h` : undefined}
      onClick={() => { setMoved(true); p.onChange(!p.checked); }}>
      <span className="tx">
        <b id={`${id}-l`}>{p.label}</b>
        {p.hint ? <small id={`${id}-h`}>{p.hint}</small> : null}
      </span>
      <span className="track" aria-hidden="true"><span className="knob" /></span>
    </button>
  );
}
