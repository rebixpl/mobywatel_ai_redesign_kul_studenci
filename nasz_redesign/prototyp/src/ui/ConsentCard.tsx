import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { useT } from '../i18n/useT';
import { HoldButton } from './HoldButton';
import { Icon } from './Icon';
import { animates } from './Sheet';

export interface ConsentRow { label: string; source: string; value: string; editable: boolean }

/**
 * Karta zgody w czacie: co agent przygotował, każde pole ze źródłem, a wysłanie albo zapłata tylko przez przytrzymanie.
 * `attempt` zmienia się przy ponowieniu, bo przycisk przytrzymania po potwierdzeniu się blokuje.
 * `done`: po wysłaniu albo zapłacie nagłówek mówi, co się stało (zielony znak zamiast iskry). Wynik stoi też na dole, gdzie był przycisk.
 */
export function ConsentCard(p: {
  heading: string; title: string; to?: string; rows: ConsentRow[];
  confirmLabel: string; holdLabel: string; note?: string; status?: ReactNode; done?: boolean;
  canConfirm: boolean; attempt?: number; onConfirm: () => void; onEdit?: (index: number) => void;
}) {
  const t = useT();
  const baseId = useId();
  // Wynik (i komunikat o nieudanej wysyłce) pojawia się na dole długiej karty: po zmianie przewijamy do niego. Nie przy pierwszym pokazaniu.
  const statusRef = useRef<HTMLDivElement>(null);
  const shown = useRef({ done: p.done, status: Boolean(p.status) });
  useEffect(() => {
    const was = shown.current;
    shown.current = { done: p.done, status: Boolean(p.status) };
    if (was.done === p.done && was.status === Boolean(p.status)) return;
    statusRef.current?.scrollIntoView?.({ block: 'nearest', behavior: animates() ? 'smooth' : 'auto' });
  }, [p.done, Boolean(p.status)]);
  return (
    <section className={p.done ? 'consent ai-edge done' : 'consent ai-edge'} role="group" aria-label={p.heading}>
      <p className="ai-who"><Icon name={p.done ? 'check' : 'spark'} />{p.heading}</p>
      <h3 lang="pl">{p.title}</h3>
      {p.to ? <p className="consent-to">{t('Do: {to}', { to: p.to })}</p> : null}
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
      {p.status ? <div className="consent-status" role="status" ref={statusRef}>{p.status}</div> : null}
      {p.canConfirm ? (
        <>
          {p.note ? <p className="consent-note">{p.note}</p> : null}
          <HoldButton key={p.attempt ?? 0} label={p.confirmLabel} holdLabel={p.holdLabel} onConfirm={p.onConfirm} />
        </>
      ) : null}
    </section>
  );
}
