import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { CaseStatus, PersonaId } from '../domain/types';
import { plural } from '../lib/text';
import { useNav } from '../screens/useNav';
import { useApp, useCase } from '../state/AppProvider';
import type { SettingToggle } from '../state/types';
import { Avatar } from '../ui/Avatar';
import { NavBar } from '../ui/NavBar';
import { Switch } from '../ui/Switch';
import { ThemeRow } from '../ui/ThemeRow';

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
    if (id !== state.personaId) dispatch({ type: 'selectPersona', personaId: id });
  };
  const status = hero.state.status;
  const ids = { who: `demo-who-${variant}`, hints: `demo-hints-${variant}`, ctl: `demo-ctl-${variant}`, adv: `demo-adv-${variant}` };

  const body = (
    <div className="demo-body">
      <div className="demo-intro">
        <p className="demo-tag">Prototyp konkursowy</p>
        <h2>Tak mógłby wyglądać mObywatel z asystentem</h2>
        <p>Wybierz osobę i przejdź jej sprawę. Wszystko jest symulacją na fikcyjnych danych.</p>
      </div>

      <section aria-labelledby={ids.who}>
        <h3 id={ids.who}>Osoba w pokazie</h3>
        <div className="demo-people">
          {PERSONA_ORDER.map((id) => {
            const p = PERSONAS[id];
            return (
              <button key={id} type="button" className="demo-person" aria-pressed={id === state.personaId} onClick={() => select(id)}>
                <Avatar initials={p.initials} photo={p.photo} size={40} />
                <span className="tx">
                  <b>{p.firstName}</b>
                  <small>{p.city}, {p.age} {plural(p.age, 'rok', 'lata', 'lat')}</small>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby={ids.hints}>
        <h3 id={ids.hints}>Co sprawdzić</h3>
        <ol className="demo-hints">
          {persona.hints.map((h) => <li key={h}>{h}</li>)}
        </ol>
      </section>

      <section aria-labelledby={ids.ctl}>
        <h3 id={ids.ctl}>Sterowanie pokazem</h3>
        <div className="n-grp demo-switches">
          <Switch label="Symuluj brak połączenia" hint="Wysyłka urwie się w trakcie" checked={settings.simulateOffline} onChange={set('simulateOffline')} />
          <ThemeRow />
          <Switch label="Wysoki kontrast" checked={settings.contrast} onChange={set('contrast')} />
          <Switch label="Większy tekst" checked={settings.largeText} onChange={set('largeText')} />
          <button type="button" className="n-r demo-act" disabled={status !== 'sent'}
            aria-labelledby={`${ids.adv}-l`} aria-describedby={ids.adv}
            onClick={() => hero.send({ type: 'advance', at: now.toISOString() })}>
            <span className="tx">
              <b id={`${ids.adv}-l`}>{hero.def.deliveredLabel}</b>
              <small id={ids.adv}>{ADVANCE_HINT[status] ?? 'Działa po wysłaniu sprawy.'}</small>
            </span>
            <span className="demo-go" aria-hidden="true">Pokaż</span>
          </button>
        </div>
      </section>

      <footer className="demo-foot">
        <div className="demo-links">
          <button type="button" className="n-link" onClick={() => dispatch({ type: 'resetPersona' })}>Zacznij tę osobę od nowa</button>
          <button type="button" className="n-link" onClick={() => nav.push({ name: 'about' })}>O prototypie</button>
        </div>
        <p>Osoby i dane są fikcyjne. To nie jest usługa administracji publicznej.</p>
      </footer>
    </div>
  );

  if (variant === 'screen') {
    return (
      <div className="screen demo-screen">
        <NavBar title="Panel demonstracji" onBack={nav.pop} />
        <h1 className="sr-only" tabIndex={-1}>Panel demonstracji</h1>
        {body}
      </div>
    );
  }
  return (
    <aside className="side-panel" aria-label="Panel demonstracji">
      {body}
    </aside>
  );
}
