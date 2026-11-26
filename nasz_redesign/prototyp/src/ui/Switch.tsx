import { useId, useState } from 'react';
import type { IconName, Tint } from '../domain/types';
import { Icon } from './Icon';

/** Przełącznik z `role="switch"`. Nazwą jest etykieta, podpowiedź jest opisem. */
export function Switch(p: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string; icon?: { name: IconName; tint: Tint } }) {
  const id = useId();
  // Gałka rozciąga się w drodze dopiero po kliknięciu, żeby nie jechała przy otwarciu ekranu.
  const [moved, setMoved] = useState(false);
  return (
    <button type="button" role="switch" aria-checked={p.checked} className={`n-r n-switch${moved ? ' moved' : ''}`}
      aria-labelledby={`${id}-l`} aria-describedby={p.hint ? `${id}-h` : undefined}
      onClick={() => { setMoved(true); p.onChange(!p.checked); }}>
      {p.icon ? <span className={`n-ic ${p.icon.tint}`}><Icon name={p.icon.name} /></span> : null}
      <span className="tx">
        <b id={`${id}-l`}>{p.label}</b>
        {p.hint ? <small id={`${id}-h`}>{p.hint}</small> : null}
      </span>
      <span className="track" aria-hidden="true"><span className="knob" /></span>
    </button>
  );
}
