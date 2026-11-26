import { reviewRows } from '../../domain/caseSelectors';
import { useT } from '../../i18n/useT';
import { byGender } from '../../lib/text';
import { useApp, useCase } from '../../state/AppProvider';
import { Group } from '../../ui/Group';
import { InfoRow } from '../../ui/InfoRow';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

/** Co poszło do urzędu w wysłanej sprawie: te same wiersze co na ekranie sprawdzenia przed wysłaniem. */
export function CaseSentSheet({ caseId }: { caseId: string }) {
  const { persona, now } = useApp();
  const { def, state } = useCase(caseId);
  const nav = useNav();
  const t = useT();
  return (
    <Sheet title={t(byGender(persona.gender, 'Co wysłałaś', 'Co wysłałeś'))} onClose={nav.closeSheet}>
      <Group className="facts">
        {reviewRows(def, state, persona, now, t.lang).map((r) => (
          <InfoRow key={r.label} label={`${r.label}, ${r.source}`} value={r.value} lang="pl" />
        ))}
      </Group>
    </Sheet>
  );
}
