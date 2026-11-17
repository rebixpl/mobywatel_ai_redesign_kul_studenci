import type { Answer, CaseAction, CaseDef, CaseState, LogEntry } from './types';
import { canSubmit } from './caseSelectors';

export function initialCaseState(def: CaseDef): CaseState {
  return { caseId: def.id, status: 'new', stepIndex: 0, answers: {}, returnToReview: false, attempts: 0, log: [] };
}

const log = (s: CaseState, type: LogEntry['type'], at: string): LogEntry[] => [...s.log, { at, type }];
const same = (a: Answer | undefined, b: Answer | undefined) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Czysty reduktor sprawy. Niedozwolona akcja zwraca ten sam obiekt stanu.
 * Identyfikatory i numery przychodzą w akcji, nic tu nie jest losowane.
 */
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

      const answers = { ...state.answers, [step.id]: action.answer };
      if (!same(state.answers[step.id], action.answer)) {
        for (const other of def.steps) {
          if (other.kind === 'text' && other.dependsOn === step.id) delete answers[other.id];
        }
      }

      let stepIndex = index + 1;
      if (state.returnToReview) {
        const firstMissing = def.steps.findIndex((s) => !answers[s.id]);
        stepIndex = firstMissing === -1 ? def.steps.length : firstMissing;
      }
      return { ...state, answers, stepIndex, returnToReview: false };
    }

    case 'back':
      if (state.status !== 'draft' && state.status !== 'notSent') return state;
      if (state.stepIndex === 0 && !state.returnToReview) return state;
      return { ...state, status: 'draft', stepIndex: Math.max(0, state.stepIndex - 1), returnToReview: false };

    case 'edit': {
      if (state.status !== 'draft' && state.status !== 'notSent') return state;
      const index = def.steps.findIndex((s) => s.id === action.stepId);
      if (index === -1) return state;
      return { ...state, status: 'draft', stepIndex: index, returnToReview: true };
    }

    case 'saveAndExit':
      if (state.status !== 'draft') return state;
      return { ...state, log: log(state, 'saved', action.at) };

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

    case 'advance':
      if (state.status !== 'sent') return state;
      return { ...state, status: 'delivered', log: log(state, 'delivered', action.at) };

    case 'reset':
      return initialCaseState(def);
  }
}
