import type { AgentRef, AnswerStat, AssistantAction } from '../assistant/types';
import type { Lang } from '../i18n';
import type { CaseAction, CaseState, PersonaId, Source } from '../domain/types';

export type Tab = 'today' | 'documents' | 'services' | 'qr';
export type AssistantContext = { caseId?: string; documentId?: string; serviceId?: string };
export type Screen =
  | { name: 'case'; caseId: string; focusStatus?: boolean } | { name: 'flow'; caseId: string }
  | { name: 'document'; documentId: string; reveal?: boolean; relative?: number } | { name: 'service'; serviceId: string }
  | { name: 'vehicleHistory'; documentId: string }
  | { name: 'inbox' } | { name: 'assistant'; context?: AssistantContext; ask?: string; start?: string } | { name: 'about' }
  | { name: 'demo' };
/** `via`: arkusz otwarty jako kolejna strona tego samego arkusza (push) albo powrót do poprzedniej (pop). */
export type SheetState = ((
  | { name: 'sources'; itemId: string } | { name: 'caseSources'; caseId: string }
  | { name: 'letter'; letterId: string; back?: Exclude<SheetState, null> }
  | { name: 'sent'; sentId: string; back?: Exclude<SheetState, null> } | { name: 'profile' } | { name: 'devices' } | { name: 'docMenu'; documentId: string } | { name: 'docOrder'; documentId?: string } | { name: 'addDoc' } | { name: 'language'; fromProfile?: boolean }
  | { name: 'why'; caseId: string; stepId: string } | { name: 'history'; caseId: string }
  | { name: 'documentQr'; documentId: string; relative?: number; back?: Exclude<SheetState, null> }
  | { name: 'discounts'; documentId: string; relative?: number }
) & { via?: 'push' | 'pop' }) | null;
export interface ChatMessage {
  id: string; role: 'user' | 'assistant'; text: string; at: string;
  sources?: Source[]; actions?: AssistantAction[]; mode?: 'scripted' | 'model'; error?: boolean;
  agent?: AgentRef;
  stat?: AnswerStat;
}
export interface PersonaState {
  cases: Record<string, CaseState>; readLetters: string[]; hiddenItems: string[]; chat: ChatMessage[];
  /** Pozycje z Dziś zapłacone przez asystenta (np. składka ZUS). */
  paid: string[];
  /** Kolejność dokumentów ustawiona przez osobę (id); puste: kolejność z danych. */
  docOrder: string[];
}
export type SettingToggle = 'contrast' | 'largeText' | 'simulateOffline';
export type Theme = 'auto' | 'light' | 'dark';
export type Settings = Record<SettingToggle, boolean> & { lang: Lang; theme: Theme };
export interface NavState { tab: Tab; stack: Screen[]; sheet: SheetState }
export interface AppState {
  version: 1; personaId: PersonaId; byPersona: Record<PersonaId, PersonaState>;
  settings: Settings; nav: NavState;
}
export type AppAction =
  | { type: 'selectPersona'; personaId: PersonaId } | { type: 'selectTab'; tab: Tab }
  | { type: 'push'; screen: Screen } | { type: 'pop' } | { type: 'popToRoot' }
  | { type: 'openSheet'; sheet: Exclude<SheetState, null> } | { type: 'closeSheet' }
  | { type: 'case'; caseId: string; action: CaseAction }
  | { type: 'setSetting'; key: SettingToggle; value: boolean } | { type: 'setLang'; lang: Lang } | { type: 'setTheme'; theme: Theme }
  | { type: 'setDocOrder'; order: string[] } | { type: 'markLetterRead'; letterId: string } | { type: 'hideItem'; itemId: string } | { type: 'payItem'; itemId: string }
  | { type: 'chatAppend'; message: ChatMessage } | { type: 'chatClear' }
  | { type: 'resetPersona' }
  | { type: 'syncFromOtherTab'; byPersona: Record<PersonaId, PersonaState>; settings: Settings };
