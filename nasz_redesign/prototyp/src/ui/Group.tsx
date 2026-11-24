import { useId } from 'react';
import type { ReactNode, Ref } from 'react';

/**
 * Biała zgrupowana lista. Z etykietą: nagłówek sekcji nad kartą i `role="group"`; `action` stoi w nagłówku po prawej.
 * `quiet`: wiersze drugiego planu. `className`: wariant listy (np. `facts`).
 */
export function Group(p: {
  children: ReactNode; label?: string; quiet?: boolean; leaving?: boolean; entering?: boolean;
  className?: string; action?: ReactNode; heading?: 'h2' | 'h3'; lang?: string;
  /** Nagłówek dostaje fokus z kodu (np. po rozwinięciu sekcji). */
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const id = useId();
  const cls = ['n-grp', p.quiet && 'quiet', p.className].filter(Boolean).join(' ');
  if (!p.label) return <div className={cls} lang={p.lang}>{p.children}</div>;
  const H = p.heading ?? 'h2';
  const head = <H className="n-sec" id={id} ref={p.headingRef} tabIndex={p.headingRef ? -1 : undefined}>{p.label}</H>;
  return (
    <section className={`n-grp-wrap${p.leaving ? ' out' : p.entering ? ' in' : ''}`}>
      {p.action ? <div className="sec-head">{head}{p.action}</div> : head}
      <div className={cls} role="group" aria-labelledby={id} lang={p.lang}>{p.children}</div>
    </section>
  );
}
