import { STAGE_TEXT } from './stageText';

export function StageBar(p: { stages: { short: string; state: 'done' | 'now' | 'todo' }[] }) {
  return (
    <ol className="n-steps" style={{ gridTemplateColumns: `repeat(${p.stages.length}, 1fr)` }}>
      {p.stages.map((s, i) => (
        <li key={i} className={s.state === 'todo' ? undefined : s.state}>
          {s.short}
          <span className="sr-only">, {STAGE_TEXT[s.state]}</span>
        </li>
      ))}
    </ol>
  );
}
