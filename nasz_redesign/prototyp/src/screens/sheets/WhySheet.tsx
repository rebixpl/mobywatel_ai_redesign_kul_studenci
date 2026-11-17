import { CASES } from '../../domain/cases';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

export function WhySheet({ caseId, stepId }: { caseId: string; stepId: string }) {
  const nav = useNav();
  const step = CASES[caseId]?.steps.find((s) => s.id === stepId);
  if (!step) return null;
  return (
    <Sheet title="Dlaczego o to pytam?" onClose={nav.closeSheet}>
      <p className="sheet-text">{step.why}</p>
    </Sheet>
  );
}
