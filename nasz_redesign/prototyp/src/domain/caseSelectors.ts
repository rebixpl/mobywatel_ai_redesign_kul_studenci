import { fillTemplate } from '../lib/template';
import { translate, type Lang } from '../i18n';
import type { CaseDef, CaseState, Persona } from './types';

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
  if (s.status === 'delivered') return def.stageAt.delivered;
  if (s.status === 'sent') return def.stageAt.sent;
  return def.stageAt.before;
}

export function stageStates(def: CaseDef, s: CaseState): ('done' | 'now' | 'todo')[] {
  const now = currentStage(def, s);
  return def.stages.map((_, i) => (i < now ? 'done' : i === now ? 'now' : 'todo'));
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
