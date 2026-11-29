import { ConnectionPanel } from './ConnectionPanel';
import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import { parentConsentReceived } from '../domain/caseSelectors';
import { fillTemplate } from '../lib/template';
import type { CaseStatus, PersonaId } from '../domain/types';
import { plural } from '../i18n';
import { useNav } from '../screens/useNav';
import { useApp, useCase } from '../state/AppProvider';
import type { SettingToggle } from '../state/types';
import { Avatar } from '../ui/Avatar';
import { NavBar } from '../ui/NavBar';
import { Switch } from '../ui/Switch';
import { ThemeRow } from '../ui/ThemeRow';
import { Group } from '../ui/Group';
import { kiosk, useKiosk, type KioskPhase } from '../state/kiosk';

const YEARS = ['rok', 'lata', 'lat'] as const;

/** Co pokazuje wyświetlacz kasy na każdym etapie. */
const KIOSK_TEXT: Record<KioskPhase, string> = {
  idle: 'Zeskanuj kod QR z mObywatela, żeby potwierdzić wiek.',
  checking: 'Czekam na potwierdzenie w telefonie…',
  ok: 'Pełnoletność potwierdzona. Możesz zapłacić.',
  minor: 'Sprzedaż wstrzymana: klient nie ma 18 lat.',
  mismatch: 'Tożsamość niepotwierdzona. Wezwano obsługę.',
  cancelled: 'Klient anulował sprawdzanie.',
};

/**
 * Kasa samoobsługowa z napojem 18+: wyświetlacz kasy i przycisk, który „skanuje” kod QR z telefonu.
 * Na komputerze działa, gdy telefon pokazuje kod (zakładka Kod QR albo kod mDowodu); na telefonie od razu.
 */
function KioskDemo({ side, ids }: { side: boolean; ids: { kiosk: string; face: string } }) {
  const { phase, qrShown, faceMismatch } = useKiosk();
  const ready = (side ? qrShown > 0 : true) && phase !== 'checking';
  const result = phase !== 'idle' && phase !== 'checking';
  return (
    <>
      <div className={`demo-kiosk ${phase}`} aria-live="polite">
        <p className="demo-kiosk-item"><span>Napój energetyczny 0,5 l</span><b>6,49 zł</b><i>18+</i></p>
        <p className="demo-kiosk-msg">{phase === 'idle' && qrShown > 0 ? 'Widzę kod QR w telefonie. Możesz go zeskanować.' : KIOSK_TEXT[phase]}</p>
      </div>
      <Group className="demo-switches">
        <button type="button" className="n-r demo-act" disabled={!ready}
          aria-labelledby={`${ids.kiosk}-l`} aria-describedby={ids.kiosk}
          onClick={() => kiosk.scan()}>
          <span className="tx">
            <b id={`${ids.kiosk}-l`}>Kasa skanuje kod</b>
            <small id={ids.kiosk}>{ready || phase === 'checking' ? 'Telefon sam włączy aparat i sprawdzi twarz.' : 'Odwróć kartę w Dokumentach lub pokaż kod w zakładce Kod QR.'}</small>
          </span>
          <span className="demo-go" aria-hidden="true">Skanuj</span>
        </button>
        <Switch label="Twarz się nie zgadza" hint="Telefon nie potwierdzi, że to ta osoba" checked={faceMismatch} onChange={kiosk.setFaceMismatch} />
      </Group>
      {result ? <button type="button" className="n-link demo-kiosk-next" onClick={kiosk.reset}>Następny klient</button> : null}
    </>
  );
}

const ADVANCE_HINT: Partial<Record<CaseStatus, string>> = {
  sent: 'Pokaże następny etap sprawy po wysłaniu.',
  delivered: 'Ten etap jest już pokazany.',
};

/**
 * Sterowanie pokazem dla jury. Na komputerze stoi obok ramki telefonu (`side`),
 * na telefonie otwiera się z profilu jako zwykły ekran (`screen`).
 */
export function DemoPanel({ variant }: { variant: 'side' | 'screen' }) {
  const { state, persona, dispatch, now } = useApp();
  const nav = useNav();
  const hero = useCase(persona.heroCaseId);
  const { settings } = state;
  const set = (key: SettingToggle) => (value: boolean) => dispatch({ type: 'setSetting', key, value });
  const select = (id: PersonaId) => {
    if (id !== state.personaId) { kiosk.reset(); dispatch({ type: 'selectPersona', personaId: id }); }
  };
  const status = hero.state.status;
  const needsConsent = Boolean(hero.def.afterParentConsent);
  const hasConsent = parentConsentReceived(hero.state);
  const awaitingConsent = needsConsent && status === 'sent' && !hasConsent;
  const consentHint = `demo-consent-${variant}`;
  const ids = { who: `demo-who-${variant}`, scenario: `demo-scenario-${variant}`, hints: `demo-hints-${variant}`, ctl: `demo-ctl-${variant}`, kiosk: `demo-kiosk-${variant}`, face: `demo-face-${variant}`, shop: `demo-shop-${variant}`, adv: `demo-adv-${variant}`, look: `demo-look-${variant}` };
  const side = variant === 'side';
  const SectionHeading = side ? 'h3' : 'h2';

  const body = (
    <div className="demo-body">
      {side ? (
        <div className="demo-intro">
          <h2 id="demo-title">Panel demonstracji</h2>
        </div>
      ) : null}
      <section className="demo-picker" aria-labelledby={ids.who}>
        <SectionHeading className="demo-label" id={ids.who}>Osoba w pokazie</SectionHeading>
        <div className="demo-people">
          {PERSONA_ORDER.map((id) => {
            const p = PERSONAS[id];
            return (
              <button key={id} type="button" className="demo-person" aria-pressed={id === state.personaId} onClick={() => select(id)}
                aria-label={`${p.firstName}, ${p.city}, ${p.age} ${plural('pl', p.age, YEARS)}`}>
                <Avatar initials={p.initials} photo={p.photo} size={36} />
                <b>{p.firstName}</b>
              </button>
            );
          })}
        </div>
      </section>

      <div className="demo-content">
        <div className="demo-col">
          <section aria-labelledby={ids.scenario}>
            <SectionHeading className="demo-label" id={ids.scenario}>Scenariusz</SectionHeading>
            <p className="demo-who">
              <small>{persona.firstName} · {persona.city} · {persona.age} {plural('pl', persona.age, YEARS)}</small>
              <b>{fillTemplate(hero.def.title, now, 'pl')}</b>
            </p>
          </section>

          <section aria-labelledby={ids.hints}>
            <SectionHeading className="demo-label" id={ids.hints}>Co sprawdzić</SectionHeading>
            <ol className="demo-hints">
              {persona.hints.map((h) => <li key={h}>{h}</li>)}
            </ol>
          </section>
        </div>

        <div className="demo-col">
          <section aria-labelledby={ids.ctl}>
            <SectionHeading className="demo-label" id={ids.ctl}>Sprawa</SectionHeading>
            <Group className="demo-switches">
              <Switch label="Symuluj brak połączenia" hint="Wysyłka urwie się w trakcie" checked={settings.simulateOffline} onChange={set('simulateOffline')} />
              {needsConsent ? (
                <button type="button" className="n-r demo-act" disabled={!awaitingConsent}
                  aria-labelledby={`${consentHint}-l`} aria-describedby={consentHint}
                  onClick={() => hero.send({ type: 'confirmParentConsent', at: now.toISOString() })}>
                  <span className="tx">
                    <b id={`${consentHint}-l`}>Rodzic potwierdził zgodę</b>
                    <small id={consentHint}>{hasConsent || status === 'delivered' ? 'Zgoda jest już uwzględniona.' : 'Symuluje odpowiedź wybranego rodzica po wysłaniu wniosku.'}</small>
                  </span>
                  <span className="demo-go" aria-hidden="true">Potwierdź</span>
                </button>
              ) : null}
              <button type="button" className="n-r demo-act" disabled={status !== 'sent' || awaitingConsent}
                aria-labelledby={`${ids.adv}-l`} aria-describedby={ids.adv}
                onClick={() => hero.send({ type: 'advance', at: now.toISOString() })}>
                <span className="tx">
                  <b id={`${ids.adv}-l`}>{hero.def.deliveredLabel}</b>
                  <small id={ids.adv}>{awaitingConsent ? 'Najpierw potwierdź zgodę rodzica.' : ADVANCE_HINT[status] ?? 'Działa po wysłaniu sprawy.'}</small>
                </span>
                <span className="demo-go" aria-hidden="true">Pokaż</span>
              </button>
            </Group>
          </section>

          <section aria-labelledby={ids.shop}>
            <SectionHeading className="demo-label" id={ids.shop}>Kasa samoobsługowa</SectionHeading>
            <KioskDemo side={side} ids={ids} />
          </section>

          <section aria-labelledby={ids.look} className="demo-look">
            <SectionHeading className="demo-label" id={ids.look}>Wygląd telefonu</SectionHeading>
            <Group className="demo-switches">
              <ThemeRow />
              <Switch label="Wysoki kontrast" checked={settings.contrast} onChange={set('contrast')} />
              <Switch label="Większy tekst" checked={settings.largeText} onChange={set('largeText')} />
            </Group>
          </section>
        </div>
      </div>

      <footer className="demo-foot">
        <ConnectionPanel />
        <div className="demo-links">
          <button type="button" className="n-link" onClick={() => dispatch({ type: 'resetPersona' })}>Zacznij tę osobę od nowa</button>
          <button type="button" className="n-link" onClick={() => nav.push({ name: 'about' })}>O aplikacji</button>
        </div>
        <p>Osoby i dane są fikcyjne. To nie jest usługa administracji publicznej.</p>
      </footer>
    </div>
  );

  if (!side) {
    return (
      <div className="screen demo-screen">
        <NavBar title="Panel demonstracji" onBack={nav.pop} />
        <h1 className="sr-only" tabIndex={-1}>Panel demonstracji</h1>
        {body}
      </div>
    );
  }
  return (
    <aside className="side-panel" aria-labelledby="demo-title">
      {body}
    </aside>
  );
}
