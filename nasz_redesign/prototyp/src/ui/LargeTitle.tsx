import type { Ref } from 'react';

export function LargeTitle(p: { title: string; subtitle?: string; headingRef?: Ref<HTMLHeadingElement> }) {
  return (
    <div className="n-ltw">
      <h1 className="n-lt" ref={p.headingRef} tabIndex={-1}>{p.title}</h1>
      {p.subtitle ? <p className="n-ls">{p.subtitle}</p> : null}
    </div>
  );
}
