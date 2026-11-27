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
import { Icon } from '../ui/Icon';
import { SwipeRow, useUndo } from '../ui/SwipeRow';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Skrzynka albo jej Archiwum (`archive`). Pismo przesunięte w lewo idzie do Archiwum (w Archiwum: wraca), z „Cofnij” na dole. */
export function InboxScreen({ archive = false }: { archive?: boolean }) {
  const { persona, personaState, now, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const undo = useUndo();
  const inArchive = (l: Letter) => personaState.archivedLetters.includes(l.id);
  const letters = persona.inbox.filter((l) => !personaState.deletedLetters.includes(l.id) && inArchive(l) === archive).sort((a, b) => a.receivedDaysAgo - b.receivedDaysAgo);
  const move = (l: Letter) => {
    dispatch({ type: 'archiveLetter', letterId: l.id, archived: !archive });
    undo.show(t(archive ? 'Pismo wróciło do Skrzynki.' : 'Pismo jest w Archiwum.'), () => dispatch({ type: 'archiveLetter', letterId: l.id, archived: archive }), l.id);
  };
  const isUnread = (l: Letter) => !personaState.readLetters.includes(l.id);
  // Pismo czeka na odpowiedź, dopóki sprawa na Dziś pokazuje termin: także gdy nie wiadomo, czy wysyłka dotarła.
  const dueIn = (l: Letter) => {
    const def = l.caseId ? CASES[l.caseId] : undefined;
    const action = def ? heroAction(def, personaState.cases[def.id] ?? initialCaseState(def)) : null;
    return def && action && action !== 'details' ? def.deadlineInDays : undefined;
  };
  // W Archiwum bez podziału: to, co odłożone, nie czeka na odpowiedź w tym widoku.
  const todo = archive ? [] : letters.filter((l) => dueIn(l) !== undefined);
  const rest = archive ? letters : letters.filter((l) => dueIn(l) === undefined);

  // Nadawca i data w jednej linii, temat na całą szerokość; pod pismem do odpowiedzi termin jak na karcie sprawy na Dziś.
  const list = (items: Letter[]) => (
    <ul>
      {items.map((l) => {
        const days = archive ? undefined : dueIn(l);
        return (
          <li key={l.id}>
            <SwipeRow id={l.id} label={t(archive ? 'Przywróć' : 'Archiwizuj')} icon="archive" last={items.length === 1} onDone={() => move(l)}
              rightAction={archive ? { label: t('Usuń'), onRelease: () => nav.sheet({ name: 'deleteLetter', letterId: l.id }) } : undefined}>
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
            </SwipeRow>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="screen inbox">
      <NavBar large title={t(archive ? 'Archiwum' : 'Skrzynka')} onBack={nav.pop}
        trailing={archive ? undefined : (
          <button type="button" className="n-circ glass" aria-label={t('Archiwum')} onClick={() => nav.push({ name: 'inbox', archive: true })}>
            <Icon name="archive" />
          </button>
        )} />
      {todo.length > 0 ? (
        <section className="n-grp-wrap inbox-todo" role="group" aria-label={t('Do odpowiedzi')}>
          <Group>{list(todo)}</Group>
        </section>
      ) : null}
      {rest.length > 0 ? <Group label={todo.length > 0 ? t('Pozostałe pisma') : undefined}>{list(rest)}</Group> : null}
      {letters.length === 0 ? (
        <div className={archive ? 'empty-state centered-empty' : 'empty-state'}>
          <Icon name="archive" />
          {archive ? <>
            <h2>{t('Archiwum jest puste')}</h2>
            <p>{t('W Skrzynce przesuń pismo w lewo, aby je tutaj przenieść.')}</p>
          </> : <p>{t('Wszystkie pisma są w Archiwum.')}</p>}
        </div>
      ) : null}
      {undo.bar}
    </div>
  );
}
