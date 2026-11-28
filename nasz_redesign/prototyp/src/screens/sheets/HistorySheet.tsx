import { CASES } from '../../domain/cases';
import type { LogEntry } from '../../domain/types';
import type { Lang } from '../../i18n';
import { useT } from '../../i18n/useT';
import { relativeAgo } from '../../lib/dates';
import { useApp } from '../../state/AppProvider';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';
import { Group } from '../../ui/Group';

const TEXT: Record<LogEntry['type'], string> = {
  started: 'Rozpoczęto',
  saved: 'Zapisano szkic',
  exited: 'Przerwano na pytaniu potwierdzającym',
  sendFailed: 'Próba wysyłki bez połączenia',
  checkedOffline: 'Sprawdzenie statusu bez połączenia',
  checkedNotSent: 'Sprawdzono: wysyłka nie dotarła',
  sent: 'Wysłano',
  parentConsent: 'Rodzic potwierdził zgodę',
  delivered: 'Urząd potwierdził odbiór',
};

function when(at: string, now: Date, lang: Lang): string {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return '';
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 86_400_000);
  return `${relativeAgo(days, lang)}, ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function HistorySheet({ caseId }: { caseId: string }) {
  const { personaState, now } = useApp();
  const nav = useNav();
  const t = useT();
  const def = CASES[caseId];
  const log = personaState.cases[caseId]?.log ?? [];
  if (!def) return null;
  return (
    <Sheet title={t('Historia działań')} onClose={nav.closeSheet}>
      {/* Arkusz otwiera się tylko z wiersza, który jest dopiero po pierwszym działaniu, więc log nie jest pusty. */}
      <Group>
        <ul className="history">
          {[...log].reverse().map((e, i) => (
            <li key={i} className="n-r">
              <span className="tx"><b>{t(e.type === 'delivered' ? def.deliveredLabel : TEXT[e.type])}</b><small>{when(e.at, now, t.lang)}</small></span>
            </li>
          ))}
        </ul>
      </Group>
    </Sheet>
  );
}
