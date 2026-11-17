import { STAGE_TEXT } from './stageText';

export function StageBar(p: { stages: { short: string; state: 'done' | 'now' | 'todo' }[] }) {
  return (
    <ol className="n-steps">
      {p.stages.map((s, i) => (
        <li key={i} className={s.state === 'todo' ? undefined : s.state}>
          <span className="n-step-label">{s.short}</span>
          <span className="sr-only">, {STAGE_TEXT[s.state]}</span>
        </li>
      ))}
    </ol>
  );
}
