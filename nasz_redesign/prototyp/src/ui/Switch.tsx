/** Przełącznik z `role="switch"`. */
export function Switch(p: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={p.checked} className="n-r n-switch" onClick={() => p.onChange(!p.checked)}>
      <span className="tx"><b>{p.label}</b>{p.hint ? <small>{p.hint}</small> : null}</span>
      <span className="track" aria-hidden="true"><span className="knob" /></span>
    </button>
  );
}
