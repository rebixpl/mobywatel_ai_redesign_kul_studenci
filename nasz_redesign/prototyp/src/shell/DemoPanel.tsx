import { PERSONAS, PERSONA_ORDER } from '../domain/personas';
import type { CaseStatus, PersonaId } from '../domain/types';
import { plural } from '../lib/text';
import { useNav } from '../screens/useNav';
import { useApp, useCase } from '../state/AppProvider';
import type { Settings } from '../state/types';
import { Avatar } from '../ui/Avatar';
import { NavBar } from '../ui/NavBar';
import { Switch } from '../ui/Switch';

const ADVANCE_HINT: Partial<Record<CaseStatus, string>> = {
  sent: 'Pokaże, co osoba widzi, gdy urząd potwierdzi odbiór.',
  delivered: 'Urząd już potwierdził odbiór.',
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
  const set = (key: keyof Settings) => (value: boolean) => dispatch({ type: 'setSetting', key, value });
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
                <Avatar initials={p.initials} size={40} />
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
          <Switch label="Wysoki kontrast" checked={settings.contrast} onChange={set('contrast')} />
          <Switch label="Większy tekst" checked={settings.largeText} onChange={set('largeText')} />
        </div>
        <div className="demo-btns">
          <div>
            <button type="button" className="n-btn sec" disabled={status !== 'sent'} aria-describedby={ids.adv}
              onClick={() => hero.send({ type: 'advance', at: now.toISOString() })}>
              Urząd potwierdził odbiór
            </button>
            <p id={ids.adv} className="demo-note">{ADVANCE_HINT[status] ?? 'Działa po wysłaniu sprawy.'}</p>
          </div>
          <button type="button" className="n-btn sec" onClick={() => dispatch({ type: 'resetPersona' })}>
            Zacznij tę osobę od nowa
          </button>
        </div>
      </section>

      <footer className="demo-foot">
        <p>Osoby i dane są fikcyjne. To nie jest usługa administracji publicznej.</p>
        <button type="button" className="n-link" onClick={() => nav.push({ name: 'about' })}>O prototypie</button>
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
