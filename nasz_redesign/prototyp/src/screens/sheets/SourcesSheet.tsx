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
        <SourceNote sources={def.sources} label={(s) => fill(s.label)}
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
        <div className="n-grp facts">
          {facts.map(([label, value]) => (
            <div className="n-r n-kv" key={label}><span className="tx"><small>{t(label)}</small><b>{value}</b></span></div>
          ))}
        </div>
      ) : null}
      {item.detail ? <p className="sheet-text">{fill(item.detail)}</p> : null}
      {item.documentId || item.section === 'upcoming' ? (
        <div className="sheet-actions">
          {item.documentId ? (
            <Button variant="tint" onClick={() => nav.push({ name: 'document', documentId: item.documentId! })}>{t('Pokaż dokument')}</Button>
          ) : null}
          {item.section === 'upcoming' ? (
            <button type="button" className="n-link save-exit" onClick={() => { dispatch({ type: 'hideItem', itemId: item.id }); nav.closeSheet(); }}>
              {t('Nie przypominaj o tym')}
            </button>
          ) : null}
        </div>
      ) : null}
      <SourceNote sources={item.sources} label={(s) => fill(s.label)}
        onOpen={(l) => nav.openSource(l, { name: 'sources', itemId: item.id })} />
    </Sheet>
  );
}
