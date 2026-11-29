import { isReview, reviewRows } from '../domain/caseSelectors';
import type { CaseDef, CaseState, Persona } from '../domain/types';
import { plural, translate, type Lang } from '../i18n';
import { fillTemplate } from '../lib/template';
import type { ChatMessage } from '../state/types';
import type { AgentRef } from './types';

/**
 * Prowadzenie sprawy w czacie. Wiadomości tylko wskazują na sprawę (`agent`), a co pokazać,
 * wynika ze stanu sprawy. Dzięki temu czat i ekran kroków nie mogą się rozjechać.
 */

const caseOf = (m: ChatMessage) => (m.agent && 'caseId' in m.agent ? m.agent.caseId : undefined);

export const isGuideAnswer = (m: ChatMessage): boolean => m.agent?.kind === 'answer';

/** Sprawa, którą czat właśnie prowadzi: z ostatniej wiadomości, która na sprawę wskazuje. */
export function guideCaseId(chat: ChatMessage[]): string | undefined {
  for (let i = chat.length - 1; i >= 0; i--) {
    const id = caseOf(chat[i]!);
    if (id) return id;
  }
  return undefined;
}

/** Najnowsza wiadomość prowadząca tę sprawę (krok, karta zgody, wyjście, odłożenie): tylko ona ma czynne przyciski. */
export function activeGuideId(chat: ChatMessage[], caseId: string): string | undefined {
  for (let i = chat.length - 1; i >= 0; i--) {
    const a = chat[i]!.agent;
    if ((a?.kind === 'step' || a?.kind === 'consent' || a?.kind === 'exit' || a?.kind === 'paused') && a.caseId === caseId) return chat[i]!.id;
  }
  return undefined;
}

/** Pierwsza wiadomość agenta: co już ma (✓, dane z rejestrów i dokumentów) i o co zapyta (○). */
export function guideIntro(def: CaseDef, state: CaseState, persona: Persona, now: Date, lang: Lang): string {
  const tr = (key: string) => translate(lang, key);
  const have = reviewRows(def, state, persona, now, lang).filter((r) => !r.editStepId).map((r) => `✓ ${r.label}: ${r.value} (${r.source})`);
  const need = def.steps.filter((s) => !state.answers[s.id]).map((s) => `○ ${fillTemplate(tr(s.question), now, lang)}`);
  return [
    tr('Przygotuję to za Ciebie. Na końcu wszystko sprawdzisz i zatwierdzisz.'),
    ...(have.length ? [tr('Mam już:'), ...have] : []),
    ...(need.length ? [tr('Zapytam Cię jeszcze o:'), ...need] : []),
  ].join('\n');
}

/** Następna wiadomość prowadząca (dymek bieżącego kroku albo karta zgody) albo null, gdy nic nie trzeba dopisywać. */
export function nextGuideMessage(def: CaseDef, state: CaseState, chat: ChatMessage[], now: Date, lang: Lang):
  { id: string; text: string; agent: AgentRef } | null {
  const exited = state.status === 'exited' && state.exitStepId;
  if (state.status !== 'draft' && state.status !== 'notSent' && state.status !== 'unknown' && !exited) return null;
  const last = chat[chat.length - 1];
  // Zwykłe pytanie człowieka: najpierw odpowiada dostawca, potem wracamy do sprawy.
  if (last?.role === 'user' && !isGuideAnswer(last)) return null;

  let guideAt = -1;
  for (let i = chat.length - 1; i >= 0; i--) {
    const a = chat[i]!.agent;
    // `intro` też się liczy: nowe „Dokończ z asystentem” po odłożeniu wraca do pytań.
    if ((a?.kind === 'step' || a?.kind === 'consent' || a?.kind === 'paused' || a?.kind === 'intro' || a?.kind === 'exit') && a.caseId === def.id) { guideAt = i; break; }
  }
  const guide = chat[guideAt]?.agent;
  const humanSince = chat.slice(guideAt + 1).some((m) => m.role === 'user' && !isGuideAnswer(m));

  // Po „nie” w kroku potwierdzenia: jedna wiadomość z tym, co dalej (tytuł wyjścia zostaje tekstem dla historii).
  if (exited) {
    const step = def.steps.find((s) => s.id === state.exitStepId);
    if (guide?.kind === 'exit' || step?.kind !== 'confirm') return null;
    return { id: `guide:${def.id}:exit:${chat.length}`, text: translate(lang, step.exit.title), agent: { kind: 'exit', caseId: def.id, stepId: step.id } };
  }

  const review = isReview(def, state) || state.status !== 'draft';
  const step = def.steps[state.stepIndex];
  const target: AgentRef = review || !step
    ? { kind: 'consent', caseId: def.id }
    : { kind: 'step', caseId: def.id, stepId: step.id,
      ...(guide?.kind === 'step' && guide.stepId === step.id && guide.afterConfirm ? { afterConfirm: guide.afterConfirm } : {}) };

  // Odłożone: czeka na człowieka, chyba że kliknął „Wracam do pytania” (odpowiedź przyciskiem pod wiadomością o szkicu).
  if (guide?.kind === 'paused' && !humanSince && !chat.slice(guideAt + 1).some(isGuideAnswer)) return null;
  const same = guide?.kind === target.kind && (target.kind !== 'step' || (guide.kind === 'step' && guide.stepId === target.stepId));
  if (same && (!humanSince || last?.casePreview)) return null;

  const text = target.kind === 'step'
    ? fillTemplate(translate(lang, step!.question), now, lang)
    : translate(lang, 'Gotowe do wysłania: {title}', { title: fillTemplate(translate(lang, def.title), now, lang) });
  const key = target.kind === 'step' ? target.stepId : 'consent';
  return { id: `guide:${def.id}:${key}:${chat.length}`, text, agent: target };
}

const LEFT: readonly [string, string, string] = ['Zostało {n} pytanie.', 'Zostały {n} pytania.', 'Zostało {n} pytań.'];

/**
 * Ile zostało na karcie sprawy w Dziś: „Zostały 4 pytania · ok. 2 min” (pół minuty na pytanie). Agent nie odpowiada za człowieka,
 * więc liczą się tylko pytania bez odpowiedzi. Po wysłaniu albo po „nie” nic.
 */
export function heroQuestions(def: CaseDef, state: CaseState, lang: Lang): string | null {
  if (state.status !== 'new' && state.status !== 'draft') return null;
  const left = def.steps.filter((s) => !state.answers[s.id]).length;
  if (!left) return translate(lang, 'Zostało sprawdzenie i wysłanie.').replace(/\.$/, '');
  const count = translate(lang, plural(lang, left, LEFT), { n: left }).replace(/\.$/, '');
  return `${count} · ${translate(lang, 'ok. {n} min', { n: Math.ceil(left / 2) })}`;
}
