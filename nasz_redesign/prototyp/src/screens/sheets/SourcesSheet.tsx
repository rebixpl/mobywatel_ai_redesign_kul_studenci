import { CASES } from '../../domain/cases';
import { useT } from '../../i18n/useT';
import { addDays, countdown, formatLong, relativeAgo } from '../../lib/dates';
import { fillTemplate } from '../../lib/template';
import { formatPLN } from '../../lib/text';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { SourceNote } from '../../ui/SourceNote';
import { useNav } from '../useNav';
import { Group } from '../../ui/Group';
import { InfoRow } from '../../ui/InfoRow';

const WHY = 'Widzisz to, bo dotyczy Twoich dokumentów lub pism.';

/** Szczegóły pozycji z Dziś (najpierw fakty i opis, źródła cicho na dole) albo „Skąd te informacje?” dla sprawy. */
export function SourcesSheet(p: { itemId?: string; caseId?: string }) {
  const { persona, now, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const fill = (s: string) => fillTemplate(t(s), now, t.lang);

  if (p.caseId) {
    const def = CASES[p.caseId];
    if (!def) return null;
    return (
      <Sheet title={t('Skąd te informacje?')} onClose={nav.closeSheet}>
        <p className="sheet-lead">{fill(def.title)}</p>
        <p className="sheet-text">{t(WHY)}</p>
        <SourceNote heading sources={def.sources} format={fill}
          onOpen={(l) => nav.openSource(l, { name: 'caseSources', caseId: p.caseId! })} />
      </Sheet>
    );
  }

  const item = persona.today.find((i) => i.id === p.itemId);
  if (!item) return null;
  const facts: [string, string][] = [];
  if (item.dueInDays !== undefined) {
    facts.push(['Termin', `${formatLong(addDays(now, item.dueInDays), t.lang)}, ${countdown(item.dueInDays, t.lang)}`]);
  }
  if (item.amount !== undefined) facts.push(['Kwota', formatPLN(item.amount)]);
  if (item.agoDays !== undefined) facts.push(['Ostatnia zmiana', relativeAgo(item.agoDays, t.lang)]);
  return (
    <Sheet title={fill(item.title)} onClose={nav.closeSheet}>
      {/* Bez podtytułu, gdy opis zaczyna się od tego samego („Polisa w Warcie. Zwykle…”). */}
      {item.detail?.startsWith(item.subtitle) ? null : <p className="sheet-sub">{fill(item.subtitle)}</p>}
      {facts.length ? (
        <Group className="facts">
          {facts.map(([label, value]) => <InfoRow key={label} label={t(label)} value={value} />)}
        </Group>
      ) : null}
      {item.detail ? <p className="sheet-text">{fill(item.detail)}</p> : null}
      {/* Skąd to wiemy: karta jak „Termin” wyżej, przed przyciskami, które zawsze stoją na dole. */}
      <div className="src-card">
        <SourceNote heading sources={item.sources} format={fill}
          onOpen={(l) => nav.openSource(l, { name: 'sources', itemId: item.id })} />
      </div>
      {/* „Nie przypominaj” przy każdej pozycji, także w „Nie musisz nic robić”: to samo co przesunięcie wiersza w lewo. */}
      <div className="sheet-actions">
        {item.documentId ? (
          <Button variant="tint" onClick={() => nav.push({ name: 'document', documentId: item.documentId! })}>{t('Pokaż dokument')}</Button>
        ) : null}
        <button type="button" className="n-link save-exit" onClick={() => { dispatch({ type: 'hideItem', itemId: item.id }); nav.closeSheet(); }}>
          {t('Nie przypominaj o tym')}
        </button>
      </div>
    </Sheet>
  );
}
