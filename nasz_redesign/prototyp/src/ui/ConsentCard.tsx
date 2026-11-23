import { useId } from 'react';
import type { ReactNode } from 'react';
import { useT } from '../i18n/useT';
import { HoldButton } from './HoldButton';
import { Icon } from './Icon';

export interface ConsentRow { label: string; source: string; value: string; editable: boolean }

/**
 * Karta zgody w czacie: co agent przygotował, każde pole ze źródłem, a wysłanie albo zapłata tylko przez przytrzymanie.
 * `attempt` zmienia się przy ponowieniu, bo przycisk przytrzymania po potwierdzeniu się blokuje.
 */
export function ConsentCard(p: {
  heading: string; title: string; to: string; rows: ConsentRow[];
  confirmLabel: string; holdLabel: string; note?: string; status?: ReactNode;
  canConfirm: boolean; attempt?: number; onConfirm: () => void; onEdit?: (index: number) => void;
}) {
  const t = useT();
  const baseId = useId();
  return (
    <section className="consent ai-edge" role="group" aria-label={p.heading}>
      <p className="ai-who"><Icon name="spark" />{p.heading}</p>
      <h3 lang="pl">{p.title}</h3>
      <p className="consent-to">{t('Do: {to}', { to: p.to })}</p>
      <dl className="consent-rows">
        {p.rows.map((r, i) => (
          <div key={r.label}>
            <dt id={`${baseId}-${i}`}>{r.label}<span> · {r.source}</span></dt>
            <dd lang="pl">{r.value}</dd>
            {r.editable && p.onEdit ? (
              <button type="button" className="n-link" onClick={() => p.onEdit!(i)}
                aria-describedby={`${baseId}-${i}`}>{t('Zmień')}</button>
            ) : null}
          </div>
        ))}
      </dl>
      {p.status ? <div className="consent-status" role="status">{p.status}</div> : null}
      {p.canConfirm ? (
        <>
          <HoldButton key={p.attempt ?? 0} label={p.confirmLabel} holdLabel={p.holdLabel} onConfirm={p.onConfirm} />
          {p.note ? <p className="consent-note">{p.note}</p> : null}
        </>
      ) : null}
    </section>
  );
}
