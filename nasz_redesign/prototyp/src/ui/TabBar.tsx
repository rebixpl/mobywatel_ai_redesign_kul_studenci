import type { IconName } from '../domain/types';
import type { Tab } from '../state/types';
import { Icon } from './Icon';

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Dziś', icon: 'cal' },
  { id: 'documents', label: 'Dokumenty', icon: 'cards' },
  { id: 'services', label: 'Usługi', icon: 'grid' },
  { id: 'qr', label: 'Kod QR', icon: 'qr' },
];

export function TabBar(p: { tab: Tab; onTab: (t: Tab) => void; onAssistant: () => void }) {
  return (
    <nav className="n-tabs" aria-label="Główna">
      <div className="n-cap glass">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={t.id === p.tab ? 'on' : undefined}
            aria-current={t.id === p.tab ? 'page' : undefined}
            onClick={() => p.onTab(t.id)}
          >
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <button type="button" className="n-fab glass" aria-label="Asystent" onClick={p.onAssistant}>
        <Icon name="spark" />
      </button>
    </nav>
  );
}
