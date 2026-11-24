import { useT } from '../i18n/useT';
import { addDays, formatNumeric, formatShort, relativeAgo, relativeDue } from '../lib/dates';
import { CASES } from '../domain/cases';
import { initialCaseState } from '../domain/caseEngine';
import { dueTone, heroAction } from '../domain/caseSelectors';
import type { Letter } from '../domain/types';
import { useApp } from '../state/AppProvider';
import { NavBar } from '../ui/NavBar';
import { toneClass } from '../ui/Row';
import { useNav } from './useNav';
import { Group } from '../ui/Group';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function InboxScreen() {
  const { persona, personaState, now } = useApp();
  const nav = useNav();
  const t = useT();
  const letters = [...persona.inbox].sort((a, b) => a.receivedDaysAgo - b.receivedDaysAgo);
  const isUnread = (l: Letter) => !personaState.readLetters.includes(l.id);
  // Pismo czeka na odpowiedź, dopóki sprawa na Dziś pokazuje termin: także gdy nie wiadomo, czy wysyłka dotarła.
  const dueIn = (l: Letter) => {
    const def = l.caseId ? CASES[l.caseId] : undefined;
    const action = def ? heroAction(def, personaState.cases[def.id] ?? initialCaseState(def)) : null;
    return def && action && action !== 'details' ? def.deadlineInDays : undefined;
  };
  const todo = letters.filter((l) => dueIn(l) !== undefined);
  const rest = letters.filter((l) => dueIn(l) === undefined);

  // Nadawca i data w jednej linii, temat na całą szerokość; pod pismem do odpowiedzi termin jak na karcie sprawy na Dziś.
  const list = (items: Letter[]) => (
    <ul>
      {items.map((l) => {
        const days = dueIn(l);
        return (
          <li key={l.id}>
            <button type="button" className="n-r-btn lt-card" onClick={() => nav.sheet({ name: 'letter', letterId: l.id })}>
              <span className={`n-r lt${isUnread(l) ? ' unread' : ''}`}>
                <span className="tx">
                  <span className="lt-top">
                    <small lang="pl">{l.from}</small>
                    <em>{l.receivedDaysAgo > 30 ? formatNumeric(addDays(now, -l.receivedDaysAgo)) : relativeAgo(l.receivedDaysAgo, t.lang)}</em>
                  </span>
                  <b lang="pl">{l.subject}</b>
                  {isUnread(l) ? <span className="sr-only">, {t('nieprzeczytane')}</span> : null}
                </span>
              </span>
              {days !== undefined ? (
                <span className="n-hdue lt-due">
                  <b className={toneClass(dueTone(days))}>{capitalize(relativeDue(days, t.lang))}</b>
                  <small>{formatShort(addDays(now, days), t.lang)}</small>
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="screen inbox">
      <NavBar large title={t('Skrzynka')} onBack={nav.pop} />
      {todo.length > 0 ? <Group label={t('Do odpowiedzi')}>{list(todo)}</Group> : null}
      {rest.length > 0 ? <Group label={todo.length > 0 ? t('Pozostałe pisma') : undefined}>{list(rest)}</Group> : null}
    </div>
  );
}
