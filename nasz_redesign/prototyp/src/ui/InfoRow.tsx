import type { ReactNode } from 'react';

/** Wiersz „etykieta nad wartością” (dane dokumentu, sprawdzenie wniosku). `action`: przycisk na końcu, np. „Zmień”. */
export function InfoRow(p: { label: ReactNode; value: ReactNode; lang?: string; labelId?: string; action?: ReactNode }) {
  return (
    <div className="n-r n-kv">
      <span className="tx"><small id={p.labelId}>{p.label}</small><b lang={p.lang}>{p.value}</b></span>
      {p.action}
    </div>
  );
}
