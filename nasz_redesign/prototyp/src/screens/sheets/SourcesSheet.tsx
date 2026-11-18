import { CASES } from '../../domain/cases';
import type { Source } from '../../domain/types';
import { useT } from '../../i18n/useT';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

function SourceList({ sources }: { sources: Source[] }) {
  const { now } = useApp();
  const t = useT();
  return (
    <Group label={t('Źródła')}>
      {sources.map((s, i) => (
        <Row key={i} icon={{ name: 'doc', tint: 'blue' }} title={fillTemplate(t(s.label), now, t.lang)}
          subtitle={s.detail ? fillTemplate(t(s.detail), now, t.lang) : undefined} />
      ))}
    </Group>
  );
}

const WHY = 'Aplikacja pokazuje to, bo dotyczy Twoich dokumentów i pism.';

/** „Skąd to wiem?" dla pozycji z Dziś albo dla sprawy. */
export function SourcesSheet(p: { itemId?: string; caseId?: string }) {
  const { persona, now, dispatch } = useApp();
  const nav = useNav();
  const t = useT();

  if (p.caseId) {
    const def = CASES[p.caseId];
    if (!def) return null;
    return (
      <Sheet title={t('Skąd to wiem?')} onClose={nav.closeSheet}>
        <p className="sheet-lead">{fillTemplate(t(def.title), now, t.lang)}</p>
        <SourceList sources={def.sources} />
        <p className="n-note">{t(WHY)}</p>
      </Sheet>
    );
  }

  const item = persona.today.find((i) => i.id === p.itemId);
  if (!item) return null;
  return (
    <Sheet title={t('Skąd to wiem?')} onClose={nav.closeSheet}>
      <p className="sheet-lead">{fillTemplate(t(item.title), now, t.lang)}</p>
      {item.detail ? <p className="sheet-text">{fillTemplate(t(item.detail), now, t.lang)}</p> : null}
      <SourceList sources={item.sources} />
      <p className="n-note">{t(WHY)}</p>
      <div className="sheet-actions">
        {item.documentId ? (
          <Button variant="tint" onClick={() => nav.push({ name: 'document', documentId: item.documentId! })}>{t('Pokaż dokument')}</Button>
        ) : null}
        {item.section === 'upcoming' ? (
          <Button variant="secondary" onClick={() => { dispatch({ type: 'hideItem', itemId: item.id }); nav.closeSheet(); }}>
            {t('Nie pokazuj tej podpowiedzi')}
          </Button>
        ) : null}
      </div>
    </Sheet>
  );
}
