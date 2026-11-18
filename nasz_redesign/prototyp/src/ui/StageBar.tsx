import { useT } from '../i18n/useT';
import { STAGE_TEXT } from './stageText';

export function StageBar(p: { stages: { short: string; state: 'done' | 'now' | 'todo' }[] }) {
  const t = useT();
  const i = p.stages.findIndex((s) => s.state === 'now');
  const next = p.stages[i + 1];
  const step = i < 0 ? null : t('Krok {n} z {total}: {stage}', { n: i + 1, total: p.stages.length, stage: t(p.stages[i]!.short) });
  const caption = step && next ? t('{step}, potem {next}', { step, next: t(next.short).toLowerCase() }) : step;
  return (
    <div className="n-stagebar">
      <ol className="n-steps">
        {p.stages.map((s, k) => (
          <li key={k} className={s.state === 'todo' ? undefined : s.state}>
            <span className="sr-only">{t(s.short)}, {t(STAGE_TEXT[s.state])}</span>
          </li>
        ))}
      </ol>
      {caption ? <p className="n-steps-cap" aria-hidden="true">{caption}</p> : null}
    </div>
  );
}
