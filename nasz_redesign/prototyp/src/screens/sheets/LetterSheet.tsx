import { useEffect } from 'react';
import { useT } from '../../i18n/useT';
import { addDays, formatNumeric, formatShort } from '../../lib/dates';
import { fillTemplate } from '../../lib/template';
import { keepHyphen } from '../../lib/text';
import { useApp } from '../../state/AppProvider';
import type { SheetState } from '../../state/types';
import { AgentNote } from '../../ui/AgentNote';
import { Button } from '../../ui/Button';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Icon } from '../../ui/Icon';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';
import { CASES } from '../../domain/cases';
import { initialCaseState } from '../../domain/caseEngine';
import { heroAction } from '../../domain/caseSelectors';
import { AGENT_LABEL } from '../caseEntry';

export function LetterSheet({ letterId, back }: { letterId: string; back?: Exclude<SheetState, null> }) {
  const { persona, personaState, now, state, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const letter = persona.inbox.find((l) => l.id === letterId);

  useEffect(() => {
    if (letter) dispatch({ type: 'markLetterRead', letterId: letter.id });
  }, [letter, dispatch]);

  if (!letter) return null;
  const top = state.nav.stack[state.nav.stack.length - 1];
  const onThisCase = top?.name === 'case' && top.caseId === letter.caseId;
  // Sprawa z tego pisma, jeszcze do załatwienia: główny przycisk prowadzi do asystenta.
  const def = letter.caseId ? CASES[letter.caseId] : undefined;
  const hero = def ? heroAction(def, personaState.cases[def.id] ?? initialCaseState(def)) : null;
  const action = hero === 'start' || hero === 'resume' ? hero : null;
  const archived = personaState.archivedLetters.includes(letter.id);

  return (
    <Sheet title={letter.subject} titleLang="pl" onClose={nav.closeSheet} onBack={back ? () => nav.sheetBack(back) : undefined}>
      {letter.agentSummary ? <AgentNote text={t(letter.agentSummary)} /> : null}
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
      </div>
      {letter.attachment && letter.caseId ? (
        <Group>
          <Row icon={{ name: 'doc', tint: 'blue' }} title={fillTemplate(letter.attachment, now)} subtitle={t('Załącznik PDF')} chevron
            onClick={() => { nav.closeSheet(); nav.push({ name: 'pdf', caseId: letter.caseId! }); }} />
        </Group>
      ) : null}
      {letter.caseId && action ? (
        <Button icon="spark" onClick={() => { nav.closeSheet(); nav.push({ name: 'assistant', start: letter.caseId! }); }}>{t(AGENT_LABEL[action])}</Button>
      ) : null}
      {letter.caseId && !onThisCase ? (
        <Button variant={action ? 'secondary' : 'primary'} onClick={() => { nav.closeSheet(); nav.push({ name: 'case', caseId: letter.caseId! }); }}>{t('Przejdź do sprawy')}</Button>
      ) : null}
      {/* Odłożenie pisma bez gestu: to samo co przesunięcie w lewo w Skrzynce. */}
      {!personaState.deletedLetters.includes(letter.id) && <button type="button" className="n-link letter-archive" onClick={() => {
        dispatch({ type: 'archiveLetter', letterId: letter.id, archived: !archived });
        nav.closeSheet();
      }}>
        <Icon name="archive" />{t(archived ? 'Przywróć do Skrzynki' : 'Przenieś do Archiwum')}
      </button>}
      {archived && <button type="button" className="n-link" onClick={() => nav.sheet({ name: 'deleteLetter', letterId })}>
        <Icon name="trash" />{t('Usuń')}
      </button>}
    </Sheet>
  );
}

export function DeleteLetterSheet({ letterId }: { letterId: string }) {
  const { persona, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const letter = persona.inbox.find((l) => l.id === letterId);
  return (
    <Sheet title={t('Usunąć pismo z Archiwum?')} onClose={nav.closeSheet}>
      <p className="sheet-lead" lang="pl">{letter?.subject}</p>
      <p className="sheet-text">{t('Tej czynności nie można cofnąć.')}</p>
      <Button variant="secondary" onClick={nav.closeSheet}>{t('Anuluj')}</Button>
      <Button onClick={() => { dispatch({ type: 'deleteLetter', letterId }); nav.closeSheet(); }}>{t('Usuń')}</Button>
    </Sheet>
  );
}
