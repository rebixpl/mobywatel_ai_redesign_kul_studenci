import { LANGS, plural } from '../i18n';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Flag } from '../ui/Flag';
import { Icon } from '../ui/Icon';
import { useNav } from './useNav';

const UNREAD = {
  pl: ['nieprzeczytana', 'nieprzeczytane', 'nieprzeczytanych'],
  uk: ['непрочитаний', 'непрочитані', 'непрочитаних'],
  en: ['unread', 'unread', 'unread'],
} as const;

/** Nagłówek zakładek: wybór języka (flaga), Skrzynka z licznikiem, profil. */
export function TopBar() {
  const { persona, personaState } = useApp();
  const nav = useNav();
  const t = useT();
  const unread = persona.inbox.filter((l) => !personaState.readLetters.includes(l.id)).length;
  const inboxLabel = unread === 0
    ? t('Skrzynka, brak nieprzeczytanych')
    : t('Skrzynka, {n} {word}', { n: unread, word: plural(t.lang, unread, UNREAD[t.lang]) });
  const native = LANGS.find((l) => l.id === t.lang)!.native;
  return (
    <div className="n-top">
      <button type="button" className="n-circ n-logo glass" aria-label={t('Język: {name}. Zmień język', { name: native })}
        onClick={() => nav.sheet({ name: 'language' })}>
        <Flag lang={t.lang} />
      </button>
      <span className="n-tools">
        <button type="button" className="n-circ glass" aria-label={inboxLabel} onClick={() => nav.push({ name: 'inbox' })}>
          <Icon name="mail" />
          {unread > 0 ? <span className="dot" /> : null}
        </button>
        <button type="button" className="n-circ av glass" aria-label={t('Profil: {name}', { name: `${persona.firstName} ${persona.lastName}` })}
          onClick={() => nav.sheet({ name: 'profile' })}>
          {persona.initials}
        </button>
      </span>
    </div>
  );
}
