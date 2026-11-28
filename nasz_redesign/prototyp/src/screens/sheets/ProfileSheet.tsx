import { useState } from 'react';
import { LANGS } from '../../i18n';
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
import { NOTICES, prefs } from './SettingsSheets';

export function ProfileSheet() {
  const { persona, state, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const name = `${persona.firstName} ${persona.lastName}`;
  // Profil pokazuje to, co aplikacja wie z rejestru, a nie opis osoby z pokazu.
  const pesel = persona.documents.flatMap((d) => d.fields).find((f) => f.label === 'PESEL')?.value;
  const passport = persona.passports.find((p) => !p.cancelled);
  const [biometrics, setBiometrics] = useState(prefs.biometrics);
  const noticesOn = NOTICES.length - prefs.mutedNotices.size;
  const push = (sheet: Parameters<typeof nav.sheet>[0]) => nav.sheet({ ...sheet, via: 'push' });
  const set = (key: 'contrast' | 'largeText') => (value: boolean) => dispatch({ type: 'setSetting', key, value });
  const go = (screen: { name: 'about' } | { name: 'demo' }) => { nav.closeSheet(); nav.push(screen); };
  return (
    <Sheet title={t('Twój profil')} onClose={nav.closeSheet}>
      <div className="profile-card">
        <Avatar initials={persona.initials} photo={persona.photo} size={56} />
        <div className="tx">
          <b>{name}</b>
          {pesel ? <small>PESEL {pesel}</small> : null}
        </div>
      </div>
      <Group label={t('Twoje dane')}>
        <Row icon={{ name: 'mail', tint: 'burgundy' }} title={t('Dane kontaktowe')} subtitle={persona.contact.email} chevron
          onClick={() => nav.sheet({ name: 'contact', via: 'push' })} />
        <Row icon={{ name: 'house', tint: 'burgundy' }} title={t('Dane zameldowania')} subtitle={persona.address} chevron
          onClick={() => nav.sheet({ name: 'residence', via: 'push' })} />
        <Row icon={{ name: 'passport', tint: 'burgundy' }} title={t('Dane paszportu')} chevron
          subtitle={passport ? t('Ważny do {date}', { date: passport.validUntil }) : t('Nie masz ważnego paszportu')}
          onClick={() => nav.sheet({ name: 'passports', via: 'push' })} />
      </Group>
      <Group label={t('Wygląd i język')}>
        <ThemeRow t={t} />
        <Switch label={t('Wysoki kontrast')} checked={state.settings.contrast} onChange={set('contrast')} />
        <Switch label={t('Większy tekst')} checked={state.settings.largeText} onChange={set('largeText')} />
        <Row lead={<span className="lang-flag"><Flag lang={t.lang} /></span>} title={t('Język')}
          trailing={LANGS.find((l) => l.id === t.lang)!.native} chevron onClick={() => nav.sheet({ name: 'language', fromProfile: true, via: 'push' })} />
      </Group>
      <Group label={t('Bezpieczeństwo')}>
        <Switch icon={{ name: 'fingerprint', tint: 'teal' }} label={t('Logowanie biometryczne')} hint={t('Odcisk palca albo twarz')}
          checked={biometrics} onChange={(on) => { prefs.biometrics = on; setBiometrics(on); }} />
        <Row icon={{ name: 'key', tint: 'teal' }} title={t('Zmień hasło')} subtitle={t('Ostatnia zmiana 41 dni temu')} chevron
          onClick={() => push({ name: 'password' })} />
        <Row icon={{ name: 'phone', tint: 'teal' }} title={t('Urządzenia')} subtitle={t('Gdzie Twoje konto jest zalogowane')} chevron
          onClick={() => push({ name: 'devices' })} />
        <Row icon={{ name: 'activity', tint: 'teal' }} title={t('Historia aktywności')} subtitle={t('Logowania i okazane dokumenty')} chevron
          onClick={() => push({ name: 'activity' })} />
      </Group>
      <Group label={t('Aplikacja')}>
        <Row icon={{ name: 'bell', tint: 'blue' }} title={t('Powiadomienia')} chevron
          subtitle={noticesOn === NOTICES.length ? t('Wszystkie włączone') : noticesOn ? t('Włączone: {n} z {all}', { n: noticesOn, all: NOTICES.length }) : t('Wyłączone')}
          onClick={() => push({ name: 'notifications' })} />
        <Row icon={{ name: 'lifebuoy', tint: 'blue' }} title={t('Pomoc techniczna')} subtitle={t('Asystent, infolinia i formularz')} chevron
          onClick={() => push({ name: 'support' })} />
        <Row icon={{ name: 'info', tint: 'blue' }} title={t('O aplikacji')} subtitle={t('Wersja 1.0 · prototyp')} chevron onClick={() => go({ name: 'about' })} />
        <div className="only-phone">
          <Row icon={{ name: 'tune', tint: 'blue' }} title={t('Panel demonstracji')} subtitle={t('Zmiana osoby i sterowanie pokazem')} chevron
            onClick={() => go({ name: 'demo' })} />
        </div>
      </Group>
      <Group>
        <Row icon={{ name: 'power', tint: 'red' }} title={t('Dezaktywuj aplikację')} chevron onClick={() => push({ name: 'leave', kind: 'deactivate' })} />
        <Row icon={{ name: 'logout', tint: 'red' }} title={t('Wyloguj się')} chevron onClick={() => push({ name: 'leave', kind: 'logout' })} />
      </Group>
    </Sheet>
  );
}
