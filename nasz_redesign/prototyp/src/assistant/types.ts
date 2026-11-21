import type { CaseState, Persona, Source } from '../domain/types';
import type { AssistantContext, ChatMessage, Tab } from '../state/types';
import type { Lang } from '../i18n';

export type AssistantAction =
  | { kind: 'openCase'; caseId: string; label: string }
  | { kind: 'openDocument'; documentId: string; label: string; discounts?: true }
  | { kind: 'openService'; serviceId: string; label: string }
  | { kind: 'openTab'; tab: Tab; label: string };

export interface AssistantInput {
  persona: Persona; caseStates: Record<string, CaseState>;
  context?: AssistantContext; history: ChatMessage[]; text: string; now: Date;
  /** Język odpowiedzi; bez niego polski. */
  lang?: Lang;
}
export interface AssistantReply {
  text: string; sources: Source[]; actions: AssistantAction[]; mode: 'scripted' | 'model';
  simulatedThinkingMs?: number;
}
export interface AssistantProvider {
  id: 'scripted' | 'openai-compatible'; label: string;
  reply(input: AssistantInput, signal?: AbortSignal): Promise<AssistantReply>;
}
