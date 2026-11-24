import { CASES } from '../../domain/cases';
import { useT } from '../../i18n/useT';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

export function WhySheet({ caseId, stepId }: { caseId: string; stepId: string }) {
  const nav = useNav();
  const t = useT();
  const step = CASES[caseId]?.steps.find((s) => s.id === stepId);
  if (!step) return null;
  const why = t(step.why);
  return (
    <Sheet title={t('Dlaczego o to pytam?')} onClose={nav.closeSheet}>
      {/* Bez tłumaczenia tekst zostaje polski, więc czytnik ma czytać po polsku. */}
      <p className="sheet-text" lang={why === step.why ? 'pl' : undefined}>{why}</p>
    </Sheet>
  );
}
