import { useEffect } from 'react';
import { useT } from '../../i18n/useT';
import { addDays, formatNumeric, formatShort } from '../../lib/dates';
import { fillTemplate } from '../../lib/template';
import { keepHyphen } from '../../lib/text';
import { useApp } from '../../state/AppProvider';
import type { SheetState } from '../../state/types';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

export function LetterSheet({ letterId, back }: { letterId: string; back?: Exclude<SheetState, null> }) {
  const { persona, now, state, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const letter = persona.inbox.find((l) => l.id === letterId);

  useEffect(() => {
    if (letter) dispatch({ type: 'markLetterRead', letterId: letter.id });
  }, [letter, dispatch]);

  if (!letter) return null;
  const top = state.nav.stack[state.nav.stack.length - 1];
  const onThisCase = top?.name === 'case' && top.caseId === letter.caseId;

  return (
    <Sheet title={letter.subject} titleLang="pl" onClose={nav.closeSheet} onBack={back ? () => nav.sheetBack(back) : undefined}>
      <div className="letter">
        <p className="letter-from" lang="pl">{letter.from}</p>
        <p className="letter-meta">
          {t('Pismo z dnia {date}, odebrane {received}', {
            date: formatNumeric(addDays(now, -letter.datedDaysAgo)),
            received: formatShort(addDays(now, -letter.receivedDaysAgo), t.lang),
          })}
        </p>
        {t.lang !== 'pl' ? <p className="letter-note">{t('Treść po polsku, tak jak w urzędzie')}</p> : null}
        <div className="letter-body" lang="pl">
          {letter.body.map((para, i) => <p key={i}>{keepHyphen(fillTemplate(para, now))}</p>)}
        </div>
        <p className="letter-note">{t('Pismo przykładowe')}</p>
      </div>
      {letter.caseId && !onThisCase ? (
        <Button onClick={() => { nav.closeSheet(); nav.push({ name: 'case', caseId: letter.caseId! }); }}>{t('Przejdź do sprawy')}</Button>
      ) : null}
    </Sheet>
  );
}
