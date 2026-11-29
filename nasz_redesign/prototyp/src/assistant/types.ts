import type { Answer, CaseState, Persona, Source, Tone } from '../domain/types';
import type { AssistantContext, ChatMessage, Tab } from '../state/types';
import type { Lang } from '../i18n';

export type AssistantAction =
  | { kind: 'setLanguage'; lang: Lang; label: string }
  | { kind: 'openLetter'; letterId: string; label: string }
  | { kind: 'openCase'; caseId: string; label: string }
  | { kind: 'openDocument'; documentId: string; label: string; discounts?: true }
  | { kind: 'openService'; serviceId: string; label: string }
  | { kind: 'openTab'; tab: Tab; label: string }
  | { kind: 'openQr'; documentId: string; label: string }
  /** Wyciąg: `pdf` otwiera gotowy plik, bez niego ekran zamawiania. */
  | { kind: 'openExtract'; extractId: string; pdf?: true; label: string };

/**
 * Wiadomość czatu wskazująca na sprawę (nie kopiuje jej: treść dymka liczy się ze stanu sprawy).
 * `answer`: dymek człowieka z odpowiedzią na krok, nie idzie do dostawcy odpowiedzi.
 * `paused`: „Zapisałem szkic…” po odłożeniu kroku; prowadzenie stoi do następnej wiadomości człowieka.
 */
export type AgentRef =
  | { kind: 'intro'; caseId: string }
  | { kind: 'step'; caseId: string; stepId: string; afterConfirm?: string }
  | { kind: 'consent'; caseId: string }
  | { kind: 'answer'; caseId: string; stepId: string }
  | { kind: 'paused'; caseId: string }
  /** Po odpowiedzi, z którą sprawy nie da się załatwić w aplikacji: co dalej i powrót do pytania. */
  | { kind: 'exit'; caseId: string; stepId: string }
  | { kind: 'payment'; itemId: string };

/** Liczba z odpowiedzi do pokazania wizualnie: licznik z limitem (punkty karne) albo duża wartość z podpisem (data, kwota). */
export type AnswerStat =
  | { kind: 'meter'; value: number; max: number; tone: Tone }
  | { kind: 'figure'; label: string; value: string; due?: string; tone?: Tone }
  | { kind: 'list'; label: string; rows: StatRow[] };
/** Wiersz listy (pojazd): data, dni do końca („zostało 16 dni”) i kolor (do 30 dni bursztynowy, do 7 czerwony). */
export interface StatRow { title: string; detail?: string; note?: string; value: string; days?: number; due?: string; tone?: Tone }

export interface AssistantInput {
  pendingDraft?: Extract<Answer, { kind: 'text' }>;
  persona: Persona; caseStates: Record<string, CaseState>;
  context?: AssistantContext; history: ChatMessage[]; text: string; now: Date;
  /** Pozycje z Dziś zapłacone przez asystenta. */
  paid?: string[];
  /** Język odpowiedzi; bez niego polski. */
  lang?: Lang;
  /** Wyciągi zamówione w aplikacji (id → kiedy). */
  extracts?: Record<string, string>;
}
export interface AssistantReply {
  casePreview?: true;
  guideLabel?: { stepId: string; label: string };
  emergency?: true;
  text: string; sources: Source[]; actions: AssistantAction[]; mode: 'scripted' | 'model';
  agent?: AgentRef;
  stat?: AnswerStat;
  simulatedThinkingMs?: number;
}
export interface AssistantProvider {
  id: 'scripted' | 'openai-compatible'; label: string;
  reply(input: AssistantInput, signal?: AbortSignal): Promise<AssistantReply>;
}
