import { plural } from '../../lib/text';
import { useApp } from '../../state/AppProvider';
import { Avatar } from '../../ui/Avatar';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { Switch } from '../../ui/Switch';
import { useNav } from '../useNav';

export function ProfileSheet() {
  const { persona, state, dispatch } = useApp();
  const nav = useNav();
  const name = `${persona.firstName} ${persona.lastName}`;
  const age = `${persona.age} ${plural(persona.age, 'rok', 'lata', 'lat')}`;
  const set = (key: 'contrast' | 'largeText') => (value: boolean) => dispatch({ type: 'setSetting', key, value });
  const go = (screen: { name: 'about' } | { name: 'demo' }) => { nav.closeSheet(); nav.push(screen); };
  return (
    <Sheet title={name} onClose={nav.closeSheet}>
      <div className="profile-head">
        <Avatar initials={persona.initials} size={64} />
        <p>{persona.city}, {age}, {persona.blurb}</p>
      </div>
      <Group label="Wygląd">
        <Switch label="Wysoki kontrast" checked={state.settings.contrast} onChange={set('contrast')} />
        <Switch label="Większy tekst" checked={state.settings.largeText} onChange={set('largeText')} />
      </Group>
      <Group>
        <div className="only-phone">
          <Row icon={{ name: 'grid', tint: 'violet' }} title="Panel demonstracji" subtitle="Zmiana osoby i sterowanie pokazem" chevron
            onClick={() => go({ name: 'demo' })} />
        </div>
        <Row icon={{ name: 'info', tint: 'blue' }} title="O prototypie" chevron onClick={() => go({ name: 'about' })} />
      </Group>
    </Sheet>
  );
}
