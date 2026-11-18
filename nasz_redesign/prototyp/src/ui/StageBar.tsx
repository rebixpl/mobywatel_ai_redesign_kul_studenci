import { STAGE_TEXT } from './stageText';

export function StageBar(p: { stages: { short: string; state: 'done' | 'now' | 'todo' }[] }) {
  const i = p.stages.findIndex((s) => s.state === 'now');
  const next = p.stages[i + 1];
  const caption = i < 0 ? null
    : `Krok ${i + 1} z ${p.stages.length}: ${p.stages[i]!.short}${next ? `, potem ${next.short.toLowerCase()}` : ''}`;
  return (
    <div className="n-stagebar">
      <ol className="n-steps">
        {p.stages.map((s, k) => (
          <li key={k} className={s.state === 'todo' ? undefined : s.state}>
            <span className="sr-only">{s.short}, {STAGE_TEXT[s.state]}</span>
          </li>
        ))}
      </ol>
      {caption ? <p className="n-steps-cap" aria-hidden="true">{caption}</p> : null}
    </div>
  );
}
