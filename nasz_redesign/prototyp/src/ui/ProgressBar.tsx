import { useT } from '../i18n/useT';

export function ProgressBar(p: { current: number; total: number }) {
  const t = useT();
  return (
    <div
      className="n-prog"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={p.total}
      aria-valuenow={p.current}
      aria-label={t('Pytanie {n} z {total}', { n: p.current, total: p.total })}
      style={{ gridTemplateColumns: `repeat(${p.total}, 1fr)` }}
    >
      {Array.from({ length: p.total }, (_, i) => (
        <i key={i} className={i < p.current ? 'on' : undefined} />
      ))}
    </div>
  );
}
