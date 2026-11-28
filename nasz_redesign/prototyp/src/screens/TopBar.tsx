import type { ReactNode } from 'react';
import emblem from '../assets/marka/godlo.svg';
import { plural } from '../i18n';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Icon } from '../ui/Icon';
import { useNav } from './useNav';

const UNREAD = {
  pl: ['nieprzeczytana', 'nieprzeczytane', 'nieprzeczytanych'],
  uk: ['непрочитаний', 'непрочитані', 'непрочитаних'],
  en: ['unread', 'unread', 'unread'],
} as const;

/**
 * Nagłówek zakładek: godło (wraca do „Dziś”), duży tytuł ekranu w jednym rzędzie ze Skrzynką i profilem. Język zmienia się w profilu.
 */
export function TopBar(p: { title: ReactNode; subtitle?: ReactNode }) {
  const { persona, personaState } = useApp();
  const nav = useNav();
  const t = useT();
  const unread = persona.inbox.filter((l) => !personaState.deletedLetters.includes(l.id) && !personaState.readLetters.includes(l.id) && !personaState.archivedLetters.includes(l.id)).length;
  const inboxLabel = unread === 0
    ? t('Skrzynka, brak nieprzeczytanych')
    : t('Skrzynka, {n} {word}', { n: unread, word: plural(t.lang, unread, UNREAD[t.lang]) });
  return (
    <div className="n-ltw n-ltw-bar">
      <div className="n-top">
        <button type="button" className="n-home" aria-label={t('Strona główna')} onClick={() => nav.tab('today')}>
          <img src={emblem} alt="" />
        </button>
        <h1 className="n-lt" tabIndex={-1}>{p.title}</h1>
        <span className="n-tools">
          <button type="button" className="n-circ glass" aria-label={inboxLabel} onClick={() => nav.push({ name: 'inbox' })}>
            <Icon name="mail" />
            {unread > 0 ? <span className="dot" /> : null}
          </button>
          <button type="button" className="n-circ av glass" aria-label={t('Profil: {name}', { name: `${persona.firstName} ${persona.lastName}` })}
            onClick={() => nav.sheet({ name: 'profile' })}>
            <img src={persona.photo} alt="" />
          </button>
        </span>
      </div>
      {p.subtitle ? <p className="n-ls">{p.subtitle}</p> : null}
    </div>
  );
}
