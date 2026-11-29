import type { AgentRef, AnswerStat, AssistantAction } from '../assistant/types';
import type { Lang } from '../i18n';
import type { Answer, CaseAction, CaseState, PersonaId, Source } from '../domain/types';

export type Tab = 'today' | 'documents' | 'services' | 'qr';
export type AssistantContext = { letterId?: string; caseId?: string; documentId?: string; serviceId?: string };
export type Screen =
  | { name: 'case'; caseId: string; focusStatus?: boolean } | { name: 'flow'; caseId: string }
  | { name: 'document'; documentId: string; reveal?: boolean; relative?: number } | { name: 'service'; serviceId: string }
  | { name: 'vehicleHistory'; documentId: string } | { name: 'pdf'; caseId: string } | { name: 'pdf'; extractId: string }
  | { name: 'extract'; extractId: string }
  | { name: 'inbox'; archive?: boolean } | { name: 'assistant'; context?: AssistantContext; ask?: string; start?: string } | { name: 'about' }
  | { name: 'demo' };
/** `via`: arkusz otwarty jako kolejna strona tego samego arkusza (push) albo powrót do poprzedniej (pop). */
export type SheetState = ((
  | { name: 'sources'; itemId: string } | { name: 'caseSources'; caseId: string }
  | { name: 'deleteLetter'; letterId: string }
  | { name: 'letter'; letterId: string; back?: Exclude<SheetState, null> }
  | { name: 'sent'; sentId: string; back?: Exclude<SheetState, null> } | { name: 'profile' } | { name: 'devices' }
  | { name: 'contact' } | { name: 'residence' } | { name: 'addressHistory' } | { name: 'passports' } | { name: 'passport'; number: string }
  | { name: 'notifications' } | { name: 'password' } | { name: 'activity' } | { name: 'support' }
  | { name: 'leave'; kind: 'logout' | 'deactivate' } | { name: 'signedOut'; kind: 'logout' | 'deactivate' } | { name: 'docMenu'; documentId: string } | { name: 'cars' } | { name: 'docOrder'; documentId?: string } | { name: 'addDoc' } | { name: 'language'; fromProfile?: boolean }
  | { name: 'why'; caseId: string; stepId: string } | { name: 'flowMenu'; caseId: string } | { name: 'history'; caseId: string } | { name: 'caseSent'; caseId: string }
  | { name: 'docAction'; documentId: string; action: 'lost' | 'renew' | 'pesel' | 'crash' | 'sell' }
  | { name: 'documentQr'; documentId: string; relative?: number; back?: Exclude<SheetState, null> }
  | { name: 'discounts'; documentId: string; relative?: number }
) & { via?: 'push' | 'pop' }) | null;
export interface ChatMessage {
  casePreview?: true;
  emergency?: true;
  id: string; role: 'user' | 'assistant'; text: string; at: string;
  sources?: Source[]; actions?: AssistantAction[]; mode?: 'scripted' | 'model'; error?: boolean;
  agent?: AgentRef;
  stat?: AnswerStat;
}
export interface PersonaState {
  cases: Record<string, CaseState>; readLetters: string[]; hiddenItems: string[]; chat: ChatMessage[];
  /** Pisma przeniesione do Archiwum Skrzynki (id). */
  archivedLetters: string[];
  deletedLetters: string[];
  /** Pozycje z Dziś zapłacone przez asystenta (np. składka ZUS). */
  paid: string[];
  /** Kolejność dokumentów ustawiona przez osobę (id); puste: kolejność z danych. */
  docOrder: string[];
  /** Wcześniejsze rozmowy z asystentem, najnowsza pierwsza („Nowa” odkłada tu bieżącą). */
  chats: SavedChat[];
  /** Wyciągi zamówione w aplikacji: id wyciągu → kiedy wydany (ISO); nowe zamówienie tego samego zastępuje stare. */
  extracts: Record<string, string>;
}
export interface SavedChat { id: string; title: string; at: string; messages: ChatMessage[] }
export type SettingToggle = 'contrast' | 'largeText' | 'simulateOffline';
export type Theme = 'auto' | 'light' | 'dark';
/** Układ Dokumentów: karuzela (domyślna) albo jeden z wariantów do wyboru w „Dostosuj widok”. */
export type DocLayout = 'karuzela' | 'stos' | 'lista' | 'siatka';
export type Settings = Record<SettingToggle, boolean> & { lang: Lang; theme: Theme; docLayout: DocLayout };
/** `front`: karta wybrana w stosie Dokumentów (przy kolejności `order`); przeżywa wejście w szczegóły i powrót,
 * a zmiana zakładki albo osoby buduje nawigację od nowa, więc stos znów zaczyna od pierwszego dokumentu. */
export interface NavState { tab: Tab; stack: Screen[]; sheet: SheetState; front?: { documentId: string; order: string } }
export interface AppState {
  version: 1; personaId: PersonaId; byPersona: Record<PersonaId, PersonaState>;
  settings: Settings; nav: NavState;
}
export type AppAction =
  | { type: 'selectPersona'; personaId: PersonaId } | { type: 'selectTab'; tab: Tab }
  | { type: 'push'; screen: Screen } | { type: 'pop' } | { type: 'popToRoot' }
  | { type: 'openSheet'; sheet: Exclude<SheetState, null> } | { type: 'closeSheet' }
  | { type: 'case'; caseId: string; action: CaseAction }
  | { type: 'setSetting'; key: SettingToggle; value: boolean } | { type: 'setLang'; lang: Lang } | { type: 'setTheme'; theme: Theme } | { type: 'setDocLayout'; layout: DocLayout }
  | { type: 'setWalletFront'; front: NonNullable<NavState['front']> }
  | { type: 'setDocOrder'; order: string[] } | { type: 'markLetterRead'; letterId: string } | { type: 'deleteLetter'; letterId: string } | { type: 'archiveLetter'; letterId: string; archived: boolean } | { type: 'hideItem'; itemId: string } | { type: 'unhideItem'; itemId: string } | { type: 'payItem'; itemId: string } | { type: 'issueExtract'; extractId: string; at: string }
  | { type: 'chatGuideAnswers'; caseId: string; messageId: string; choices: { stepId: string; answer: Answer }[] }
  | { type: 'chatAppend'; message: ChatMessage } | { type: 'chatClear' } | { type: 'chatRetry'; errorId: string }
  | { type: 'chatNew'; id: string; at: string } | { type: 'chatOpen'; id: string; newId: string; at: string }
  | { type: 'resetPersona' }
  | { type: 'syncFromOtherTab'; byPersona: Record<PersonaId, PersonaState>; settings: Settings };
