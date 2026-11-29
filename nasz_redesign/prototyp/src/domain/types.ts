export type PersonaId = 'marta' | 'jan' | 'ewa' | 'kacper' | 'zuzanna' | 'bartek';
export type Tone = 'ok' | 'warn' | 'alert';
export type IconName = 'back' | 'archive' | 'trash' | 'chev' | 'check' | 'vol' | 'mail' | 'reply' | 'info' | 'cal' | 'cards' | 'grid'
  | 'qr' | 'assistant' | 'car' | 'fam' | 'shield' | 'scan' | 'frame' | 'dots' | 'photo' | 'doc' | 'coin' | 'id' | 'close' | 'search' | 'send'
  | 'lock' | 'userlock' | 'usercheck' | 'globe' | 'passport' | 'house' | 'gauge' | 'wheel' | 'crash' | 'pill' | 'heart'
  | 'alert' | 'book' | 'flag' | 'cap' | 'tune' | 'history' | 'chatNew' | 'letterAsk' | 'deadline' | 'steps' | 'points' | 'insurance' | 'inspection' | 'valid' | 'renew' | 'discount' | 'pay' | 'lost' | 'sms' | 'question' | 'chatHistory' | 'tips' | 'mic' | 'voice' | 'wifiOff' | 'micOff' | 'stop'
  | 'fingerprint' | 'bell' | 'key' | 'activity' | 'lifebuoy' | 'power' | 'logout'
  | 'db' | 'extract' | 'train' | 'tree' | 'ticket' | 'stroller' | 'spark'
  | 'copy' | 'up' | 'down' | 'phone' | 'bang' | 'reorder' | 'docAdd' | 'plus';
export type Tint = 'violet' | 'blue' | 'green' | 'red' | 'amber' | 'teal';

/** Teksty mogą zawierać znaczniki szablonu ({D+6}, {M-3}, {rok}). */
/** `icon`: rodzaj źródła (rejestr `db`, dokument `cards`, pismo `mail`, wysłany wniosek `send`); domyślnie plik `doc`. */
/** Dokąd prowadzi kliknięcie źródła: dokument z portfela, pismo ze Skrzynki albo wysłany wniosek. */
export type SourceLink = { document: string } | { letter: string } | { sent: string };
/** `short`: nazwa na kafelku karty sprawy na ekranie „Dziś” („Pismo”, „JPK za {M-3}”). */
export interface Source { label: string; short?: string; detail?: string; icon?: IconName; link?: SourceLink }
/** Wniosek wysłany wcześniej (przykładowy): pokazuje, co poszło i dokąd. */
export interface SentDoc { id: string; title: string; to: string; sentDaysAgo: number; reference: string; status: string; fields: Field[] }
export interface Field { label: string; value: string; sensitive?: boolean; /** sekcja pod kartą, np. „Ubezpieczenie OC”; bez niej „Dane dokumentu” */ group?: string }
export type DocKind = 'mdowod' | 'prawo-jazdy' | 'kdr' | 'pojazd' | 'legitymacja';
export interface DocShortcut { icon: IconName; label: string; serviceId?: string }
export interface DocumentDef {
  id: string; kind: DocKind; title: string; holder: string;
  status: { tone: Tone; text: string };
  fields: Field[]; shortcuts: DocShortcut[];
  relatedCaseIds: string[];
  /** zdjęcie auta na karcie pojazdu (wygenerowane, bez marek i tablic) */
  photo?: string;
  /** Pojazd: „Historia pojazdu” z CEP i UFG, od najnowszego zdarzenia; `flag` wyróżnia zdarzenie, na które warto uważać (np. szkoda istotna). */
  history?: { owners: number; events: VehicleEvent[] };
  /** KDR: karty członków rodziny, które rodzic może okazać jak własną („Moi bliscy”); `validUntil` to szablon daty, bez niego karta jest bezterminowa. */
  relatives?: { name: string; relation: string; number: string; pesel: string; photo?: string; validUntil?: string }[];
  /** Notatka agenta nad danymi, tylko gdy jest coś do powiedzenia; szablon dat jak w polach. */
  agentNote?: string;
}
export interface VehicleEvent { date: string; event: string; detail?: string; flag?: boolean }
export interface TodayItem {
  id: string; section: 'upcoming' | 'background'; icon: IconName; tint: Tint;
  title: string; subtitle: string; dueInDays?: number; agoDays?: number; amount?: number;
  detail?: string; sources: Source[]; documentId?: string;
  /** Pozycja w tle już załatwiona (przyznane, aktywne); bez tego trwa (urząd rozpatruje). */
  done?: boolean;
  /** Szybki przycisk w wierszu Dziś: pytanie do asystenta (np. zapłata), dokument albo usługa. */
  action?: { label: string } & ({ ask: string } | { document: string } | { service: string });
}
export interface Letter {
  id: string; from: string; subject: string; datedDaysAgo: number; receivedDaysAgo: number;
  body: string[]; caseId?: string; unreadByDefault: boolean;
  /** Streszczenie od agenta nad treścią pisma: co to znaczy i co zrobić. */
  agentSummary?: string;
  /** Pismo z wynikiem sprawy: przychodzi dopiero, gdy ta sprawa jest na ostatnim etapie (i, z `afterCaseIf`, przy tej odpowiedzi). */
  afterCase?: string;
  afterCaseIf?: { stepId: string; optionId: string };
  /** Załącznik PDF z wynikiem sprawy `caseId` (otwiera ekran kopii PDF). */
  attachment?: string;
}
export interface Persona {
  id: PersonaId; firstName: string; lastName: string; vocative: string; gender: 'f' | 'm';
  city: string; age: number; blurb: string; initials: string; address: string;
  /** Wygenerowany portret fikcyjnej osoby (nie zdjęcie z pierwowzoru). */
  photo: string;
  documents: DocumentDef[]; today: TodayItem[]; inbox: Letter[]; sent?: SentDoc[];
  heroCaseId: string; hints: [string, string, string]; assistantSuggestions: string[];
  /** „Twoje dane” w profilu: kontakt, adres zameldowania (pola jak w dokumencie) i paszporty, także unieważnione. */
  contact: { email: string; phone: string };
  residence: Field[];
  passports: Passport[];
  /** Dane z rejestrów do wyciągów (domain/extracts.ts); bez pola wyciąg nie jest dostępny (np. bez firmy nie ma CEIDG). */
  registry?: {
    taxOffice?: string; income?: { year: number; amount: number };
    spouse?: { name: string; date: string; place: string };
    property?: { kw: string; address: string; area: string; use: string; owners: string; mortgage?: string };
    business?: { name: string; nip: string; regon: string; since: string; pkd: string };
  };
  /** Wyciągi wydane przed pokazem (np. dla banku), widoczne w „Wyciągi” jako gotowe. */
  extracts?: { id: string; daysAgo: number }[];
}
/** `cancelled`: paszport unieważniony (data i powód); bez niego ważny. */
export interface Passport {
  number: string; issued: string; validUntil: string; authority: string;
  cancelled?: { date: string; reason: string };
}
export interface ServiceDef {
  id: string; group: string; title: string; icon: IconName; tint: Tint;
  description: string; caseIds: string[];
}

// ——— Sprawy ———

export type Answer =
  | { kind: 'confirm'; value: boolean }
  | { kind: 'attachments'; selected: string[] }
  | { kind: 'choice'; optionId: string }
  | { kind: 'text'; value: string; edited: boolean }
  | { kind: 'upload'; fileName: string };
export type Answers = Record<string, Answer>;

interface StepBase { id: string; short: string; question: string; previewQuestion?: string; why: string }
export interface ConfirmStep extends StepBase {
  kind: 'confirm'; facts: Field[]; yes: string; no: string;
  exit: { title: string; body: string };
}
export interface AttachmentItem { id: string; title: string; meta: string; amount?: number; flag?: string }
export interface AttachmentsStep extends StepBase {
  kind: 'attachments'; items: AttachmentItem[];
  decision?: { itemId: string; yes: string; no: string; showLabel: string };
}
export interface ChoiceOption { id: string; title: string; meta?: string; defer?: boolean }
export interface ChoiceStep extends StepBase { kind: 'choice'; options: ChoiceOption[]; cta: string; note?: string }
export interface TextStep extends StepBase {
  kind: 'text'; draft: (a: Answers) => string; maxLength: number;
  keep: string; edit: string;
  /** id pytania, od którego zależy szkic */
  dependsOn?: string;
}
export interface UploadStep extends StepBase { kind: 'upload'; description: string; sampleFileName: string }
export type StepDef = ConfirmStep | AttachmentsStep | ChoiceStep | TextStep | UploadStep;

/** `doing`: nazwa etapu, gdy jest w toku (polecenie zamiast stanu, np. „Przygotuj odpowiedź”). */
export interface StageDef { id: string; label: string; short: string; note?: string; doing?: string }
export interface ReviewRowDef {
  label: string; source: (a: Answers) => string;
  value: (a: Answers, p: Persona) => string; editStepId?: string;
}
export type CaseStatus = 'new' | 'draft' | 'exited' | 'unknown' | 'notSent' | 'sent' | 'delivered';
export interface CaseDef {
  id: string; personaId: PersonaId; kind: 'reply' | 'application' | 'payment';
  authority: string; title: string; summary: string; sourceLinkLabel: string; letterId?: string;
  deadlineInDays: number; reference?: string; sources: Source[];
  stages: StageDef[];
  /** Indeks bieżącego etapu. Wartość stages.length oznacza, że wszystkie etapy się zakończyły. */
  stageAt: { before: number; sent: number; delivered: number };
  steps: StepDef[]; review: ReviewRowDef[];
  effect: string; confirmLabel: string; holdLabel: string;
  sentTitle: string; refLabel: string; refPrefix: string; afterNote: string;
  /** Gdy wniosek wymaga zgody rodzica, podsumowanie po jej otrzymaniu. */
  afterParentConsent?: string;
  /** Następny etap po wysyłce (przycisk w panelu, status, historia) i co wtedy mówi aplikacja. */
  deliveredLabel: string; deliveredNote: string | ((a: Answers) => string);
  /** true tylko dla ewa-dowod */
  userActsAfterSend: boolean;
  serviceId: string;
  /** Frazy (po `normalize`), którymi osoba prosi asystenta o załatwienie tej sprawy, np. „zaplac mandat”. */
  intents: string[];
  /**
   * Ekran przed pierwszym pytaniem (wzór: usługi w Diia): co trzeba będzie podać, ile to trwa i ile kosztuje.
   * Bez niego przebieg zaczyna się od razu od pytań.
   */
  intro?: { lead: string; needs: string[]; time: string; prices: { label: string; value: string }[] };
  /** Kwota zależna od odpowiedzi; wstawiana za {kwota} w skutku i na przycisku potwierdzenia. */
  amount?: (a: Answers) => string;
  /**
   * Co osoba dostaje na koniec sprawy, pokazane na ekranie zakończonej sprawy: plik PDF (np. zaświadczenie z KRK)
   * albo numer do przepisania (np. numer profilu kandydata na kierowcę). `when`: tylko przy tej odpowiedzi.
   */
  result?: { pdf?: { label: string; file: string }; number?: { label: string; value: string }; when?: { stepId: string; optionId: string } };
}
export interface LogEntry {
  at: string;
  type: 'started' | 'saved' | 'exited' | 'sendFailed' | 'checkedOffline' | 'checkedNotSent' | 'sent' | 'parentConsent' | 'delivered';
}
export interface CaseState {
  caseId: string; status: CaseStatus; stepIndex: number; answers: Answers; returnToReview: boolean;
  exitStepId?: string; submissionId?: string; reference?: string; sentAt?: string; attempts: number; log: LogEntry[];
}
export type CaseAction =
  | { type: 'start'; at: string }
  | { type: 'answer'; stepId: string; answer: Answer; at: string }
  | { type: 'back' }
  | { type: 'edit'; stepId: string }
  /** `pending`: odpowiedź bieżącego pytania jeszcze niezatwierdzona przyciskiem (np. wpisany tekst). */
  | { type: 'saveAndExit'; at: string; pending?: Answer }
  | { type: 'reopen' }
  | { type: 'submit'; at: string; online: boolean; submissionId: string; reference: string }
  | { type: 'checkStatus'; at: string; online: boolean }
  | { type: 'confirmParentConsent'; at: string }
  | { type: 'advance'; at: string }
  | { type: 'reset' };
