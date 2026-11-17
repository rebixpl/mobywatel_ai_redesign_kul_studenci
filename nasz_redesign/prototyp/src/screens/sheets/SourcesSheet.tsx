import { CASES } from '../../domain/cases';
import type { Source } from '../../domain/types';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

function SourceList({ sources }: { sources: Source[] }) {
  const { now } = useApp();
  return (
    <Group label="Źródła">
      {sources.map((s, i) => (
        <Row key={i} icon={{ name: 'doc', tint: 'blue' }} title={fillTemplate(s.label, now)}
          subtitle={s.detail ? fillTemplate(s.detail, now) : undefined} />
      ))}
    </Group>
  );
}

const WHY = 'Aplikacja pokazuje to, bo dotyczy Twoich dokumentów i pism.';

/** „Skąd to wiem?" dla pozycji z Dziś albo dla sprawy. */
export function SourcesSheet(p: { itemId?: string; caseId?: string }) {
  const { persona, now, dispatch } = useApp();
  const nav = useNav();

  if (p.caseId) {
    const def = CASES[p.caseId];
    if (!def) return null;
    return (
      <Sheet title="Skąd to wiem?" onClose={nav.closeSheet}>
        <p className="sheet-lead">{fillTemplate(def.title, now)}</p>
        <SourceList sources={def.sources} />
        <p className="n-note">{WHY}</p>
      </Sheet>
    );
  }

  const item = persona.today.find((i) => i.id === p.itemId);
  if (!item) return null;
  return (
    <Sheet title="Skąd to wiem?" onClose={nav.closeSheet}>
      <p className="sheet-lead">{fillTemplate(item.title, now)}</p>
      {item.detail ? <p className="sheet-text">{fillTemplate(item.detail, now)}</p> : null}
      <SourceList sources={item.sources} />
      <p className="n-note">{WHY}</p>
      <div className="sheet-actions">
        {item.documentId ? (
          <Button variant="tint" onClick={() => nav.push({ name: 'document', documentId: item.documentId! })}>Pokaż dokument</Button>
        ) : null}
        {item.section === 'upcoming' ? (
          <Button variant="secondary" onClick={() => { dispatch({ type: 'hideItem', itemId: item.id }); nav.closeSheet(); }}>
            Nie pokazuj tej podpowiedzi
          </Button>
        ) : null}
      </div>
    </Sheet>
  );
}
