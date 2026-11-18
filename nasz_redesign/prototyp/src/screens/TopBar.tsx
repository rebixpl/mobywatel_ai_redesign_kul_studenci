import { useApp } from '../state/AppProvider';
import { plural } from '../lib/text';
import { Icon } from '../ui/Icon';
import { useNav } from './useNav';

/** Nagłówek zakładek: znak aplikacji, Skrzynka z licznikiem, profil. */
export function TopBar() {
  const { persona, personaState } = useApp();
  const nav = useNav();
  const unread = persona.inbox.filter((l) => !personaState.readLetters.includes(l.id)).length;
  const inboxLabel = unread === 0
    ? 'Skrzynka, brak nieprzeczytanych'
    : `Skrzynka, ${unread} ${plural(unread, 'nieprzeczytana', 'nieprzeczytane', 'nieprzeczytanych')}`;
  return (
    <div className="n-top">
      <span className="n-circ n-logo glass" aria-hidden="true" />
      <span className="n-tools">
        <button type="button" className="n-circ glass" aria-label={inboxLabel} onClick={() => nav.push({ name: 'inbox' })}>
          <Icon name="mail" />
          {unread > 0 ? <span className="dot" /> : null}
        </button>
        <button type="button" className="n-circ av glass" aria-label={`Profil: ${persona.firstName} ${persona.lastName}`}
          onClick={() => nav.sheet({ name: 'profile' })}>
          {persona.initials}
        </button>
      </span>
    </div>
  );
}
