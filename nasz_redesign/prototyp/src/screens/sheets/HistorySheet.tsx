import { CASES } from '../../domain/cases';
import type { LogEntry } from '../../domain/types';
import { relativeAgo } from '../../lib/dates';
import { useApp } from '../../state/AppProvider';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

const TEXT: Record<LogEntry['type'], string> = {
  started: 'Rozpoczęto',
  saved: 'Zapisano szkic',
  exited: 'Przerwano na pytaniu potwierdzającym',
  sendFailed: 'Próba wysyłki bez połączenia',
  checkedOffline: 'Sprawdzenie statusu bez połączenia',
  checkedNotSent: 'Sprawdzono: urząd tego nie ma',
  sent: 'Wysłano',
  delivered: 'Urząd potwierdził odbiór',
};

function when(at: string, now: Date): string {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return '';
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 86_400_000);
  return `${relativeAgo(days)}, ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function HistorySheet({ caseId }: { caseId: string }) {
  const { personaState, now } = useApp();
  const nav = useNav();
  const def = CASES[caseId];
  const log = personaState.cases[caseId]?.log ?? [];
  if (!def) return null;
  return (
    <Sheet title="Historia działań" onClose={nav.closeSheet}>
      {log.length === 0 ? (
        <p className="n-note">Jeszcze nic się nie wydarzyło.</p>
      ) : (
        <div className="n-grp">
          <ul className="history">
            {[...log].reverse().map((e, i) => (
              <li key={i} className="n-r">
                <span className="tx"><b>{e.type === 'delivered' ? def.deliveredLabel : TEXT[e.type]}</b><small>{when(e.at, now)}</small></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  );
}
