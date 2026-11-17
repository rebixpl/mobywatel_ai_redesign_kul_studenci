import { useEffect } from 'react';
import { addDays, formatNumeric, formatShort } from '../../lib/dates';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

export function LetterSheet({ letterId }: { letterId: string }) {
  const { persona, now, state, dispatch } = useApp();
  const nav = useNav();
  const letter = persona.inbox.find((l) => l.id === letterId);

  useEffect(() => {
    if (letter) dispatch({ type: 'markLetterRead', letterId: letter.id });
  }, [letter, dispatch]);

  if (!letter) return null;
  const top = state.nav.stack[state.nav.stack.length - 1];
  const onThisCase = top?.name === 'case' && top.caseId === letter.caseId;

  return (
    <Sheet title={letter.subject} onClose={nav.closeSheet}>
      <div className="letter">
        <p className="letter-from">{letter.from}</p>
        <p className="letter-meta">
          Pismo z dnia {formatNumeric(addDays(now, -letter.datedDaysAgo))}, odebrane {formatShort(addDays(now, -letter.receivedDaysAgo))}
        </p>
        <div className="letter-body">
          {letter.body.map((para, i) => <p key={i}>{fillTemplate(para, now)}</p>)}
        </div>
        <p className="letter-note">Pismo przykładowe</p>
      </div>
      {letter.caseId && !onThisCase ? (
        <Button onClick={() => { nav.closeSheet(); nav.push({ name: 'case', caseId: letter.caseId! }); }}>Przejdź do sprawy</Button>
      ) : null}
    </Sheet>
  );
}
