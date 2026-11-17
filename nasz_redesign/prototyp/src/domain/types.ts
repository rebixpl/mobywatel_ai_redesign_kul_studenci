export type PersonaId = 'marta' | 'jan' | 'ewa' | 'kacper';
export type Tone = 'ok' | 'warn' | 'alert';
export type IconName = 'back' | 'chev' | 'check' | 'vol' | 'mail' | 'info' | 'cal' | 'cards' | 'grid'
  | 'qr' | 'spark' | 'car' | 'fam' | 'shield' | 'scan' | 'dots' | 'doc' | 'coin' | 'id' | 'close' | 'search' | 'send';
export type Tint = 'violet' | 'blue' | 'green' | 'red';

/** Teksty mogą zawierać znaczniki szablonu ({D+6}, {M-3}, {rok}). */
export interface Source { label: string; detail?: string }
export interface Field { label: string; value: string; sensitive?: boolean }
export type DocKind = 'mdowod' | 'prawo-jazdy' | 'kdr' | 'pojazd' | 'legitymacja';
export interface DocShortcut { icon: IconName; label: string; serviceId?: string }
export interface DocumentDef {
  id: string; kind: DocKind; title: string; holder: string;
  status: { tone: Tone; text: string };
  fields: Field[]; shortcuts: DocShortcut[];
  relatedCaseIds: string[];
}
export interface TodayItem {
  id: string; section: 'upcoming' | 'background'; icon: IconName; tint: Tint;
  title: string; subtitle: string; dueInDays?: number; agoDays?: number; amount?: number;
  detail?: string; sources: Source[]; documentId?: string;
}
export interface Letter {
  id: string; from: string; subject: string; datedDaysAgo: number; receivedDaysAgo: number;
  body: string[]; caseId?: string; unreadByDefault: boolean;
}
export interface Persona {
  id: PersonaId; firstName: string; lastName: string; vocative: string; gender: 'f' | 'm';
  city: string; age: number; blurb: string; initials: string; address: string;
  documents: DocumentDef[]; today: TodayItem[]; inbox: Letter[];
  heroCaseId: string; hints: [string, string, string]; assistantSuggestions: string[];
}
export interface ServiceDef {
  id: string; group: string; title: string; icon: IconName; tint: Tint;
  description: string; caseIds: string[];
}
