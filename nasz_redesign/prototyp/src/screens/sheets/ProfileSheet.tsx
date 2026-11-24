import { LANGS } from '../../i18n';
import { maskSensitive } from '../../lib/text';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Avatar } from '../../ui/Avatar';
import { Flag } from '../../ui/Flag';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { Switch } from '../../ui/Switch';
import { ThemeRow } from '../../ui/ThemeRow';
import { useNav } from '../useNav';

export function ProfileSheet() {
  const { persona, state, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const name = `${persona.firstName} ${persona.lastName}`;
  // Profil pokazuje to, co aplikacja wie z rejestru, a nie opis osoby z pokazu.
  const pesel = persona.documents.flatMap((d) => d.fields).find((f) => f.label === 'PESEL')?.value;
  const set = (key: 'contrast' | 'largeText') => (value: boolean) => dispatch({ type: 'setSetting', key, value });
  const go = (screen: { name: 'about' } | { name: 'demo' }) => { nav.closeSheet(); nav.push(screen); };
  return (
    <Sheet title={t('Twój profil')} onClose={nav.closeSheet}>
      <div className="profile-card">
        <Avatar initials={persona.initials} photo={persona.photo} size={56} />
        <div className="tx">
          <b>{name}</b>
          {pesel ? <small>PESEL {maskSensitive(pesel)}</small> : null}
        </div>
      </div>
      <Group label={t('Wygląd i język')}>
        <ThemeRow t={t} />
        <Switch label={t('Wysoki kontrast')} checked={state.settings.contrast} onChange={set('contrast')} />
        <Switch label={t('Większy tekst')} checked={state.settings.largeText} onChange={set('largeText')} />
        <Row lead={<span className="lang-flag"><Flag lang={t.lang} /></span>} title={t('Język')}
          trailing={LANGS.find((l) => l.id === t.lang)!.native} chevron onClick={() => nav.sheet({ name: 'language', fromProfile: true, via: 'push' })} />
      </Group>
      <Group label={t('Bezpieczeństwo')}>
        <Row icon={{ name: 'phone', tint: 'blue' }} title={t('Urządzenia')} subtitle={t('Gdzie Twoje konto jest zalogowane')} chevron
          onClick={() => nav.sheet({ name: 'devices', via: 'push' })} />
      </Group>
      <Group>
        <div className="only-phone">
          <Row icon={{ name: 'tune', tint: 'violet' }} title={t('Panel demonstracji')} subtitle={t('Zmiana osoby i sterowanie pokazem')} chevron
            onClick={() => go({ name: 'demo' })} />
        </div>
        <Row icon={{ name: 'info', tint: 'blue' }} title={t('O prototypie')} chevron onClick={() => go({ name: 'about' })} />
      </Group>
    </Sheet>
  );
}
