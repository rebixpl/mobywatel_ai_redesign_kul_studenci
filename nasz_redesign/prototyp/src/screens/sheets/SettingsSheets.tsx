import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { IconName, Tint } from '../../domain/types';
import { addDays, formatShort } from '../../lib/dates';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Group } from '../../ui/Group';
import { Icon } from '../../ui/Icon';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { Switch } from '../../ui/Switch';
import { useNav } from '../useNav';

/**
 * Ustawienia z profilu, które w pokazie nic poza wyglądem nie zmieniają.
 * shortcut: trzymane w pamięci do przeładowania strony; do `Settings` w stanie aplikacji, gdy mają przetrwać przeładowanie.
 */
export const prefs = { biometrics: true, mutedNotices: new Set<string>() };

const toProfile = { name: 'profile' } as const;

export const NOTICES = [
  { id: 'deadlines', title: 'Terminy i przypomnienia', hint: 'Na kilka dni przed terminem' },
  { id: 'letters', title: 'Nowe pisma', hint: 'Gdy w Skrzynce pojawi się pismo z urzędu' },
  { id: 'cases', title: 'Postęp spraw', hint: 'Gdy urząd odpowie albo sprawa przejdzie dalej' },
  { id: 'documents', title: 'Ważność dokumentów', hint: 'Na miesiąc przed końcem ważności' },
] as const;

export function NotificationsSheet() {
  const nav = useNav();
  const t = useT();
  const [muted, setMuted] = useState(() => new Set(prefs.mutedNotices));
  const toggle = (id: string, on: boolean) => {
    const next = new Set(muted);
    if (on) next.delete(id); else next.add(id);
    prefs.mutedNotices = next;
    setMuted(next);
  };
  return (
    <Sheet title={t('Powiadomienia')} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      <Group label={t('Powiadamiaj mnie o')}>
        {NOTICES.map((n) => (
          <Switch key={n.id} label={t(n.title)} hint={t(n.hint)} checked={!muted.has(n.id)} onChange={(on) => toggle(n.id, on)} />
        ))}
      </Group>
    </Sheet>
  );
}

const MIN_PASSWORD = 8;

export function PasswordSheet() {
  const nav = useNav();
  const t = useT();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [done, setDone] = useState(false);
  const mismatch = repeat.length > 0 && repeat !== next;
  const ready = current.length > 0 && next.length >= MIN_PASSWORD && repeat === next;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ready) setDone(true);
  };
  return (
    <Sheet title={t('Zmień hasło')} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      {done ? (
        <div className="data-empty" role="status">
          <span className="n-ic green"><Icon name="check" /></span>
          <p>{t('Hasło zostało zmienione. Przy następnym logowaniu użyj nowego.')}</p>
          <Button onClick={() => nav.sheetBack(toProfile)}>{t('Gotowe')}</Button>
        </div>
      ) : (
        <form className="pw-form" onSubmit={submit} noValidate>
          <div className="n-input">
            <label htmlFor="pw-current">{t('Obecne hasło')}</label>
            <input id="pw-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
          <div className="n-input">
            <label htmlFor="pw-new">{t('Nowe hasło')}</label>
            <input id="pw-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)}
              aria-describedby="pw-hint" />
            <small id="pw-hint">{t('Co najmniej {n} znaków', { n: MIN_PASSWORD })}</small>
          </div>
          <div className="n-input">
            <label htmlFor="pw-repeat-input">{t('Powtórz nowe hasło')}</label>
            <input id="pw-repeat-input" type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)}
              aria-invalid={mismatch} aria-describedby="pw-repeat" />
            <small id="pw-repeat" className={mismatch ? 'bad' : undefined}>{mismatch ? t('Hasła się różnią') : ''}</small>
          </div>
          <button type="submit" className="n-btn" disabled={!ready}>{t('Zmień hasło')}</button>
        </form>
      )}
    </Sheet>
  );
}

const ACTIVITY: { icon: IconName; tint: Tint; title: string; where: string; daysAgo: number; time: string }[] = [
  { icon: 'lock', tint: 'blue', title: 'Logowanie w aplikacji', where: 'Ten telefon', daysAgo: 0, time: '09:41' },
  { icon: 'qr', tint: 'violet', title: 'Okazanie dokumentu kodem QR', where: 'Ten telefon', daysAgo: 1, time: '14:12' },
  { icon: 'phone', tint: 'amber', title: 'Logowanie na nowym urządzeniu', where: 'Android 14', daysAgo: 3, time: '20:05' },
  { icon: 'key', tint: 'teal', title: 'Zmiana hasła', where: 'Ten telefon', daysAgo: 41, time: '18:30' },
];

export function ActivitySheet() {
  const { now } = useApp();
  const nav = useNav();
  const t = useT();
  const day = (d: number) => (d === 0 ? t('dziś') : d === 1 ? t('wczoraj') : formatShort(addDays(now, -d), t.lang));
  return (
    <Sheet title={t('Historia aktywności')} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      <Group label={t('Ostatnie 60 dni')}>
        {ACTIVITY.map((a) => (
          <Row key={a.title} icon={{ name: a.icon, tint: a.tint }} title={t(a.title)}
            subtitle={`${day(a.daysAgo)}, ${a.time} · ${t(a.where)}`} />
        ))}
      </Group>
      <p className="lang-note">{t('Nie poznajesz czegoś? Wyloguj obce urządzenie w „Urządzeniach” i zmień hasło.')}</p>
    </Sheet>
  );
}

export function SupportSheet() {
  const nav = useNav();
  const t = useT();
  return (
    <Sheet title={t('Pomoc techniczna')} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      <Group>
        <Row icon={{ name: 'assistant', tint: 'violet' }} title={t('Zapytaj asystenta')} subtitle={t('Odpowie od razu, o każdej porze')} chevron
          onClick={() => { nav.closeSheet(); nav.push({ name: 'assistant' }); }} />
      </Group>
      <Group label={t('Kontakt z obsługą')}>
        <Row icon={{ name: 'phone', tint: 'blue' }} title={t('Infolinia')} subtitle={t('Pon.–pt. 7:00–18:00')} />
        <Row icon={{ name: 'mail', tint: 'teal' }} title={t('Formularz kontaktowy')} subtitle={t('Odpowiadamy w ciągu 2 dni roboczych')} />
      </Group>
      <p className="lang-note">{t('W prototypie infolinia i formularz nie działają.')}</p>
    </Sheet>
  );
}

const LEAVE = {
  logout: {
    title: 'Wylogować się?', icon: 'logout',
    body: 'Żeby znów zobaczyć dokumenty, zalogujesz się kodem PIN albo biometrią. Nic z telefonu nie zniknie.',
    confirm: 'Wyloguj się',
  },
  deactivate: {
    title: 'Dezaktywować aplikację?', icon: 'power',
    body: 'Z tego telefonu znikną dokumenty i dane logowania. Żeby znów korzystać z aplikacji, aktywujesz ją od nowa przez bankowość albo profil zaufany.',
    confirm: 'Dezaktywuj aplikację',
  },
} as const;

/** Potwierdzenie wylogowania albo dezaktywacji: co się stanie i dwa przyciski równej wagi. */
export function LeaveSheet({ kind }: { kind: 'logout' | 'deactivate' }) {
  const nav = useNav();
  const t = useT();
  const c = LEAVE[kind];
  return (
    <Sheet title={t(c.title)} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      <div className="leave">
        <span className="n-ic red"><Icon name={c.icon} /></span>
        <p>{t(c.body)}</p>
      </div>
      <div className="leave-acts">
        <Button onClick={() => nav.sheet({ name: 'signedOut', kind })}>{t(c.confirm)}</Button>
        <Button variant="secondary" onClick={() => nav.sheetBack(toProfile)}>{t('Anuluj')}</Button>
      </div>
    </Sheet>
  );
}

/** Ekran po wylogowaniu albo dezaktywacji. W pokazie dane zostają, a przycisk wraca do aplikacji. */
export function SignedOut({ kind }: { kind: 'logout' | 'deactivate' }) {
  const nav = useNav();
  const t = useT();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  const out = kind === 'logout';
  return (
    <div className="signed-out" role="dialog" aria-modal="true" aria-labelledby="signed-out-title">
      <span className="n-ic blue"><Icon name={out ? 'lock' : 'power'} /></span>
      <h2 id="signed-out-title">{t(out ? 'Wylogowano' : 'Aplikacja dezaktywowana')}</h2>
      <p>{t(out ? 'Zaloguj się, żeby zobaczyć dokumenty i sprawy.' : 'Żeby znów korzystać z aplikacji, aktywuj ją na tym telefonie.')}</p>
      <Button ref={ref} onClick={nav.closeSheet}>{t(out ? 'Zaloguj się' : 'Aktywuj ponownie')}</Button>
      <p className="lang-note">{t('To pokaz: dane zostają na miejscu.')}</p>
    </div>
  );
}
