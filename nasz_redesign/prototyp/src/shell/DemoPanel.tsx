import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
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

const YEARS = ['rok', 'lata', 'lat'] as const;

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
  const ids = { who: `demo-who-${variant}`, scenario: `demo-scenario-${variant}`, hints: `demo-hints-${variant}`, ctl: `demo-ctl-${variant}`, adv: `demo-adv-${variant}`, look: `demo-look-${variant}` };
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
              <button type="button" className="n-r demo-act" disabled={status !== 'sent'}
                aria-labelledby={`${ids.adv}-l`} aria-describedby={ids.adv}
                onClick={() => hero.send({ type: 'advance', at: now.toISOString() })}>
                <span className="tx">
                  <b id={`${ids.adv}-l`}>{hero.def.deliveredLabel}</b>
                  <small id={ids.adv}>{ADVANCE_HINT[status] ?? 'Działa po wysłaniu sprawy.'}</small>
                </span>
                <span className="demo-go" aria-hidden="true">Pokaż</span>
              </button>
            </Group>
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
        <div className="demo-links">
          <button type="button" className="n-link" onClick={() => dispatch({ type: 'resetPersona' })}>Zacznij tę osobę od nowa</button>
          <button type="button" className="n-link" onClick={() => nav.push({ name: 'about' })}>O prototypie</button>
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
