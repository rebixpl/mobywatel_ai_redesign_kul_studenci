import { useId } from 'react';
import { useT } from '../../i18n/useT';
import { addDays, formatShort } from '../../lib/dates';
import { useApp } from '../../state/AppProvider';
import type { SheetState } from '../../state/types';
import { Sheet } from '../../ui/Sheet';
import { StatusRow } from '../../ui/StatusRow';
import { useNav } from '../useNav';

/**
 * Wcześniej złożony wniosek: na górze karta stanu (kiedy, co teraz, dokąd, numer), niżej to, co było we wniosku.
 * Nazwy urzędów i dane zostają po polsku, jak w urzędzie.
 */
export function SentSheet({ sentId, back }: { sentId: string; back?: Exclude<SheetState, null> }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const fieldsId = useId();
  const doc = persona.sent?.find((d) => d.id === sentId);
  if (!doc) return null;
  return (
    <Sheet title={t(doc.title)} onClose={nav.closeSheet} onBack={back ? () => nav.sheetBack(back) : undefined}>
      <section className="n-casest sent-state" aria-label={t('Stan wniosku')}>
        <StatusRow tone="ok" title={t('Złożono {date}', { date: formatShort(addDays(now, -doc.sentDaysAgo), t.lang) })}
          subtitle={t(doc.status)} />
        <dl className="sent-meta">
          <div><dt>{t('Do kogo')}</dt><dd lang="pl">{doc.to}</dd></div>
          <div><dt>{t('Numer wniosku')}</dt><dd lang="pl">{doc.reference}</dd></div>
        </dl>
      </section>
      <section className="n-grp-wrap">
        <h3 className="n-sec" id={fieldsId}>{t('Co jest we wniosku')}</h3>
        <div className="n-grp facts" role="group" aria-labelledby={fieldsId}>
          {doc.fields.map((f) => (
            <div className="n-r n-kv" key={f.label}><span className="tx"><small>{t(f.label)}</small><b lang="pl">{f.value}</b></span></div>
          ))}
        </div>
      </section>
      <p className="n-note">{t('Dokument przykładowy')}</p>
    </Sheet>
  );
}
