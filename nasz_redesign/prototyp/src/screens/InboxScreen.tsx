import { relativeAgo } from '../lib/dates';
import { plural } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { Icon } from '../ui/Icon';
import { LargeTitle } from '../ui/LargeTitle';
import { NavBar } from '../ui/NavBar';
import { useNav } from './useNav';

export function InboxScreen() {
  const { persona, personaState } = useApp();
  const nav = useNav();
  const letters = [...persona.inbox].sort((a, b) => a.receivedDaysAgo - b.receivedDaysAgo);
  const unread = letters.filter((l) => !personaState.readLetters.includes(l.id)).length;
  return (
    <div className="screen inbox">
      <NavBar title="" onBack={nav.pop} />
      <LargeTitle title="Skrzynka"
        subtitle={unread === 0 ? 'Wszystko przeczytane.' : `${unread} ${plural(unread, 'nieprzeczytane pismo', 'nieprzeczytane pisma', 'nieprzeczytanych pism')}`} />
      <div className="n-grp">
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
                    <b>{l.subject}</b>
                    <small>{l.from}</small>
                    {isUnread ? <span className="sr-only">, nieprzeczytane</span> : null}
                  </span>
                  <em>{relativeAgo(l.receivedDaysAgo)}</em>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
