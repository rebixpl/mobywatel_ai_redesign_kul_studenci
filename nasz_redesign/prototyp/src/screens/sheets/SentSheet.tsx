import { useT } from '../../i18n/useT';
import { addDays, formatShort } from '../../lib/dates';
import { useApp } from '../../state/AppProvider';
import type { SheetState } from '../../state/types';
import { Sheet } from '../../ui/Sheet';
import { StatusRow } from '../../ui/StatusRow';
import { useNav } from '../useNav';
import { Group } from '../../ui/Group';
import { InfoRow } from '../../ui/InfoRow';

/**
 * Wcześniej złożony wniosek: na górze karta stanu (kiedy, co teraz, dokąd, numer), niżej to, co było we wniosku.
 * Nazwy urzędów i dane zostają po polsku, jak w urzędzie.
 */
export function SentSheet({ sentId, back }: { sentId: string; back?: Exclude<SheetState, null> }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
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
      <Group label={t('Co jest we wniosku')} heading="h3" className="facts">
        {doc.fields.map((f) => <InfoRow key={f.label} label={t(f.label)} value={f.value} lang="pl" />)}
      </Group>
    </Sheet>
  );
}
