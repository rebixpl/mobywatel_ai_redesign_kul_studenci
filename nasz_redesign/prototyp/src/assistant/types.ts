import type { CaseState, Persona, Source } from '../domain/types';
import type { AssistantContext, ChatMessage, Tab } from '../state/types';

export type AssistantAction =
  | { kind: 'openCase'; caseId: string; label: string }
  | { kind: 'openDocument'; documentId: string; label: string }
  | { kind: 'openService'; serviceId: string; label: string }
  | { kind: 'openTab'; tab: Tab; label: string };

export interface AssistantInput {
  persona: Persona; caseStates: Record<string, CaseState>;
  context?: AssistantContext; history: ChatMessage[]; text: string; now: Date;
}
export interface AssistantReply { text: string; sources: Source[]; actions: AssistantAction[]; mode: 'scripted' | 'model' }
export interface AssistantProvider {
  id: 'scripted' | 'openai-compatible'; label: string;
  reply(input: AssistantInput, signal?: AbortSignal): Promise<AssistantReply>;
}
