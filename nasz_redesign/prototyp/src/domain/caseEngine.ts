import type { Answer, Answers, CaseAction, CaseDef, CaseState, LogEntry, StepDef } from './types';
import { canSubmit, parentConsentReceived } from './caseSelectors';

export function initialCaseState(def: CaseDef): CaseState {
  return { caseId: def.id, status: 'new', stepIndex: 0, answers: {}, returnToReview: false, attempts: 0, log: [] };
}

const log = (s: CaseState, type: LogEntry['type'], at: string): LogEntry[] => [...s.log, { at, type }];
const same = (a: Answer | undefined, b: Answer | undefined) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Czysty reduktor sprawy. Niedozwolona akcja zwraca ten sam obiekt stanu.
 * Identyfikatory i numery przychodzą w akcji, nic tu nie jest losowane.
 */
/** Wstawia odpowiedź i czyści treści zależne od zmienionego pytania. */
function withAnswer(def: CaseDef, current: Answers, step: StepDef, answer: Answer): Answers {
  const answers = { ...current, [step.id]: answer };
  if (!same(current[step.id], answer)) {
    for (const other of def.steps) {
      if (other.kind === 'text' && other.dependsOn === step.id) delete answers[other.id];
    }
  }
  return answers;
}

/** Czy niezatwierdzoną odpowiedź da się zapisać w szkicu (bez potwierdzeń i bez „nie wiem"). */
function pendingFits(step: StepDef, answer: Answer): boolean {
  if (step.kind !== answer.kind || answer.kind === 'confirm') return false;
  if (answer.kind === 'choice' && step.kind === 'choice') {
    const option = step.options.find((o) => o.id === answer.optionId);
    return Boolean(option && !option.defer);
  }
  if (answer.kind === 'text') return answer.value.trim() !== '';
  return true;
}

export function caseReducer(def: CaseDef, state: CaseState, action: CaseAction): CaseState {
  switch (action.type) {
    case 'start':
      if (state.status !== 'new') return state;
      return { ...state, status: 'draft', log: log(state, 'started', action.at) };

    case 'answer': {
      if (state.status !== 'draft') return state;
      const index = def.steps.findIndex((s) => s.id === action.stepId);
      const step = def.steps[index];
      if (!step || step.kind !== action.answer.kind) return state;

      if (action.answer.kind === 'choice' && step.kind === 'choice') {
        const optionId = action.answer.optionId;
        const option = step.options.find((o) => o.id === optionId);
        if (!option || option.defer) return state;
      }

      if (action.answer.kind === 'confirm' && !action.answer.value) {
        return {
          ...state,
          status: 'exited',
          exitStepId: step.id,
          answers: { ...state.answers, [step.id]: action.answer },
          returnToReview: false,
          log: log(state, 'exited', action.at),
        };
      }

      const answers = withAnswer(def, state.answers, step, action.answer);

      let stepIndex = index + 1;
      if (state.returnToReview) {
        const firstMissing = def.steps.findIndex((s) => !answers[s.id]);
        stepIndex = firstMissing === -1 ? def.steps.length : firstMissing;
      }
      return { ...state, answers, stepIndex, returnToReview: false };
    }

    case 'back':
      if (state.status !== 'draft' && state.status !== 'notSent') return state;
      // Poprawka otwarta ze sprawdzenia: wstecz wraca do sprawdzenia, odpowiedzi zostają bez zmian.
      if (state.returnToReview) return { ...state, status: 'draft', stepIndex: def.steps.length, returnToReview: false };
      if (state.stepIndex === 0) return state;
      return { ...state, status: 'draft', stepIndex: state.stepIndex - 1 };

    case 'edit': {
      if (state.status !== 'draft' && state.status !== 'notSent') return state;
      const index = def.steps.findIndex((s) => s.id === action.stepId);
      if (index === -1) return state;
      return { ...state, status: 'draft', stepIndex: index, returnToReview: true };
    }

    case 'saveAndExit': {
      if (state.status !== 'draft') return state;
      const step = def.steps[state.stepIndex];
      const keep = step && action.pending && pendingFits(step, action.pending);
      const answers = keep ? withAnswer(def, state.answers, step, action.pending!) : state.answers;
      return { ...state, answers, log: log(state, 'saved', action.at) };
    }

    case 'reopen': {
      if (state.status !== 'exited') return state;
      const answers = { ...state.answers };
      if (state.exitStepId) delete answers[state.exitStepId];
      return { ...state, status: 'draft', answers, exitStepId: undefined };
    }

    case 'submit': {
      const allowed = (state.status === 'draft' && canSubmit(def, state)) || state.status === 'notSent';
      if (!allowed) return state;
      const base = {
        ...state,
        submissionId: state.submissionId ?? action.submissionId,
        attempts: state.attempts + 1,
      };
      if (!action.online) return { ...base, status: 'unknown', log: log(state, 'sendFailed', action.at) };
      return {
        ...base,
        status: 'sent',
        sentAt: action.at,
        reference: state.reference ?? action.reference,
        log: log(state, 'sent', action.at),
      };
    }

    case 'checkStatus':
      if (state.status !== 'unknown') return state;
      if (!action.online) return { ...state, log: log(state, 'checkedOffline', action.at) };
      return { ...state, status: 'notSent', log: log(state, 'checkedNotSent', action.at) };

    case 'confirmParentConsent':
      if (!def.afterParentConsent || state.status !== 'sent' || parentConsentReceived(state)) return state;
      return { ...state, log: log(state, 'parentConsent', action.at) };

    case 'advance':
      if (state.status !== 'sent' || (def.afterParentConsent && !parentConsentReceived(state))) return state;
      return { ...state, status: 'delivered', log: log(state, 'delivered', action.at) };

    case 'reset':
      return initialCaseState(def);
  }
}
