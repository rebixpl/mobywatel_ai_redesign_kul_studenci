import { plural } from '../i18n';
import { useT } from '../i18n/useT';
import { addDays, formatNumeric, relativeAgo } from '../lib/dates';
import { useApp } from '../state/AppProvider';
import { Icon } from '../ui/Icon';
import { LargeTitle } from '../ui/LargeTitle';
import { NavBar } from '../ui/NavBar';
import { useNav } from './useNav';
import { Group } from '../ui/Group';

const UNREAD = {
  pl: ['nieprzeczytane pismo', 'nieprzeczytane pisma', 'nieprzeczytanych pism'],
  uk: ['непрочитаний лист', 'непрочитані листи', 'непрочитаних листів'],
  en: ['unread letter', 'unread letters', 'unread letters'],
} as const;

export function InboxScreen() {
  const { persona, personaState, now } = useApp();
  const nav = useNav();
  const t = useT();
  const letters = [...persona.inbox].sort((a, b) => a.receivedDaysAgo - b.receivedDaysAgo);
  const unread = letters.filter((l) => !personaState.readLetters.includes(l.id)).length;
  return (
    <div className="screen inbox">
      <NavBar title="" onBack={nav.pop} />
      <LargeTitle title={t('Skrzynka')}
        subtitle={unread === 0 ? t('Wszystko przeczytane.') : `${unread} ${plural(t.lang, unread, UNREAD[t.lang])}`} />
      <Group>
        <ul>
          {letters.map((l) => {
            const isUnread = !personaState.readLetters.includes(l.id);
            return (
              <li key={l.id}>
                <button type="button" className={`n-r n-r-btn letter-row${isUnread ? ' unread' : ''}`}
                  onClick={() => nav.sheet({ name: 'letter', letterId: l.id })}>
                  <span className="unread-dot" aria-hidden="true" />
                  <span className="n-ic blue"><Icon name="mail" /></span>
                  <span className="tx">
                    <b lang="pl">{l.subject}</b>
                    <small lang="pl">{l.from}</small>
                    {isUnread ? <span className="sr-only">, {t('nieprzeczytane')}</span> : null}
                  </span>
                  <em>{l.receivedDaysAgo > 30 ? formatNumeric(addDays(now, -l.receivedDaysAgo)) : relativeAgo(l.receivedDaysAgo, t.lang)}</em>
                </button>
              </li>
            );
          })}
        </ul>
      </Group>
    </div>
  );
}
