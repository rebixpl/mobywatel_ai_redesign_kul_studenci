import { useId } from 'react';
import type { ReactNode } from 'react';

/** Biała zgrupowana lista. Z etykietą: nagłówek sekcji nad kartą i `role="group"`. `quiet`: wiersze drugiego planu. */
export function Group(p: { children: ReactNode; label?: string; quiet?: boolean; leaving?: boolean; entering?: boolean }) {
  const id = useId();
  if (!p.label) return <div className="n-grp">{p.children}</div>;
  return (
    <section className={`n-grp-wrap${p.leaving ? ' out' : p.entering ? ' in' : ''}`}>
      <h2 className="n-sec" id={id}>{p.label}</h2>
      <div className={p.quiet ? 'n-grp quiet' : 'n-grp'} role="group" aria-labelledby={id}>{p.children}</div>
    </section>
  );
}
