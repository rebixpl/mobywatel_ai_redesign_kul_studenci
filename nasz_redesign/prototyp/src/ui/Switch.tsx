import { useId } from 'react';

/** Przełącznik z `role="switch"`. Nazwą jest etykieta, podpowiedź jest opisem. */
export function Switch(p: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <button type="button" role="switch" aria-checked={p.checked} className="n-r n-switch"
      aria-labelledby={`${id}-l`} aria-describedby={p.hint ? `${id}-h` : undefined} onClick={() => p.onChange(!p.checked)}>
      <span className="tx">
        <b id={`${id}-l`}>{p.label}</b>
        {p.hint ? <small id={`${id}-h`}>{p.hint}</small> : null}
      </span>
      <span className="track" aria-hidden="true"><span className="knob" /></span>
    </button>
  );
}
