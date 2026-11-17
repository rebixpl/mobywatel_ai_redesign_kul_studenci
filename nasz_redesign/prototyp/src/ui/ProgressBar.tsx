export function ProgressBar(p: { current: number; total: number }) {
  return (
    <div
      className="n-prog"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={p.total}
      aria-valuenow={p.current}
      aria-label={`Pytanie ${p.current} z ${p.total}`}
      style={{ gridTemplateColumns: `repeat(${p.total}, 1fr)` }}
    >
      {Array.from({ length: p.total }, (_, i) => (
        <i key={i} className={i < p.current ? 'on' : undefined} />
      ))}
    </div>
  );
}
