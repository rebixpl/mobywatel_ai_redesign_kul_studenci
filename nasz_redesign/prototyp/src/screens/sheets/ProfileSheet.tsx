import { plural } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Avatar } from '../../ui/Avatar';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { Switch } from '../../ui/Switch';
import { useNav } from '../useNav';

const YEARS = {
  pl: ['rok', 'lata', 'lat'],
  uk: ['рік', 'роки', 'років'],
  en: ['year old', 'years old', 'years old'],
} as const;

export function ProfileSheet() {
  const { persona, state, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const name = `${persona.firstName} ${persona.lastName}`;
  const age = `${persona.age} ${plural(t.lang, persona.age, YEARS[t.lang])}`;
  const set = (key: 'contrast' | 'largeText') => (value: boolean) => dispatch({ type: 'setSetting', key, value });
  const go = (screen: { name: 'about' } | { name: 'demo' }) => { nav.closeSheet(); nav.push(screen); };
  return (
    <Sheet title={name} onClose={nav.closeSheet}>
      <div className="profile-head">
        <Avatar initials={persona.initials} size={64} />
        <p>{persona.city}, {age}, {t(persona.blurb)}</p>
      </div>
      <Group label={t('Wygląd')}>
        <Switch label={t('Wysoki kontrast')} checked={state.settings.contrast} onChange={set('contrast')} />
        <Switch label={t('Większy tekst')} checked={state.settings.largeText} onChange={set('largeText')} />
      </Group>
      <Group>
        <div className="only-phone">
          <Row icon={{ name: 'grid', tint: 'violet' }} title={t('Panel demonstracji')} subtitle={t('Zmiana osoby i sterowanie pokazem')} chevron
            onClick={() => go({ name: 'demo' })} />
        </div>
        <Row icon={{ name: 'info', tint: 'blue' }} title={t('O prototypie')} chevron onClick={() => go({ name: 'about' })} />
      </Group>
    </Sheet>
  );
}
