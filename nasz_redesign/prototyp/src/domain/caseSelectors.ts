import { fillTemplate } from '../lib/template';
import { translate, type Lang } from '../i18n';
import type { CaseDef, CaseState, Persona, StageDef, Tone } from './types';

/** Kolor terminu: czerwony tylko, gdy naprawdę pilne (2 dni i mniej), do tygodnia ostrzeżenie. */
export function dueTone(days: number): Tone | undefined {
  return days <= 2 ? 'alert' : days <= 7 ? 'warn' : undefined;
}

/** Etap w toku mówi, co zrobić; zakończony i przyszły – co się stanie. */
export function stageLabel(stage: StageDef, state: 'done' | 'now' | 'todo'): string {
  return state === 'now' && stage.doing ? stage.doing : stage.label;
}

/** Ekran sprawdzenia: indeks za ostatnim pytaniem. */
export function isReview(def: CaseDef, s: CaseState): boolean {
  return s.stepIndex === def.steps.length;
}

export function canSubmit(def: CaseDef, s: CaseState): boolean {
  if (s.status === 'notSent') return true;
  if (s.status !== 'draft' || !isReview(def, s)) return false;
  return def.steps.every((step) => {
    const a = s.answers[step.id];
    if (!a) return false;
    return !(a.kind === 'confirm' && !a.value);
  });
}

export function currentStage(def: CaseDef, s: CaseState): number {
  if (s.status === 'delivered') return Math.min(def.stageAt.delivered, def.stages.length - 1);
  if (s.status === 'sent') return def.stageAt.sent + (def.afterParentConsent && parentConsentReceived(s) ? 1 : 0);
  return def.stageAt.before;
}

export function parentConsentReceived(s: CaseState): boolean {
  return s.log.some((entry) => entry.type === 'parentConsent');
}

export function sentNote(def: CaseDef, s: CaseState): string {
  return parentConsentReceived(s) ? def.afterParentConsent ?? def.afterNote : def.afterNote;
}

export function stageStates(def: CaseDef, s: CaseState): ('done' | 'now' | 'todo')[] {
  const now = currentStage(def, s);
  // Zakończona sprawa na ostatnim etapie: wszystko odhaczone, nic już nie trwa.
  const finished = s.status === 'delivered' && def.stageAt.delivered === def.stages.length;
  return def.stages.map((_, i) => (i < now || (finished && i === now) ? 'done' : i === now ? 'now' : 'todo'));
}

/** Sprawa zakończona (ostatni etap), a z `when` także z tą odpowiedzią (np. zaświadczenie elektroniczne, nie papierowe). */
export function caseDone(s: CaseState | undefined, when?: { stepId: string; optionId: string }): boolean {
  return s?.status === 'delivered' && (!when || (s.answers[when.stepId] as { optionId?: string } | undefined)?.optionId === when.optionId);
}

/** Co aplikacja mówi po zakończeniu sprawy; może zależeć od odpowiedzi (np. papierowe albo elektroniczne zaświadczenie). */
export function deliveredNote(def: CaseDef, s: CaseState): string {
  return typeof def.deliveredNote === 'function' ? def.deliveredNote(s.answers) : def.deliveredNote;
}

export function heroAction(def: CaseDef, s: CaseState): 'start' | 'resume' | 'check' | 'details' | null {
  switch (s.status) {
    case 'new':
      return 'start';
    case 'draft':
    case 'exited':
    case 'notSent':
      return 'resume';
    case 'unknown':
      return 'check';
    case 'sent':
    case 'delivered':
      return def.userActsAfterSend ? 'details' : null;
    default:
      return null;
  }
}

export function needsDecision(def: CaseDef, s: CaseState): boolean {
  return heroAction(def, s) !== null;
}

export interface ReviewRow { label: string; source: string; value: string; editStepId?: string }

/** Etykiety i źródła w języku interfejsu, wartości zostają po polsku (dane z urzędu i rejestrów). */
export function reviewRows(def: CaseDef, s: CaseState, p: Persona, now: Date, lang: Lang = 'pl'): ReviewRow[] {
  return def.review.map((row) => ({
    label: translate(lang, row.label),
    source: fillTemplate(translate(lang, row.source(s.answers)), now, lang),
    value: fillTemplate(row.value(s.answers, p), now),
    editStepId: row.editStepId,
  }));
}
