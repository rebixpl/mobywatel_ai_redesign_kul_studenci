# Prototyp „Sprawy na dziś" – plan implementacji

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Klikalny prototyp przeprojektowanego mObywatela: cała aplikacja, cztery osoby, każda z jedną sprawą do przejścia od początku do końca, opublikowany na GitHub Pages.

**Architecture:** Aplikacja jednostronicowa bez serwera. Dane osób i spraw są deklaratywne (pliki TypeScript w `src/domain`), a jeden czysty reduktor (`caseEngine`) prowadzi każdą sprawę przez pytania, sprawdzenie, wysyłkę i stany po wysyłce. Stan aplikacji trzyma jeden reduktor w kontekście Reacta i zapisuje go w `localStorage` osobno dla każdej osoby. Ekrany tylko czytają stan i wysyłają akcje.

**Tech Stack:** Vite, React, TypeScript (strict), zwykły CSS z własnymi tokenami, Vitest + Testing Library (jsdom). Bez routera, bez biblioteki stanu, bez frameworka CSS, bez biblioteki ikon.

**Spec:** [projekt-prototypu.md](projekt-prototypu.md) (zachowanie) i [tresci-person.md](tresci-person.md) (wszystkie dane i teksty). Wygląd: [koncepcje/sprawy-na-dzis.html](koncepcje/sprawy-na-dzis.html), ton „z kolorem".

## Global Constraints

- Katalog aplikacji: `nasz_redesign/prototyp/`. Wszystkie ścieżki w zadaniach są względem niego, chyba że zaczynają się od `/` repozytorium.
- Zależności wykonawcze: tylko `react` i `react-dom`. Deweloperskie: `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, typy Reacta. Nic więcej bez pytania.
- `vite.config.ts`: `base: './'` (strona działa pod dowolną ścieżką GitHub Pages).
- Interfejs wyłącznie po polsku. Teksty i dane bierz dosłownie z `tresci-person.md`. Nie wymyślaj nowych faktów urzędowych. Zdań oznaczonych `[W]` nie zaostrzaj.
- Żadnej daty bezwzględnej dla terminów. Terminy to przesunięcia w dniach od `now`. `now` pochodzi z zegara w kontekście, nigdy z `new Date()` w komponencie ani w domenie.
- Żadnej losowości w reduktorach. Identyfikatory i numery są przekazywane w akcji.
- Żadnych zdjęć z pierwowzoru, godła, logo mObywatela ani plików z `koncepcja_ze_strony_konkursu/`. Awatar to wygenerowany portret fikcyjnej osoby (`src/assets/osoby/`, zob. odstępstwa), bez zdjęcia inicjały. Znak aplikacji to biało-czerwony kwadrat z makiety.
- Klasy CSS z makiety (`.n-*`, `.glass`) przenoś bez zmiany nazw. Kolory, promienie i cienie tylko przez tokeny z `src/styles/tokens.css`.
- Rozmiary tekstu tylko przez tokeny `--fs-*` (patrz Zadanie 6), żeby działał tryb większego tekstu.
- Każdy element klikalny to `<button>` albo `<a>`. Cel dotyku min. 44×44 px. Widoczny fokus.
- Każda symulowana czynność (podpis, płatność, wysyłka, plik) ma na ekranie słowo „Symulacja".
- Klucz API nigdy nie trafia do repozytorium ani do zbudowanej strony.
- Praca na gałęzi `prototyp`. Commit po każdym zadaniu, komunikaty po polsku w trybie rozkazującym („Dodaj silnik sprawy"). Nie wypychaj (`git push`) bez zgody użytkownika.
- Po każdym zadaniu z interfejsem: uruchom `npm run dev`, obejrzyj ekran w szerokości 390 px i 320 px i porównaj z makietą. Rozjechany układ to niedokończone zadanie.

Polecenia (z katalogu aplikacji):

```bash
npm run dev          # serwer deweloperski
npm run test -- --run   # wszystkie testy jednorazowo
npm run build        # tsc + vite build do dist/
```

## Review Focus

Pięć sytuacji, których specyfikacja nie opisuje wprost, a które najłatwiej zepsują pokaz. Każda ma test w zadaniu, które jest właścicielem kodu.

1. **Odświeżenie strony w połowie sprawy.** Po przeładowaniu szkic wraca na to samo pytanie z tymi samymi odpowiedziami (Zadanie 5, Zadanie 18).
2. **Podwójne wysłanie.** Dwa szybkie potwierdzenia albo ponowienie po „nie wiemy, czy dotarło" dają w historii dokładnie jedną udaną wysyłkę (Zadanie 4, Zadanie 11).
3. **Zmiana osoby w połowie sprawy.** Na ekranie nie zostaje nic z poprzedniej osoby, a jej szkic czeka nietknięty (Zadanie 5, Zadanie 16).
4. **Niedostępny albo uszkodzony `localStorage`.** Aplikacja startuje czysto i działa w pamięci (Zadanie 5).
5. **Uruchomienie w dowolnym dniu.** Koniec miesiąca, koniec roku i weekend nie psują dat ani odmiany („zostały 2 dni", „zostało 5 dni") (Zadanie 2).

## Struktura plików

```
nasz_redesign/prototyp/
  index.html  package.json  tsconfig.json  vite.config.ts  .gitignore  README.md
  src/
    main.tsx  App.tsx
    test/setup.ts  test/render.tsx          # renderWithApp() z zegarem i pamięcią testową
    styles/tokens.css  base.css  shell.css  components.css  screens.css
    lib/dates.ts  text.ts  template.ts  storage.ts
    domain/types.ts
    domain/personas/marta.ts  jan.ts  ewa.ts  kacper.ts  index.ts
    domain/cases/marta-us.ts  jan-vat.ts  ewa-dowod.ts  kacper-mandat.ts  index.ts
    domain/services.ts
    domain/caseEngine.ts  caseSelectors.ts
    state/types.ts  appReducer.ts  persistence.ts  AppProvider.tsx  effects.ts
    assistant/types.ts  scripted.ts  rules.ts  openaiCompatible.ts   # ostatni dopiero w Zadaniu 19
    ui/Icon.tsx  Button.tsx  Group.tsx  Row.tsx  Pill.tsx  Callout.tsx  Sheet.tsx
       NavBar.tsx  TabBar.tsx  LargeTitle.tsx  Timeline.tsx  StageBar.tsx
       ProgressBar.tsx  HoldButton.tsx  StatusRow.tsx  DocCard.tsx  Avatar.tsx
    screens/TodayScreen.tsx  CaseScreen.tsx  FlowScreen.tsx
       steps/ConfirmStep.tsx  AttachmentsStep.tsx  ChoiceStep.tsx  TextStep.tsx  UploadStep.tsx
       ReviewStep.tsx  SendStates.tsx  ExitScreen.tsx
       DocumentsScreen.tsx  DocumentScreen.tsx  ServicesScreen.tsx  ServiceScreen.tsx
       QrScreen.tsx  InboxScreen.tsx  AssistantScreen.tsx  AboutScreen.tsx
       sheets/SourcesSheet.tsx  LetterSheet.tsx  ProfileSheet.tsx  WhySheet.tsx  HistorySheet.tsx
    shell/Shell.tsx  PhoneFrame.tsx  DemoPanel.tsx
/.github/workflows/pages.yml
```

Testy leżą obok kodu jako `*.test.ts` lub `*.test.tsx`.

---

### Task 1: Szkielet projektu i publikacja

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/test/setup.ts`, `src/App.test.tsx`
- Create: `/.github/workflows/pages.yml`

**Interfaces:**
- Produces: skrypty `dev`, `build` (`tsc -b && vite build`), `test` (`vitest`), `preview`; środowisko testów `jsdom` z `src/test/setup.ts` importującym `@testing-library/jest-dom/vitest`.

- [ ] **Step 1: Utwórz gałąź `prototyp` i szkielet Vite + React + TypeScript** w `nasz_redesign/prototyp/`. `tsconfig.json`: `strict: true`, `noUncheckedIndexedAccess: true`, `jsx: react-jsx`. `index.html`: `lang="pl"`, `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `<title>Sprawy na dziś</title>`, `<meta name="robots" content="noindex">`.

- [ ] **Step 2: Napisz test, który nie przechodzi**

```tsx
// src/App.test.tsx
import { render, screen } from '@testing-library/react';
import App from './App';

test('aplikacja ma główny obszar treści', () => {
  render(<App />);
  expect(screen.getByRole('main')).toBeInTheDocument();
});
```

- [ ] **Step 3: Uruchom test.** `npm run test -- --run`. Oczekiwane: FAIL (brak `main`).

- [ ] **Step 4: `App` renderuje `<main>` z tekstem „Sprawy na dziś".** Uruchom test ponownie. Oczekiwane: PASS.

- [ ] **Step 5: Dodaj `/.github/workflows/pages.yml`.** Wyzwalacze: `push` do `main` ze ścieżką `nasz_redesign/prototyp/**` oraz `workflow_dispatch`. Kroki z `working-directory: nasz_redesign/prototyp`: `actions/checkout`, `actions/setup-node` (Node 22, cache npm), `npm ci`, `npm run test -- --run`, `npm run build`, `actions/upload-pages-artifact` z `path: nasz_redesign/prototyp/dist`, `actions/deploy-pages`. Uprawnienia: `pages: write`, `id-token: write`, `contents: read`.

- [ ] **Step 6: Sprawdź budowanie.** `npm run build`. Oczekiwane: katalog `dist/` z `index.html`, w którym ścieżki zasobów zaczynają się od `./`.

- [ ] **Step 7: Commit** („Dodaj szkielet prototypu i publikację na Pages").

---

### Task 2: Daty, tekst i szablony

**Files:**
- Create: `src/lib/dates.ts`, `src/lib/text.ts`, `src/lib/template.ts`
- Test: `src/lib/dates.test.ts`, `src/lib/text.test.ts`, `src/lib/template.test.ts`

**Interfaces:**
- Produces:

```ts
// dates.ts
export function addDays(base: Date, days: number): Date;          // dni kalendarzowe, czas lokalny
export function formatShort(d: Date): string;                     // "pon. 23.11"
export function formatLong(d: Date): string;                      // "poniedziałek 23 listopada"
export function formatNumeric(d: Date): string;                   // "23.11.2026"
export function relativeDue(days: number): string;                // patrz testy
export function relativeAgo(days: number): string;                // 0 "dziś", 1 "wczoraj", n "n dni temu"
export function monthName(base: Date, offset: number): string;    // mianownik, małą literą
export function greeting(now: Date): 'Dzień dobry' | 'Dobry wieczór';
// text.ts
export function normalize(s: string): string;                     // małe litery, bez polskich znaków (ł→l), pojedyncze spacje
export function byGender<T>(g: 'f' | 'm', f: T, m: T): T;
export function formatPLN(amount: number, opts?: { decimals?: boolean }): string;
export function maskSensitive(value: string): string;             // zostawia 4 ostatnie znaki
// template.ts
export function fillTemplate(text: string, now: Date): string;
```

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```ts
// dates.test.ts
const now = new Date(2026, 10, 17, 9, 41);            // wt. 17.11.2026
test('formaty', () => {
  expect(formatShort(addDays(now, 6))).toBe('pon. 23.11');
  expect(formatLong(addDays(now, 6))).toBe('poniedziałek 23 listopada');
  expect(formatNumeric(addDays(now, -5))).toBe('12.11.2026');
});
test('przejście przez koniec miesiąca i roku', () => {
  expect(formatNumeric(addDays(new Date(2026, 11, 28), 6))).toBe('03.01.2027');
  expect(formatShort(addDays(new Date(2027, 1, 26), 3))).toBe('pon. 01.03');
});
test('odmiana terminu', () => {
  expect(relativeDue(0)).toBe('dziś');
  expect(relativeDue(1)).toBe('jutro');
  expect(relativeDue(2)).toBe('zostały 2 dni');
  expect(relativeDue(4)).toBe('zostały 4 dni');
  expect(relativeDue(5)).toBe('zostało 5 dni');
  expect(relativeDue(12)).toBe('zostało 12 dni');
  expect(relativeDue(22)).toBe('zostały 22 dni');
  expect(relativeDue(-1)).toBe('po terminie');
});
test('miesiące i powitanie', () => {
  expect(monthName(now, -3)).toBe('sierpień');
  expect(monthName(new Date(2027, 0, 10), -1)).toBe('grudzień');
  expect(greeting(new Date(2026, 10, 17, 17, 59))).toBe('Dzień dobry');
  expect(greeting(new Date(2026, 10, 17, 18, 0))).toBe('Dobry wieczór');
  expect(greeting(new Date(2026, 10, 17, 4, 59))).toBe('Dobry wieczór');
});
```

```ts
// text.test.ts
test('normalize', () => expect(normalize('  Zgubiłam  PORTFEL – żółć ')).toBe('zgubilam portfel – zolc'));
test('formatPLN', () => {
  expect(formatPLN(210)).toBe('210 zł');
  expect(formatPLN(41300)).toBe('41 300 zł');
  expect(formatPLN(1926.76)).toBe('1 926,76 zł');
  expect(formatPLN(200, { decimals: true })).toBe('200,00 zł');
});
test('maskSensitive', () => expect(maskSensitive('91071427765')).toBe('••••••• 7765'));
```

Separator tysięcy i odstęp przed „zł" to spacja niełamiąca (` `). W asercjach porównuj po zamianie ` ` na zwykłą spację.

```ts
// template.test.ts
const now = new Date(2026, 10, 17);
test('znaczniki', () => {
  expect(fillTemplate('Termin: {D+6}', now)).toBe('Termin: pon. 23.11');
  expect(fillTemplate('z dnia {D-5:num}', now)).toBe('z dnia 12.11.2026');
  expect(fillTemplate('{D+6:long}', now)).toBe('poniedziałek 23 listopada');
  expect(fillTemplate('VAT za {M-3}', now)).toBe('VAT za sierpień');
  expect(fillTemplate('ED-{rok}', now)).toBe('ED-2026');
  expect(fillTemplate('{nieznany} {D+x}', now)).toBe('{nieznany} {D+x}');
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL (brak modułów).
- [ ] **Step 3: Zaimplementuj trzy moduły.** Nazwy dni i miesięcy wpisz jako tablice (nie polegaj na `Intl`, bo jsdom i przeglądarki różnią się skrótami).
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Commit** („Dodaj daty, tekst i szablony").

---

### Task 3: Typy domeny, osoby i usługi

**Files:**
- Create: `src/domain/types.ts`, `src/domain/personas/{marta,jan,ewa,kacper,index}.ts`, `src/domain/services.ts`
- Test: `src/domain/personas/personas.test.ts`

**Interfaces:**
- Consumes: nic z kodu. Dane: `tresci-person.md`, sekcje „Osoby" i „Usługi".
- Produces:

```ts
export type PersonaId = 'marta' | 'jan' | 'ewa' | 'kacper';
export type Tone = 'ok' | 'warn' | 'alert';
export type IconName = 'back' | 'chev' | 'check' | 'vol' | 'mail' | 'info' | 'cal' | 'cards' | 'grid'
  | 'qr' | 'spark' | 'car' | 'fam' | 'shield' | 'scan' | 'dots' | 'doc' | 'coin' | 'id' | 'close' | 'search' | 'send';
export interface Source { label: string; detail?: string }            // teksty mogą mieć znaczniki szablonu
export interface Field { label: string; value: string; sensitive?: boolean }
export type DocKind = 'mdowod' | 'prawo-jazdy' | 'kdr' | 'pojazd' | 'legitymacja';
export interface DocumentDef {
  id: string; kind: DocKind; title: string; holder: string;
  status: { tone: Tone; text: string };
  fields: Field[]; shortcuts: { icon: IconName; label: string; serviceId?: string }[];
  relatedCaseIds: string[];
}
export interface TodayItem {
  id: string; section: 'upcoming' | 'background'; icon: IconName; tint: 'violet' | 'blue' | 'green' | 'red';
  title: string; subtitle: string; dueInDays?: number; agoDays?: number; amount?: number;
  detail?: string; sources: Source[]; documentId?: string;
}
export interface Letter { id: string; from: string; subject: string; datedDaysAgo: number; receivedDaysAgo: number;
  body: string[]; caseId?: string; unreadByDefault: boolean }
export interface Persona {
  id: PersonaId; firstName: string; lastName: string; vocative: string; gender: 'f' | 'm';
  city: string; age: number; blurb: string; initials: string; address: string;
  documents: DocumentDef[]; today: TodayItem[]; inbox: Letter[];
  heroCaseId: string; hints: [string, string, string]; assistantSuggestions: string[];
}
export interface ServiceDef { id: string; group: string; title: string; icon: IconName; tint: TodayItem['tint'];
  description: string; caseIds: string[] }
// personas/index.ts
export const PERSONAS: Record<PersonaId, Persona>;
export const PERSONA_ORDER: PersonaId[];        // ['marta','jan','ewa','kacper']
// services.ts
export const SERVICES: ServiceDef[];
export const SERVICE_GROUPS: string[];          // kolejność grup bez „Dla Ciebie"
```

Kolory kart dokumentów zależą od `DocKind` i są w CSS (Zadanie 7), nie w danych.

- [ ] **Step 1: Napisz test spójności, który nie przechodzi**

```ts
import { PERSONAS, PERSONA_ORDER } from './index';
import { SERVICES } from '../services';

test('są cztery osoby w ustalonej kolejności', () =>
  expect(PERSONA_ORDER).toEqual(['marta', 'jan', 'ewa', 'kacper']));

test.each(PERSONA_ORDER)('%s ma komplet danych', (id) => {
  const p = PERSONAS[id];
  expect(p.documents.length).toBeGreaterThanOrEqual(3);
  expect(new Set(p.documents.map((d) => d.id)).size).toBe(p.documents.length);
  expect(p.today.every((t) => t.sources.length > 0)).toBe(true);
  expect(p.today.filter((t) => t.documentId).every((t) => p.documents.some((d) => d.id === t.documentId))).toBe(true);
  expect(p.hints).toHaveLength(3);
  expect(p.assistantSuggestions.length).toBeGreaterThanOrEqual(3);
});

test('pierwszy dokument Kacpra to legitymacja, Marty mDowód', () => {
  expect(PERSONAS.kacper.documents[0]!.kind).toBe('legitymacja');
  expect(PERSONAS.marta.documents[0]!.kind).toBe('mdowod');
});

test('dane wrażliwe są oznaczone', () => {
  for (const id of PERSONA_ORDER) {
    const pesel = PERSONAS[id].documents.flatMap((d) => d.fields).filter((f) => f.label === 'PESEL');
    expect(pesel.length).toBeGreaterThan(0);
    expect(pesel.every((f) => f.sensitive)).toBe(true);
  }
});

test('usługi mają unikalne identyfikatory i opis', () => {
  expect(new Set(SERVICES.map((s) => s.id)).size).toBe(SERVICES.length);
  expect(SERVICES.every((s) => s.description.length > 10)).toBe(true);
});
```

- [ ] **Step 2: Uruchom test.** Oczekiwane: FAIL.
- [ ] **Step 3: Zapisz typy i dane.** Przepisz dosłownie wartości z `tresci-person.md`. Teksty z datami zapisuj ze znacznikami (`'OC do {D+12}'`). `heroCaseId`: `marta-us`, `jan-vat`, `ewa-dowod`, `kacper-mandat`. `relatedCaseIds`: mDowód Ewy → `ewa-dowod`, mPrawo jazdy Kacpra → `kacper-mandat`, pozostałe puste. Identyfikatory dokumentów są takie same u wszystkich osób: `mdowod`, `prawo-jazdy`, `kdr`, `pojazd`, `legitymacja`. Identyfikatory usług: slug z tytułu (np. `zastrzez-pesel`, `mandaty`, `dowod-osobisty`, `odpowiedz-na-pismo`).
- [ ] **Step 4: Uruchom test.** Oczekiwane: PASS.
- [ ] **Step 5: Commit** („Dodaj dane czterech osób i katalog usług").

---

### Task 4: Definicje spraw i silnik sprawy

**Files:**
- Create: `src/domain/cases/{marta-us,jan-vat,ewa-dowod,kacper-mandat,index}.ts`, `src/domain/caseEngine.ts`, `src/domain/caseSelectors.ts`
- Modify: `src/domain/types.ts` (typy spraw)
- Test: `src/domain/caseEngine.test.ts`, `src/domain/caseSelectors.test.ts`, `src/domain/cases/cases.test.ts`

**Interfaces:**
- Consumes: `Persona`, `Source`, `Field`, `fillTemplate`, `formatPLN`.
- Produces:

```ts
// types.ts (dopisz)
export type Answer =
  | { kind: 'confirm'; value: boolean }
  | { kind: 'attachments'; selected: string[] }
  | { kind: 'choice'; optionId: string }
  | { kind: 'text'; value: string; edited: boolean }
  | { kind: 'upload'; fileName: string };
export type Answers = Record<string, Answer>;

interface StepBase { id: string; question: string; why: string }
export interface ConfirmStep extends StepBase { kind: 'confirm'; facts: Field[]; yes: string; no: string;
  exit: { title: string; body: string } }
export interface AttachmentItem { id: string; title: string; meta: string; amount?: number; flag?: string }
export interface AttachmentsStep extends StepBase { kind: 'attachments'; items: AttachmentItem[];
  decision?: { itemId: string; yes: string; no: string; showLabel: string } }
export interface ChoiceStep extends StepBase { kind: 'choice';
  options: { id: string; title: string; meta?: string; defer?: boolean }[]; cta: string; note?: string }
export interface TextStep extends StepBase { kind: 'text'; draft: (a: Answers) => string; maxLength: number;
  keep: string; edit: string; dependsOn?: string }        // dependsOn: id pytania, od którego zależy szkic
export interface UploadStep extends StepBase { kind: 'upload'; description: string; sampleFileName: string }
export type StepDef = ConfirmStep | AttachmentsStep | ChoiceStep | TextStep | UploadStep;

export interface StageDef { id: string; label: string; short: string; note?: string }
export interface ReviewRowDef { label: string; source: (a: Answers) => string;
  value: (a: Answers, p: Persona) => string; editStepId?: string }
export type CaseStatus = 'new' | 'draft' | 'exited' | 'unknown' | 'notSent' | 'sent' | 'delivered';
export interface CaseDef {
  id: string; personaId: PersonaId; kind: 'reply' | 'application' | 'payment';
  authority: string; title: string; summary: string; sourceLinkLabel: string; letterId?: string;
  deadlineInDays: number; reference?: string; sources: Source[];
  stages: StageDef[];
  stageAt: { before: number; sent: number; delivered: number };   // indeks etapu „w toku” dla stanów
  steps: StepDef[]; review: ReviewRowDef[];
  effect: string; confirmLabel: string; holdLabel: string;
  sentTitle: string; refLabel: string; refPrefix: string; afterNote: string;
  userActsAfterSend: boolean;                                      // true tylko dla ewa-dowod
  serviceId: string;
}
export interface LogEntry { at: string; type: 'started' | 'saved' | 'exited' | 'sendFailed' | 'checkedOffline'
  | 'checkedNotSent' | 'sent' | 'delivered' }
export interface CaseState {
  caseId: string; status: CaseStatus; stepIndex: number; answers: Answers; returnToReview: boolean;
  exitStepId?: string; submissionId?: string; reference?: string; sentAt?: string; attempts: number; log: LogEntry[];
}
export type CaseAction =
  | { type: 'start'; at: string }
  | { type: 'answer'; stepId: string; answer: Answer; at: string }
  | { type: 'back' }
  | { type: 'edit'; stepId: string }
  | { type: 'saveAndExit'; at: string }
  | { type: 'reopen' }                                             // z 'exited' z powrotem do pytania
  | { type: 'submit'; at: string; online: boolean; submissionId: string; reference: string }
  | { type: 'checkStatus'; at: string; online: boolean }
  | { type: 'advance'; at: string }
  | { type: 'reset' };

// cases/index.ts
export const CASES: Record<string, CaseDef>;
// caseEngine.ts
export function initialCaseState(def: CaseDef): CaseState;
export function caseReducer(def: CaseDef, state: CaseState, action: CaseAction): CaseState;
// caseSelectors.ts
export function isReview(def: CaseDef, s: CaseState): boolean;                 // stepIndex === steps.length
export function canSubmit(def: CaseDef, s: CaseState): boolean;
export function currentStage(def: CaseDef, s: CaseState): number;
export function stageStates(def: CaseDef, s: CaseState): ('done' | 'now' | 'todo')[];
export function heroAction(def: CaseDef, s: CaseState): 'start' | 'resume' | 'check' | 'details' | null;
export interface ReviewRow { label: string; source: string; value: string; editStepId?: string }
export function reviewRows(def: CaseDef, s: CaseState, p: Persona, now: Date): ReviewRow[];
export function needsDecision(def: CaseDef, s: CaseState): boolean;            // czy sprawa czeka na osobę
```

Reguły reduktora (testy poniżej je przypinają):

- `start`: `new → draft`, dopisuje `started`. W innym stanie nic nie robi.
- `answer`: zapisuje odpowiedź. Jeśli to `confirm` z `value: false` → `status: 'exited'`, `exitStepId`, wpis `exited`, indeks bez zmian. Jeśli opcja `choice` ma `defer` → nic nie robi (ekran wysyła wtedy `saveAndExit`). Jeśli inne pytanie ma `dependsOn` równe temu pytaniu, a nowa odpowiedź różni się od poprzedniej → usuwa odpowiedź tamtego pytania. Następny indeks: gdy `returnToReview` → pierwsze pytanie bez odpowiedzi albo sprawdzenie, a flaga gaśnie; w przeciwnym razie `stepIndex + 1`.
- `back`: indeks o jeden w dół, nie niżej niż 0. Gasi `returnToReview`.
- `edit`: ustawia indeks pytania i `returnToReview: true`.
- `saveAndExit`: dopisuje `saved`. Stan zostaje `draft`.
- `reopen`: `exited → draft`, usuwa odpowiedź z `exitStepId`.
- `submit`: dozwolone tylko, gdy (`draft` i `canSubmit`) albo `notSent`. `submissionId` ustawiane raz i potem niezmienne. `attempts + 1`. `online: true` → `sent`, `sentAt`, `reference`, wpis `sent`. `online: false` → `unknown`, wpis `sendFailed`.
- `checkStatus`: tylko w `unknown`. `online: false` → wpis `checkedOffline`, stan bez zmian. `online: true` → `notSent`, wpis `checkedNotSent`.
- `advance`: `sent → delivered`, wpis `delivered`.
- `reset`: `initialCaseState(def)`.
- Każda niedozwolona akcja zwraca ten sam obiekt stanu (`toBe`).

Selektory: `currentStage` = `stageAt.delivered` dla `delivered`, `stageAt.sent` dla `sent`, w pozostałych stanach `stageAt.before`. `heroAction`: `new → 'start'`; `draft`, `exited`, `notSent → 'resume'`; `unknown → 'check'`; `sent` z `userActsAfterSend → 'details'`; inaczej `null`. `needsDecision` = `heroAction !== null`.

`stageAt`: `marta-us` i `jan-vat` `{before: 1, sent: 3, delivered: 4}`; `ewa-dowod` `{before: 0, sent: 2, delivered: 3}`; `kacper-mandat` `{before: 1, sent: 2, delivered: 3}`.

- [ ] **Step 1: Napisz testy silnika, które nie przechodzą**

```ts
import { CASES } from './cases';
import { caseReducer as r, initialCaseState } from './caseEngine';
import { canSubmit, isReview, reviewRows, currentStage, heroAction } from './caseSelectors';
import { PERSONAS } from './personas';

const def = CASES['marta-us']!;
const at = '2026-11-17T09:41:00.000Z';
const run = (...actions: Parameters<typeof r>[2][]) => actions.reduce((s, a) => r(def, s, a), initialCaseState(def));
const toReview = () => run(
  { type: 'start', at },
  { type: 'answer', stepId: def.steps[0]!.id, answer: { kind: 'confirm', value: true }, at },
  { type: 'answer', stepId: def.steps[1]!.id, answer: { kind: 'attachments', selected: ['sciany', 'okna', 'dach'] }, at },
  { type: 'answer', stepId: def.steps[2]!.id, answer: { kind: 'text', value: 'x', edited: false }, at },
);

test('ścieżka sukcesu', () => {
  const s = toReview();
  expect(isReview(def, s)).toBe(true);
  expect(canSubmit(def, s)).toBe(true);
  const sent = r(def, s, { type: 'submit', at, online: true, submissionId: 'a1', reference: 'ED-2026-4471' });
  expect(sent.status).toBe('sent');
  expect(sent.reference).toBe('ED-2026-4471');
  expect(currentStage(def, sent)).toBe(3);
  expect(heroAction(def, sent)).toBeNull();
});

test('podwójne wysłanie nie tworzy drugiej wysyłki', () => {
  const once = r(def, toReview(), { type: 'submit', at, online: true, submissionId: 'a1', reference: 'R1' });
  const twice = r(def, once, { type: 'submit', at, online: true, submissionId: 'a2', reference: 'R2' });
  expect(twice).toBe(once);
  expect(twice.log.filter((l) => l.type === 'sent')).toHaveLength(1);
  expect(twice.attempts).toBe(1);
});

test('brak połączenia: sprawdzenie, potem jedno ponowienie z tym samym identyfikatorem', () => {
  let s = r(def, toReview(), { type: 'submit', at, online: false, submissionId: 'a1', reference: 'R1' });
  expect(s.status).toBe('unknown');
  expect(heroAction(def, s)).toBe('check');
  expect(r(def, s, { type: 'submit', at, online: true, submissionId: 'a2', reference: 'R2' })).toBe(s);
  s = r(def, s, { type: 'checkStatus', at, online: false });
  expect(s.status).toBe('unknown');
  s = r(def, s, { type: 'checkStatus', at, online: true });
  expect(s.status).toBe('notSent');
  s = r(def, s, { type: 'submit', at, online: true, submissionId: 'a2', reference: 'R2' });
  expect(s.status).toBe('sent');
  expect(s.submissionId).toBe('a1');
  expect(s.log.filter((l) => l.type === 'sent')).toHaveLength(1);
  expect(s.attempts).toBe(2);
});

test('„nie” na potwierdzeniu kończy bez wysyłki i da się wrócić', () => {
  let s = run({ type: 'start', at },
    { type: 'answer', stepId: def.steps[0]!.id, answer: { kind: 'confirm', value: false }, at });
  expect(s.status).toBe('exited');
  expect(canSubmit(def, s)).toBe(false);
  s = r(def, s, { type: 'reopen' });
  expect(s.status).toBe('draft');
  expect(s.answers[def.steps[0]!.id]).toBeUndefined();
});

test('poprawka ze sprawdzenia wraca do sprawdzenia i zmienia podsumowanie', () => {
  const now = new Date(2026, 10, 17);
  let s = toReview();
  expect(reviewRows(def, s, PERSONAS.marta, now).find((x) => x.label === 'Załączniki')!.value)
    .toMatch(/3 faktury, 41.300 zł/);
  s = r(def, s, { type: 'edit', stepId: def.steps[1]!.id });
  expect(s.stepIndex).toBe(1);
  s = r(def, s, { type: 'answer', stepId: def.steps[1]!.id, answer: { kind: 'attachments', selected: ['sciany', 'okna'] }, at });
  expect(isReview(def, s)).toBe(true);
  expect(reviewRows(def, s, PERSONAS.marta, now).find((x) => x.label === 'Załączniki')!.value)
    .toMatch(/2 faktury, 32.600 zł/);
});

test('wstecz zachowuje odpowiedzi i nie schodzi poniżej zera', () => {
  let s = toReview();
  s = r(def, s, { type: 'back' });
  expect(s.stepIndex).toBe(2);
  expect(Object.keys(s.answers)).toHaveLength(3);
  expect(r(def, run({ type: 'start', at }), { type: 'back' }).stepIndex).toBe(0);
});

test('nie da się wysłać niepełnej sprawy', () => {
  const s = run({ type: 'start', at });
  expect(r(def, s, { type: 'submit', at, online: true, submissionId: 'a', reference: 'R' })).toBe(s);
});
```

```ts
// cases.test.ts – spójność wszystkich definicji
test.each(Object.values(CASES))('$id jest spójna', (c) => {
  expect(PERSONAS[c.personaId].heroCaseId).toBe(c.id);
  expect(c.stages.length).toBeGreaterThanOrEqual(4);
  expect(c.stageAt.before).toBeLessThan(c.stageAt.sent);
  expect(c.stageAt.sent).toBeLessThan(c.stageAt.delivered);
  expect(c.steps[0]!.kind).toBe('confirm');
  expect(c.review.filter((x) => x.editStepId).every((x) => c.steps.some((s) => s.id === x.editStepId))).toBe(true);
  expect(c.steps.filter((s) => s.kind === 'text' && s.dependsOn).every((s) =>
    s.kind === 'text' && c.steps.some((x) => x.id === s.dependsOn))).toBe(true);
  expect(SERVICES.some((s) => s.id === c.serviceId)).toBe(true);
});

test('zmiana kwoty u Jana usuwa zależny szkic', () => {
  const d = CASES['jan-vat']!;
  const [q1, q2, q3, q4] = d.steps.map((s) => s.id) as [string, string, string, string];
  let s = [
    { type: 'start', at } as const,
    { type: 'answer', stepId: q1, answer: { kind: 'confirm', value: true }, at } as const,
    { type: 'answer', stepId: q2, answer: { kind: 'choice', optionId: 'kwota-1320' }, at } as const,
    { type: 'answer', stepId: q3, answer: { kind: 'attachments', selected: ['faktura', 'przelew'] }, at } as const,
    { type: 'answer', stepId: q4, answer: { kind: 'text', value: 'a', edited: false }, at } as const,
  ].reduce((st, a) => caseReducer(d, st, a), initialCaseState(d));
  s = caseReducer(d, s, { type: 'edit', stepId: q2 });
  s = caseReducer(d, s, { type: 'answer', stepId: q2, answer: { kind: 'choice', optionId: 'kwota-1230' }, at });
  expect(s.answers[q4]).toBeUndefined();
  expect(s.stepIndex).toBe(3);                       // wraca do pytania o treść, nie do sprawdzenia
});

test('opcja „nie wiem” nie zapisuje odpowiedzi', () => {
  const d = CASES['jan-vat']!;
  const s0 = caseReducer(d, initialCaseState(d), { type: 'start', at });
  const s1 = caseReducer(d, s0, { type: 'answer', stepId: d.steps[1]!.id, answer: { kind: 'choice', optionId: 'nie-wiem' }, at });
  expect(s1).toBe(s0);
});
```

Identyfikatory przypięte testami: załączniki Marty `sciany`, `okna`, `dach` (oznaczony); opcje Jana `kwota-1320`, `kwota-1230`, `nie-wiem` (`defer`); załączniki Jana `faktura`, `przelew`. Pozostałe identyfikatory nazwij analogicznie (slug po polsku bez znaków diakrytycznych).

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zapisz cztery definicje spraw** z sekcji „Sprawy główne" w `tresci-person.md`. Wiersz „Załączniki" liczy pozycje i sumę z `amount` wybranych załączników i odmienia „faktura/faktury/faktur".
- [ ] **Step 4: Zaimplementuj `caseEngine.ts` i `caseSelectors.ts`** według reguł powyżej. `reviewRows` przepuszcza wartości i źródła przez `fillTemplate`.
- [ ] **Step 5: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 6: Commit** („Dodaj definicje spraw i silnik sprawy").

---

### Task 5: Stan aplikacji, zapis i nawigacja

**Files:**
- Create: `src/state/types.ts`, `src/state/appReducer.ts`, `src/state/persistence.ts`, `src/state/AppProvider.tsx`, `src/state/effects.ts`, `src/lib/storage.ts`, `src/test/render.tsx`
- Test: `src/state/appReducer.test.ts`, `src/state/persistence.test.ts`

**Interfaces:**
- Consumes: `caseReducer`, `initialCaseState`, `CASES`, `PERSONAS`.
- Produces:

```ts
// state/types.ts
export type Tab = 'today' | 'documents' | 'services' | 'qr';
export type AssistantContext = { caseId?: string; documentId?: string };
export type Screen =
  | { name: 'case'; caseId: string } | { name: 'flow'; caseId: string }
  | { name: 'document'; documentId: string } | { name: 'service'; serviceId: string }
  | { name: 'inbox' } | { name: 'assistant'; context?: AssistantContext } | { name: 'about' };
export type SheetState =
  | { name: 'sources'; itemId: string } | { name: 'caseSources'; caseId: string }
  | { name: 'letter'; letterId: string } | { name: 'profile' }
  | { name: 'why'; caseId: string; stepId: string } | { name: 'history'; caseId: string } | null;
export interface ChatMessage { id: string; role: 'user' | 'assistant'; text: string; at: string;
  sources?: Source[]; actions?: AssistantAction[]; mode?: 'scripted' | 'model'; error?: boolean }
export interface PersonaState { cases: Record<string, CaseState>; readLetters: string[];
  hiddenItems: string[]; chat: ChatMessage[] }
export interface Settings { contrast: boolean; largeText: boolean; simulateOffline: boolean }
export interface AppState { version: 1; personaId: PersonaId; byPersona: Record<PersonaId, PersonaState>;
  settings: Settings; nav: { tab: Tab; stack: Screen[]; sheet: SheetState } }
export type AppAction =
  | { type: 'selectPersona'; personaId: PersonaId } | { type: 'selectTab'; tab: Tab }
  | { type: 'push'; screen: Screen } | { type: 'pop' } | { type: 'popToRoot' }
  | { type: 'openSheet'; sheet: Exclude<SheetState, null> } | { type: 'closeSheet' }
  | { type: 'case'; caseId: string; action: CaseAction }
  | { type: 'setSetting'; key: keyof Settings; value: boolean }
  | { type: 'markLetterRead'; letterId: string } | { type: 'hideItem'; itemId: string }
  | { type: 'chatAppend'; message: ChatMessage } | { type: 'chatClear' }
  | { type: 'resetPersona' } | { type: 'resetAll' };
// appReducer.ts
export function initialAppState(personaId?: PersonaId): AppState;
export function appReducer(state: AppState, action: AppAction): AppState;
// persistence.ts
export const STORAGE_KEY = 'sprawy-na-dzis:v1';
export function loadState(storage: Storage | null): AppState | null;   // null: brak, błąd JSON, zła wersja
export function saveState(storage: Storage | null, state: AppState): void;  // nigdy nie rzuca
// lib/storage.ts
export function safeLocalStorage(): Storage | null;                    // null, gdy niedostępny lub rzuca
// AppProvider.tsx
export function AppProvider(props: { children: ReactNode; now?: () => Date; storage?: Storage | null;
  initialPersona?: PersonaId }): JSX.Element;
export function useApp(): { state: AppState; dispatch: Dispatch<AppAction>; persona: Persona;
  personaState: PersonaState; now: Date };
export function useCase(caseId: string): { def: CaseDef; state: CaseState; send: (a: CaseAction) => void };
// effects.ts
export const SEND_DELAY_MS = 900;
export function makeReference(prefix: string, now: Date, rand: () => number): string;   // "ED-2026-4471"
export function makeId(rand: () => number): string;
// test/render.tsx
export function renderWithApp(ui: ReactElement, opts?: { persona?: PersonaId; now?: Date; storage?: Storage | null }):
  RenderResult & { user: UserEvent; storage: Storage };
```

Reguły:

- `initialAppState`: każda osoba ma `cases` z `initialCaseState` dla swojej sprawy głównej, `readLetters` = pisma z `unreadByDefault: false`, puste `hiddenItems` i `chat`. Ustawienia wyłączone. Nawigacja: zakładka `today`, pusty stos, brak arkusza.
- `selectPersona`: zmienia `personaId`, zeruje nawigację do `today`. `byPersona` bez zmian.
- `selectTab`: czyści stos i arkusz.
- `pop`: jeśli otwarty arkusz, zamyka arkusz; inaczej zdejmuje ekran ze stosu.
- `case`: działa na sprawie bieżącej osoby. Sprawa innej osoby → stan bez zmian.
- `resetPersona`: stan bieżącej osoby jak z `initialAppState`. `resetAll`: całość, ustawienia też.
- Zapis: po każdej zmianie stanu `saveState` zapisuje wszystko oprócz `nav`. `loadState` odtwarza `nav` domyślne.
- Parametr adresu `?osoba=jan` wybiera osobę przy starcie i ma pierwszeństwo przed zapisem.
- `now` w `useApp` jest odczytywane raz na render dostawcy z funkcji `now` (domyślnie `() => new Date()`).
- Przycisk wstecz przeglądarki: `push` i `openSheet` robią `history.pushState`, zdarzenie `popstate` wysyła `pop`. W testach nie musi działać.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```ts
// appReducer.test.ts
const at = '2026-11-17T09:41:00.000Z';
test('zmiana osoby zeruje nawigację i nie rusza szkiców', () => {
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at } });
  s = appReducer(s, { type: 'push', screen: { name: 'flow', caseId: 'marta-us' } });
  s = appReducer(s, { type: 'openSheet', sheet: { name: 'profile' } });
  s = appReducer(s, { type: 'selectPersona', personaId: 'jan' });
  expect(s.nav).toEqual({ tab: 'today', stack: [], sheet: null });
  expect(s.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(s.byPersona.jan.cases['jan-vat']!.status).toBe('new');
});
test('akcja na cudzej sprawie nic nie zmienia', () => {
  const s = initialAppState('jan');
  expect(appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at } })).toBe(s);
});
test('wstecz najpierw zamyka arkusz', () => {
  let s = appReducer(initialAppState(), { type: 'push', screen: { name: 'inbox' } });
  s = appReducer(s, { type: 'openSheet', sheet: { name: 'profile' } });
  s = appReducer(s, { type: 'pop' });
  expect(s.nav.sheet).toBeNull();
  expect(s.nav.stack).toHaveLength(1);
});
test('reset osoby nie rusza innych osób ani ustawień', () => {
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'setSetting', key: 'contrast', value: true });
  s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at } });
  s = appReducer(s, { type: 'selectPersona', personaId: 'jan' });
  s = appReducer(s, { type: 'case', caseId: 'jan-vat', action: { type: 'start', at } });
  s = appReducer(s, { type: 'resetPersona' });
  expect(s.byPersona.jan.cases['jan-vat']!.status).toBe('new');
  expect(s.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(s.settings.contrast).toBe(true);
});
```

```ts
// persistence.test.ts
const mem = (): Storage => { const m = new Map<string, string>(); return {
  getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k),
  clear: () => m.clear(), key: () => null, get length() { return m.size; } } as Storage; };

test('zapis i odczyt zachowuje szkic, a nie nawigację', () => {
  const st = mem();
  let s = initialAppState('marta');
  s = appReducer(s, { type: 'case', caseId: 'marta-us', action: { type: 'start', at: 'x' } });
  s = appReducer(s, { type: 'push', screen: { name: 'flow', caseId: 'marta-us' } });
  saveState(st, s);
  const back = loadState(st)!;
  expect(back.byPersona.marta.cases['marta-us']!.status).toBe('draft');
  expect(back.nav.stack).toEqual([]);
});
test('uszkodzony zapis i zła wersja dają null', () => {
  const st = mem();
  st.setItem(STORAGE_KEY, '{nie json');
  expect(loadState(st)).toBeNull();
  st.setItem(STORAGE_KEY, JSON.stringify({ version: 0 }));
  expect(loadState(st)).toBeNull();
});
test('brak pamięci nie rzuca', () => {
  expect(loadState(null)).toBeNull();
  expect(() => saveState(null, initialAppState())).not.toThrow();
  const throwing = { ...mem(), setItem: () => { throw new Error('quota'); } } as Storage;
  expect(() => saveState(throwing, initialAppState())).not.toThrow();
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj reduktor, zapis, `safeLocalStorage`, dostawcę z hakami i `renderWithApp`.** `loadState` dodatkowo sprawdza, czy każda z czterech osób ma swoją sprawę główną; brak → `null`.
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Commit** („Dodaj stan aplikacji z zapisem i nawigacją").

---

### Task 6: Tokeny, style bazowe i powłoka

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/shell.css`, `src/shell/Shell.tsx`, `src/shell/PhoneFrame.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/shell/Shell.test.tsx`

**Interfaces:**
- Consumes: `AppProvider`, `useApp`.
- Produces: `<Shell>` (układ strony), `<PhoneFrame>{children}</PhoneFrame>`, atrybuty na kontenerze aplikacji `.app[data-contrast="on|off"][data-large="on|off"]`, tokeny CSS.

Tokeny (wartości z makiety, przepisz dokładnie):

```css
.app{
  --n-bg:#F2F3F8; --n-sf:#FFFFFF; --n-ink:#15172B; --n-mut:#6A6E86; --n-line:#E5E6EF;
  --n-pri:#2F3CED; --n-tint:#E8EAFE; --n-ok:#1F8A4C; --n-alert:#D4213D;
  --n-warnbg:#FFF4D1; --n-warnline:#EBC04A; --n-warnfg:#5A4200;
  --n-infobg:#F1F2FE; --n-infoline:#C3C8F9;
  --h-bg:linear-gradient(135deg,#2A36E4 0%,#3D5CF2 55%,#4F92F6 100%); --h-fg:#FFFFFF; --h-sub:rgba(255,255,255,.82);
  --h-note:#FFE08A; --h-step:#9BF0C0; --h-rest:rgba(255,255,255,.3); --h-btn:#FFFFFF; --h-btnfg:#2F3CED;
  --h-gl:rgba(255,255,255,.085); --h-sh:0 14px 26px -14px rgba(47,60,237,.7);
  --doc-mdowod:linear-gradient(135deg,#2A36E4,#3F6DF3 60%,#58A6F6);
  --doc-prawo-jazdy:linear-gradient(120deg,#6A3FE8,#B347C6 55%,#F0566B);
  --doc-kdr:linear-gradient(130deg,#5B2FD6,#7C4DE8 55%,#3F6DF3);
  --doc-pojazd:linear-gradient(130deg,#E8792E,#F0A23C 60%,#F6C65A);
  --doc-legitymacja:linear-gradient(130deg,#0F8F7A,#1FA98C 55%,#4FC3A1);
  --r-card:18px; --r-hero:24px; --r-btn:16px; --r-doc:20px; --r-pill:99px;
  --ts:1;
  --fs-10:calc(10px*var(--ts)); --fs-11:calc(11.5px*var(--ts)); --fs-12:calc(12.5px*var(--ts));
  --fs-13:calc(13.5px*var(--ts)); --fs-15:calc(15px*var(--ts)); --fs-17:calc(17px*var(--ts));
  --fs-19:calc(19px*var(--ts)); --fs-22:calc(22px*var(--ts)); --fs-28:calc(28px*var(--ts));
  --font:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,system-ui,sans-serif;
}
.app[data-large="on"]{ --ts:1.25 }
```

Tryb wysokiego kontrastu dopisuje Zadanie 17.

Układ:

- Szerokość okna ≥ 900 px i wysokość ≥ 620 px: dwie kolumny wyśrodkowane, po lewej `PhoneFrame` (ekran 390×844 px, ramka i zaokrąglenia jak w makiecie, skalowany w dół przez `transform: scale()` tak, żeby mieścił się w wysokości okna z marginesem 24 px), po prawej panel o szerokości 420 px (zawartość w Zadaniu 16). Tło strony `#ECEFF3`.
- W pozostałych przypadkach: aplikacja zajmuje całe okno (`100dvh`), bez ramki, z odstępami `env(safe-area-inset-*)`. Panel demonstracji jest wtedy dostępny z profilu.
- W ramce na komputerze widać pasek stanu z godziną z `now` (format `9:41`). Na telefonie paska nie rysujemy.
- Kontener `.app` ma `position: relative; overflow: hidden`, a obszar treści przewija się w pionie pod paskiem zakładek (dolny odstęp treści 96 px, gdy pasek jest widoczny).

- [ ] **Step 1: Napisz test, który nie przechodzi**

```tsx
test('powłoka ustawia tryby na kontenerze aplikacji', async () => {
  const { container } = renderWithApp(<Shell />);
  const app = container.querySelector('.app')!;
  expect(app).toHaveAttribute('data-contrast', 'off');
  expect(app).toHaveAttribute('data-large', 'off');
  expect(screen.getByRole('main')).toBeInTheDocument();
});
```

- [ ] **Step 2: Uruchom test.** Oczekiwane: FAIL.
- [ ] **Step 3: Zapisz tokeny, style bazowe (reset, `box-sizing`, `:focus-visible` z obrysem 3 px `--n-pri` i odstępem 2 px, `prefers-reduced-motion` wyłączające przejścia) oraz powłokę.** `App` = `<AppProvider><div class="page"><Shell/>{/* w Zadaniu 16: <DemoPanel variant="side"/> */}</div></AppProvider>`. `Shell` renderuje tylko telefon z aplikacją. O tym, czy widać ramkę i prawą kolumnę, decyduje wyłącznie CSS (`@media`), nie JavaScript, bo jsdom nie ma `matchMedia`. Elementy niewidoczne w danym układzie mają `display: none`. `Shell` zawiera też jeden globalny obszar komunikatów `role="status"` (dymek u dołu ekranu, znika po 4 s) i hak `useAnnounce(): (text: string) => void`.
- [ ] **Step 4: Uruchom test.** Oczekiwane: PASS.
- [ ] **Step 5: Obejrzyj w przeglądarce** przy 1440×900, 900×620, 390×844 i 320×640. Oczekiwane: ramka tylko w dwóch pierwszych, brak poziomego przewijania wszędzie.
- [ ] **Step 6: Commit** („Dodaj tokeny, style bazowe i powłokę z ramką telefonu").

---

### Task 7: Zestaw komponentów

**Files:**
- Create: wszystkie pliki z `src/ui/`, `src/styles/components.css`
- Test: `src/ui/HoldButton.test.tsx`, `src/ui/Sheet.test.tsx`, `src/ui/Timeline.test.tsx`

**Interfaces:**
- Consumes: tokeny, `IconName`, `Tone`.
- Produces:

```tsx
export function Icon(p: { name: IconName; size?: number; title?: string }): JSX.Element;   // ukryta dla czytników bez title
export function Button(p: { children: ReactNode; variant?: 'primary' | 'secondary' | 'tint' | 'pill' | 'link';
  onClick?: () => void; disabled?: boolean; icon?: IconName; full?: boolean }): JSX.Element;
export function Group(p: { children: ReactNode; label?: string }): JSX.Element;            // biała karta 18 px
export function Row(p: { icon?: { name: IconName; tint: 'violet' | 'blue' | 'green' | 'red' };
  title: string; subtitle?: string; trailing?: ReactNode; tone?: Tone; onClick?: () => void; chevron?: boolean }): JSX.Element;
export function Pill(p: { children: ReactNode; onClick?: () => void }): JSX.Element;
export function Callout(p: { kind: 'info' | 'warn'; children: ReactNode }): JSX.Element;
export function Sheet(p: { title: string; onClose: () => void; children: ReactNode }): JSX.Element;
export function NavBar(p: { title: string; onBack?: () => void; trailing?: ReactNode }): JSX.Element;
export function LargeTitle(p: { title: string; subtitle?: string; headingRef?: Ref<HTMLHeadingElement> }): JSX.Element;
export function TabBar(p: { tab: Tab; onTab: (t: Tab) => void; onAssistant: () => void }): JSX.Element;
export function Timeline(p: { stages: { label: string; note?: string; state: 'done' | 'now' | 'todo'; action?: ReactNode }[] }): JSX.Element;
export function StageBar(p: { stages: { short: string; state: 'done' | 'now' | 'todo' }[] }): JSX.Element;
export function ProgressBar(p: { current: number; total: number }): JSX.Element;           // aria-label "Pytanie 2 z 4"
export function HoldButton(p: { label: string; holdLabel: string; onConfirm: () => void; holdMs?: number; disabled?: boolean }): JSX.Element;
export function StatusRow(p: { tone: Tone; title: string; subtitle?: string }): JSX.Element;
export function DocCard(p: { doc: DocumentDef; front: boolean; onClick?: () => void; children?: ReactNode }): JSX.Element;
export function Avatar(p: { initials: string; size?: number }): JSX.Element;
```

Decyzje:

- **Icon:** jeden ukryty `<svg>` ze znakami `<symbol>` wstawiony raz w `Shell`. Ścieżki ikon `back`, `chev`, `check`, `vol`, `mail`, `info`, `cal`, `cards`, `grid`, `qr`, `spark`, `car`, `fam`, `shield`, `scan`, `dots` skopiuj z makiety. `doc`, `coin`, `id`, `close`, `search`, `send` dorysuj w tym samym stylu (obrys 1,8, zaokrąglone końce, pole 24×24).
- **Sheet:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` na tytuł. Po otwarciu fokus trafia na tytuł, `Escape` i dotknięcie tła zamykają, fokus nie wychodzi poza arkusz, po zamknięciu wraca do elementu, który go otworzył. Wysuwa się od dołu, maks. 88% wysokości, treść przewijana.
- **TabBar:** cztery zakładki w szklanej kapsule („Dziś", „Dokumenty", „Usługi", „Kod QR") i osobny okrągły przycisk z `aria-label="Asystent"`. `role="tablist"` nie jest potrzebne: to nawigacja (`<nav aria-label="Główna">`), aktywna pozycja ma `aria-current="page"`.
- **HoldButton:** postęp rysowany jako wypełnienie tła przycisku od lewej. Start na `pointerdown` oraz na `keydown` spacji lub Entera (bez powtórzeń klawisza). Anulowanie na `pointerup`, `pointerleave`, `pointercancel`, `keyup`, `blur`. Po `holdMs` (domyślnie 1200) woła `onConfirm` dokładnie raz i blokuje się. Pod przyciskiem stały tekst `holdLabel`. Z `prefers-reduced-motion` postęp pokazuje się skokowo, czas zostaje.
- **Timeline / StageBar:** stan przekazany też tekstem dla czytników (`<span class="sr-only">zakończone</span>`, „w toku", „przed nami").
- **Row** z `onClick` jest przyciskiem na całą szerokość.
- **NavBar:** przycisk wstecz ma `aria-label="Wstecz"`. Przycisk zamknięcia arkusza i asystenta ma `aria-label="Zamknij"`.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
// HoldButton.test.tsx
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
test('potwierdza dopiero po pełnym przytrzymaniu, tylko raz', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Podpisz i wyślij" holdLabel="Przytrzymaj, żeby podpisać" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Podpisz i wyślij/ });
  fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(1199));
  expect(onConfirm).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  expect(onConfirm).toHaveBeenCalledTimes(1);
  fireEvent.pointerUp(b); fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(2000));
  expect(onConfirm).toHaveBeenCalledTimes(1);
});
test('puszczenie przed czasem anuluje', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Zapłać/ });
  fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(600)); fireEvent.pointerUp(b);
  act(() => vi.advanceTimersByTime(2000));
  expect(onConfirm).not.toHaveBeenCalled();
});
test('działa z klawiatury', () => {
  const onConfirm = vi.fn();
  render(<HoldButton label="Zapłać" holdLabel="Przytrzymaj" onConfirm={onConfirm} />);
  const b = screen.getByRole('button', { name: /Zapłać/ });
  fireEvent.keyDown(b, { key: ' ' }); fireEvent.keyDown(b, { key: ' ', repeat: true });
  act(() => vi.advanceTimersByTime(1200));
  expect(onConfirm).toHaveBeenCalledTimes(1);
});
```

```tsx
// Sheet.test.tsx
test('arkusz jest dialogiem z tytułem i zamyka się klawiszem Escape', async () => {
  const onClose = vi.fn();
  render(<Sheet title="Skąd to wiem?" onClose={onClose}><p>treść</p></Sheet>);
  expect(screen.getByRole('dialog', { name: 'Skąd to wiem?' })).toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledTimes(1);
});
```

```tsx
// Timeline.test.tsx
test('oś podaje stan etapów tekstem', () => {
  render(<Timeline stages={[{ label: 'Pismo odebrane', state: 'done' }, { label: 'Doręczenie', state: 'now' }]} />);
  expect(screen.getByText('Pismo odebrane').closest('li')).toHaveTextContent('zakończone');
  expect(screen.getByText('Doręczenie').closest('li')).toHaveTextContent('w toku');
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj komponenty i `components.css`,** przenosząc reguły `.n-*` i `.glass` z makiety i zamieniając rozmiary tekstu na tokeny `--fs-*`.
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Commit** („Dodaj zestaw komponentów interfejsu").

---

### Task 8: Ekran Dziś

**Files:**
- Create: `src/screens/TodayScreen.tsx`, `src/screens/sheets/SourcesSheet.tsx`, `src/styles/screens.css`
- Modify: `src/shell/Shell.tsx` (renderowanie zakładki, stosu i arkuszy)
- Test: `src/screens/TodayScreen.test.tsx`

**Interfaces:**
- Consumes: `useApp`, `useCase`, `heroAction`, `stageStates`, `needsDecision`, `fillTemplate`, `relativeDue`, `formatShort`, `greeting`, komponenty UI.
- Produces: `<TodayScreen />`; w `Shell` funkcja wyboru widoku: szczyt stosu, a gdy stos pusty – zakładka; arkusz z `nav.sheet` nad widokiem. Pasek zakładek jest widoczny tylko, gdy stos jest pusty.

Zachowanie według sekcji „Dziś" w specyfikacji. Dodatkowo:

- Nagłówek ekranu: znak aplikacji po lewej; po prawej przycisk Skrzynki (`aria-label="Skrzynka, 1 nieprzeczytana"`, „2 nieprzeczytane”, „5 nieprzeczytanych”, a przy zerze „Skrzynka, brak nieprzeczytanych” i bez czerwonej kropki) i przycisk profilu (`aria-label="Profil: Marta Kowalska"`).
- Kafel główny pokazuje się, gdy `needsDecision` jest prawdą. Linia terminu: `Termin: {D+n}, {relativeDue}`. Dla szkicu pod terminem linia „Szkic, pytanie {n} z {m}" (m = liczba pytań + 1 za sprawdzenie; na sprawdzeniu „Szkic, zostało sprawdzenie").
- Przycisk kafla: `start` → „Zacznij" (wysyła `start` i otwiera `flow`), `resume` → „Dokończ sprawę" (otwiera `flow`), `check` → „Sprawdź status" (otwiera `flow`), `details` → „Zobacz szczegóły" (otwiera `case`). Dotknięcie tytułu kafla zawsze otwiera `case`.
- Gdy sprawa główna nie wymaga decyzji, pojawia się jako pierwszy wiersz „Toczy się bez Twojego udziału" z podtytułem z bieżącego etapu i otwiera `case`.
- Sekcja „Nadchodzi": sortowanie rosnąco po `dueInDays`, pozycje bez terminu na końcu. Wiersz pokazuje po prawej `formatShort` terminu, a gdy `dueInDays ≤ 7` – ton `alert`.
- Pozycje z `hiddenItems` nie są renderowane. Pusta sekcja znika razem z nagłówkiem.
- `SourcesSheet` (dla pozycji i dla sprawy): tytuł „Skąd to wiem?", lista źródeł, zdanie „Aplikacja pokazuje to, bo dotyczy Twoich dokumentów i pism.", przycisk „Nie pokazuj tej podpowiedzi" (tylko dla pozycji z „Nadchodzi").

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
const now = new Date(2026, 10, 17, 9, 41);
test('Marta widzi powitanie, pilną sprawę i termin', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  expect(screen.getByRole('heading', { level: 1, name: 'Dzień dobry, Marto' })).toBeInTheDocument();
  expect(screen.getByText('Jedna sprawa czeka na Ciebie.')).toBeInTheDocument();
  expect(screen.getByText('Urząd prosi o 3 faktury do ulgi w PIT-37')).toBeInTheDocument();
  expect(screen.getByText('Termin: pon. 23.11, zostało 6 dni')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zacznij' })).toBeInTheDocument();
});
test.each([['jan', 'Dzień dobry, Janie'], ['ewa', 'Dzień dobry, Ewo'], ['kacper', 'Dzień dobry, Kacprze']] as const)(
  '%s ma własne powitanie i nie widzi sprawy Marty', (persona, hello) => {
    renderWithApp(<Shell />, { persona, now });
    expect(screen.getByRole('heading', { level: 1, name: hello })).toBeInTheDocument();
    expect(screen.queryByText(/PIT-37/)).not.toBeInTheDocument();
  });
test('wieczorem powitanie się zmienia', () => {
  renderWithApp(<Shell />, { persona: 'marta', now: new Date(2026, 10, 17, 20, 0) });
  expect(screen.getByRole('heading', { level: 1, name: 'Dobry wieczór, Marto' })).toBeInTheDocument();
});
test('„Skąd to wiem?” pokazuje źródła, a ukrycie usuwa pozycję', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Kończy się OC Toyoty Corolli/ }));
  const dialog = screen.getByRole('dialog', { name: 'Skąd to wiem?' });
  expect(within(dialog).getByText(/rejestr pojazdów/i)).toBeInTheDocument();
  await user.click(within(dialog).getByRole('button', { name: 'Nie pokazuj tej podpowiedzi' }));
  expect(screen.queryByText(/Kończy się OC Toyoty Corolli/)).not.toBeInTheDocument();
});
test('po wysłaniu kafel znika, a sprawa toczy się bez udziału', () => {
  // stan początkowy z wysłaną sprawą zbuduj reduktorem i zapisz do pamięci testowej przed renderem
  renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  expect(screen.getByText('Nic nie wymaga dziś Twojej decyzji.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Dokończ sprawę' })).not.toBeInTheDocument();
  expect(screen.getByText(/czekamy/i)).toBeInTheDocument();
});
```

`storageWithSentCase(persona, caseId)` dodaj do `src/test/render.tsx`: buduje stan reduktorem (odpowiedzi „tak"/domyślne na wszystkie pytania, potem `submit` z `online: true`) i zapisuje `saveState`. Dodaj też `storageWithDraft(persona, caseId, answered: number)`.

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj ekran, arkusz źródeł i wybór widoku w `Shell`.**
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Porównaj z makietą** (ekran 1) przy 390 i 320 px dla każdej z czterech osób.
- [ ] **Step 6: Commit** („Dodaj ekran Dziś").

---

### Task 9: Ekran sprawy

**Files:**
- Create: `src/screens/CaseScreen.tsx`, `src/screens/sheets/LetterSheet.tsx`, `src/screens/sheets/HistorySheet.tsx`
- Test: `src/screens/CaseScreen.test.tsx`

**Interfaces:**
- Consumes: `useCase`, `stageStates`, `currentStage`, `heroAction`, komponenty UI, `PERSONAS[..].inbox`.
- Produces: `<CaseScreen caseId />`, `<LetterSheet letterId />`, `<HistorySheet caseId />`.

Układ od góry: `NavBar` („Sprawa", wstecz) → tytuł `h1` → linia „Sprawa: {imię nazwisko}, {instytucja}" → gdy `sent` lub `delivered`: `StatusRow` (`sentTitle`, „{refLabel} {reference}") → `Callout info` z „W skrócie" i linkiem `sourceLinkLabel` (otwiera `LetterSheet`, gdy sprawa ma `letterId`; inaczej arkusz źródeł sprawy) → `Timeline` w `Group` → notatka (`afterNote`, tylko po wysłaniu) → wiersz terminu („Termin", `{D+n}, {relativeDue}`; po wysłaniu znika) → linki „Zapytaj o tę sprawę" i „Historia działań".

- Przycisk w etapie „w toku": `start` → „Zacznij", `resume` → „Dokończ", `check` → „Sprawdź status". Wszystkie otwierają `flow` (pierwszy dodatkowo wysyła `start`). Po wysłaniu etap „w toku" nie ma przycisku, z wyjątkiem `userActsAfterSend`, gdzie pod osią jest ramka informacyjna z `afterNote`.
- `HistorySheet`: wpisy `log` od najnowszego, z godziną i opisem: `started` „Rozpoczęto", `saved` „Zapisano szkic", `exited` „Przerwano na pytaniu potwierdzającym", `sendFailed` „Próba wysyłki bez połączenia", `checkedOffline` „Sprawdzenie statusu bez połączenia", `checkedNotSent` „Sprawdzono: urząd tego nie ma", `sent` „Wysłano", `delivered` „Urząd potwierdził odbiór". Pusta historia: „Jeszcze nic się nie wydarzyło."
- `LetterSheet`: tytuł arkusza to temat pisma; pod nim nadawca, „Pismo z dnia {…}, odebrane {…}", akapity treści, dopisek „Pismo przykładowe", przycisk „Przejdź do sprawy" (tylko gdy `caseId` i nie jesteśmy już na tej sprawie). Otwarcie wysyła `markLetterRead`.
- Po wejściu na ekran fokus trafia na `h1`.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
test('sprawa pokazuje czyja jest, skrót, oś i termin', () => {
  renderWithApp(<CaseScreen caseId="marta-us" />, { persona: 'marta', now });
  expect(screen.getByText('Sprawa: Marta Kowalska, Urząd Skarbowy Warszawa-Mokotów')).toBeInTheDocument();
  expect(screen.getByText(/W skrócie/)).toBeInTheDocument();
  expect(screen.getByText('Pismo odebrane').closest('li')).toHaveTextContent('zakończone');
  expect(screen.getByText('Odpowiedź przygotowana').closest('li')).toHaveTextContent('w toku');
  expect(screen.getByText(/pon\. 23\.11, zostało 6 dni/)).toBeInTheDocument();
});
test('po wysłaniu jest status z numerem i etap doręczenia w toku, bez terminu', () => {
  renderWithApp(<CaseScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  expect(screen.getByText('Wysłane')).toBeInTheDocument();
  expect(screen.getByText(/Numer nadania ED-2026-\d{4}/)).toBeInTheDocument();
  expect(screen.getByText('Doręczenie').closest('li')).toHaveTextContent('w toku');
  expect(screen.queryByText('Termin')).not.toBeInTheDocument();
});
test('pismo otwiera się i znika z nieprzeczytanych', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  expect(screen.getByRole('button', { name: /Skrzynka, 1 nieprzeczytana/ })).toBeInTheDocument();
  await user.click(screen.getByText('Urząd prosi o 3 faktury do ulgi w PIT-37'));
  await user.click(screen.getByRole('button', { name: 'Pokaż pismo' }));
  expect(screen.getByRole('dialog', { name: 'Wezwanie do przedłożenia dokumentów' })).toBeInTheDocument();
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj ekran i dwa arkusze.**
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Porównaj z makietą** (ekrany 2 i 5).
- [ ] **Step 6: Commit** („Dodaj ekran sprawy z pismem i historią").

---

### Task 10: Przebieg pytań

**Files:**
- Create: `src/screens/FlowScreen.tsx`, `src/screens/steps/{ConfirmStep,AttachmentsStep,ChoiceStep,TextStep,UploadStep}.tsx`, `src/screens/ExitScreen.tsx`, `src/screens/sheets/WhySheet.tsx`
- Test: `src/screens/FlowScreen.test.tsx`

**Interfaces:**
- Consumes: `useCase`, `isReview`, typy kroków, komponenty UI.
- Produces: `<FlowScreen caseId />`, które według stanu sprawy renderuje: krok (`draft`, `stepIndex < steps.length`), `ExitScreen` (`exited`), a sprawdzenie i stany wysyłki z Zadania 11 (na razie miejsce na nie). Każdy komponent kroku ma propsy `{ def: <typ kroku>; answer?: Answer; answers: Answers; onAnswer: (a: Answer) => void; onDefer: () => void }`.

Wspólna rama kroku: `NavBar` z tytułem z rodzaju sprawy („Odpowiedź do urzędu" dla `reply`, „Wniosek" dla `application`, „Płatność" dla `payment`), wstecz (na pierwszym pytaniu zamyka przebieg i wraca do sprawy; dalej `back`), po prawej „{n} z {m}" → `ProgressBar` → pytanie jako `h1` → treść kroku → linki „Dlaczego o to pytam?" (arkusz `WhySheet` z `why`) i „Przeczytaj" (tylko gdy `speechSynthesis` ma głos `pl`; czyta pytanie) → na dole przyciski kroku oraz link „Zapisz i wyjdź" (wysyła `saveAndExit`, wraca do sprawy i ogłasza przez `useAnnounce` komunikat „Szkic zapisany. Wrócisz do tego samego pytania.”).

Kroki:

- **Confirm:** lista faktów w `Group` (etykieta nad wartością), przyciski `yes` (główny) i `no` (drugorzędny).
- **Attachments z `decision`:** lista pozycji; pozycje bez flagi zaznaczone i nieaktywne, pozycja z flagą na żółtym tle z przerywaną ramką i tekstem flagi; link `showLabel` otwiera arkusz z przykładowym podglądem (nazwa, kwota, „Dokument przykładowy"); przyciski `yes` (wszystkie pozycje) i `no` (bez oznaczonej).
- **Attachments bez `decision`:** każda pozycja to pole wyboru (domyślnie zaznaczone albo według poprzedniej odpowiedzi); przycisk „Dalej" albo „Dalej bez załączników".
- **Choice:** grupa przycisków opcji (`role="radiogroup"`); wybór podświetla opcję; przycisk `cta` aktywny po wyborze. Opcja z `defer` wysyła od razu `onDefer` (to samo co „Zapisz i wyjdź", z komunikatem „Szkic zapisany. Wróć, gdy sprawdzisz fakturę."). `note` pod listą.
- **Text:** szkic w ramce (`draft(answers)` przez `fillTemplate`), podpis „Szkic asystenta"; przyciski `keep` i `edit`. `edit` zamienia ramkę na `textarea` z etykietą „Treść odpowiedzi” (we wszystkich sprawach), licznikiem „{n}/{maxLength}", przyciskami „Zapisz treść" (nieaktywny dla pustego tekstu) i „Przywróć szkic". Zapisana własna treść: `edited: true`.
- **Upload:** opis, przycisk „Dodaj zdjęcie"; po dodaniu wiersz z nazwą pliku, dopiskiem „Przykładowy plik. Symulacja.", przyciski „Dalej" i „Usuń".
- **ExitScreen:** `h1` z `exit.title`, treść `exit.body`, przyciski „Wróć do pytania" (`reopen`) i „Wróć do Dziś".

Po każdej zmianie kroku fokus trafia na `h1` pytania.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
test('Marta przechodzi trzy pytania i trafia na sprawdzenie', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 0) });
  expect(screen.getByRole('heading', { level: 1, name: 'Czy to pismo dotyczy Ciebie i tej ulgi?' })).toBeInTheDocument();
  expect(screen.getByText('1 z 4')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Tak, to moja sprawa' }));
  expect(screen.getByRole('heading', { level: 1, name: /Jedna faktura jest na Jana Kowalskiego/ })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Nie, wyślij tylko 2' }));
  await user.click(screen.getByRole('button', { name: 'Zostaw tę treść' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
});
test('„nie” pokazuje wyjście bez wysyłki i pozwala wrócić', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="kacper-mandat" />, { persona: 'kacper', now, storage: storageWithDraft('kacper', 'kacper-mandat', 0) });
  await user.click(screen.getByRole('button', { name: 'Nie zgadzam się' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Tego nie załatwisz w prototypie' })).toBeInTheDocument();
  expect(screen.getByText(/Nic nie zostało zapłacone/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wróć do pytania' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Czy to Twój mandat?' })).toBeInTheDocument();
});
test('własna treść zastępuje szkic, pusta nie przechodzi', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 2) });
  await user.click(screen.getByRole('button', { name: 'Popraw treść' }));
  const box = screen.getByRole('textbox', { name: 'Treść odpowiedzi' });
  await user.clear(box);
  expect(screen.getByRole('button', { name: 'Zapisz treść' })).toBeDisabled();
  await user.type(box, 'Przesyłam faktury.');
  await user.click(screen.getByRole('button', { name: 'Zapisz treść' }));
  expect(screen.getByText('Przesyłam faktury.')).toBeInTheDocument();      // na sprawdzeniu
});
test('opcja „nie wiem” u Jana zapisuje szkic zamiast odpowiedzi', async () => {
  const { user, storage } = renderWithApp(<Shell />, { persona: 'jan', now, storage: storageWithDraft('jan', 'jan-vat', 1) });
  await user.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
  await user.click(screen.getByRole('radio', { name: /Nie wiem, muszę sprawdzić/ }));
  expect(screen.getByRole('status')).toHaveTextContent('Szkic zapisany. Wróć, gdy sprawdzisz fakturę.');
  expect(loadState(storage)!.byPersona.jan.cases['jan-vat']!.stepIndex).toBe(1);
});
test('Ewa dodaje przykładowe zdjęcie i wybiera urząd', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="ewa-dowod" />, { persona: 'ewa', now, storage: storageWithDraft('ewa', 'ewa-dowod', 1) });
  await user.click(screen.getByRole('button', { name: 'Dodaj zdjęcie' }));
  expect(screen.getByText(/Przykładowy plik\. Symulacja\./)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Dalej' }));
  await user.click(screen.getByRole('radio', { name: /Wieniawska 14/ }));
  await user.click(screen.getByRole('button', { name: 'Wybierz ten urząd' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Sprawdź przed wysłaniem' })).toBeInTheDocument();
});
```

Ostatni wiersz pierwszego i trzeciego testu wymaga nagłówka sprawdzenia: w tym zadaniu `FlowScreen` renderuje na sprawdzeniu sam nagłówek „Sprawdź przed wysłaniem" i listę `reviewRows` jako tekst. Zadanie 11 to rozbudowuje.

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj `FlowScreen`, pięć kroków, `ExitScreen` i `WhySheet`.**
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Porównaj z makietą** (ekran 3) i przejdź ręcznie każdy rodzaj kroku u wszystkich osób przy 320 px.
- [ ] **Step 6: Commit** („Dodaj przebieg pytań z pięcioma rodzajami kroków").

---

### Task 11: Sprawdzenie, potwierdzenie i wysyłka

**Files:**
- Create: `src/screens/steps/ReviewStep.tsx`, `src/screens/SendStates.tsx`
- Modify: `src/screens/FlowScreen.tsx`, `src/state/effects.ts`
- Test: `src/screens/Send.test.tsx`

**Interfaces:**
- Consumes: `reviewRows`, `canSubmit`, `HoldButton`, `makeReference`, `makeId`, `SEND_DELAY_MS`, `settings.simulateOffline`.
- Produces:

```ts
// effects.ts
export function useSubmitCase(caseId: string): { sending: boolean; submit: () => void; check: () => void; checking: boolean };
```

`submit()`: ustawia lokalne `sending`, po `SEND_DELAY_MS` wysyła `submit` z `online: !settings.simulateOffline` (odczytane w chwili zakończenia opóźnienia), `submissionId: makeId(Math.random)`, `reference: makeReference(def.refPrefix, now, Math.random)`. Drugie wywołanie w trakcie `sending` nic nie robi. `check()` analogicznie z `checkStatus`. Odmontowanie komponentu w trakcie opóźnienia anuluje wysyłkę (sprawa zostaje szkicem).

Widoki w `FlowScreen` według stanu:

- **Sprawdzenie** (`draft` na ostatnim indeksie lub `notSent`): `h1` „Sprawdź przed wysłaniem", `Group` z wierszami (źródło z etykietą małym tekstem nad wartością, `Pill` „Zmień" wysyła `edit`), `Callout warn` z „Skutek: {effect}", `HoldButton` (`confirmLabel`, `holdLabel`), przycisk drugorzędny „Zapisz i wróć później", dopisek „Symulacja. …" (dla płatności „Symulacja. Żadne pieniądze nie zostaną pobrane.", dla pozostałych „Symulacja. Podpis nie jest prawdziwy."). W stanie `notSent` nad listą `Callout info`: „Urząd tego nie ma. Możesz wysłać ponownie.", a przycisk ma etykietę „Wyślij ponownie".
- **Wysyłanie** (`sending`): wskaźnik i tekst „Wysyłam…” w elemencie z `aria-live="polite"` (nie `role="status"`, bo ten jest jeden, globalny), bez przycisków.
- **Wynik nieznany** (`unknown`): `h1` „Nie wiemy, czy dotarło", treść ze specyfikacji, przycisk „Sprawdź status"; po sprawdzeniu bez połączenia akapit „Nadal brak połączenia. Spróbuj za chwilę.” z `aria-live="polite"`.
- **Wysłane** (`sent`, `delivered`): `FlowScreen` zastępuje się ekranem sprawy (zdejmuje siebie ze stosu i wkłada `case`, jeśli go tam nie ma), a fokus trafia na status.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(() => vi.useRealTimers());
const hold = (name: RegExp) => { const b = screen.getByRole('button', { name }); fireEvent.pointerDown(b); act(() => vi.advanceTimersByTime(1200)); fireEvent.pointerUp(b); };

test('sprawdzenie pokazuje źródła, skutek i oznaczenie symulacji', () => {
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  expect(screen.getByText('z mDowodu', { exact: false })).toBeInTheDocument();
  expect(screen.getByText(/Wysłanego pisma nie da się cofnąć/)).toBeInTheDocument();
  expect(screen.getByText(/Symulacja\. Podpis nie jest prawdziwy\./)).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Zmień' })).toHaveLength(2);
});
test('wysyłka kończy się statusem z numerem, a dwa przytrzymania dają jedną wysyłkę', async () => {
  const { storage } = renderWithApp(<Shell />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  fireEvent.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
  hold(/Podpisz i wyślij do urzędu/);
  expect(screen.getByText('Wysyłam…')).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Wysłane')).toBeInTheDocument();
  const c = loadState(storage)!.byPersona.marta.cases['marta-us']!;
  expect(c.log.filter((l) => l.type === 'sent')).toHaveLength(1);
});
test('brak połączenia: nie wiemy, sprawdzenie, ponowienie, jedna wysyłka', async () => {
  const st = storageWithDraft('marta', 'marta-us', 3, { simulateOffline: true });
  const { storage } = renderWithApp(<Shell />, { persona: 'marta', now, storage: st });
  fireEvent.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
  hold(/Podpisz i wyślij do urzędu/); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByRole('heading', { level: 1, name: 'Nie wiemy, czy dotarło' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Wyślij ponownie/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sprawdź status' })); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Nadal brak połączenia. Spróbuj za chwilę.')).toBeInTheDocument();
  // wyłącz symulację braku połączenia akcją setSetting (pomocnik testowy), sprawdź ponownie:
  act(() => setSettingForTest('simulateOffline', false));
  fireEvent.click(screen.getByRole('button', { name: 'Sprawdź status' })); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Urząd tego nie ma. Możesz wysłać ponownie.')).toBeInTheDocument();
  hold(/Wyślij ponownie/); act(() => vi.advanceTimersByTime(900));
  expect(await screen.findByText('Wysłane')).toBeInTheDocument();
  expect(loadState(storage)!.byPersona.marta.cases['marta-us']!.log.filter((l) => l.type === 'sent')).toHaveLength(1);
});
test('Kacper płaci: inne etykiety i inna symulacja', () => {
  renderWithApp(<FlowScreen caseId="kacper-mandat" />, { persona: 'kacper', now, storage: storageWithDraft('kacper', 'kacper-mandat', 2) });
  expect(screen.getByRole('button', { name: /Zapłać 200,00 zł/ })).toBeInTheDocument();
  expect(screen.getByText(/Żadne pieniądze nie zostaną pobrane/)).toBeInTheDocument();
});
```

`storageWithDraft` dostaje czwarty parametr z ustawieniami. `setSettingForTest` wystaw z `src/test/render.tsx` (trzyma `dispatch` ostatnio wyrenderowanego dostawcy).

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj `useSubmitCase`, `ReviewStep`, `SendStates` i przejścia w `FlowScreen`.**
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Porównaj z makietą** (ekran 4) i przejdź ręcznie ścieżkę z brakiem połączenia.
- [ ] **Step 6: Commit** („Dodaj sprawdzenie, potwierdzenie przez przytrzymanie i stany wysyłki").

---

### Task 12: Dokumenty

**Files:**
- Create: `src/screens/DocumentsScreen.tsx`, `src/screens/DocumentScreen.tsx`
- Test: `src/screens/Documents.test.tsx`

**Interfaces:**
- Consumes: `persona.documents`, `DocCard`, `StatusRow`, `maskSensitive`, `fillTemplate`, `CASES`.
- Produces: `<DocumentsScreen />`, `<DocumentScreen documentId />`.

- **Lista:** nagłówek jak na Dziś, duży tytuł „Dokumenty". Stos kart: kolejność z danych, pierwsza na przodzie; karty z tyłu pokazują tylko pasek z nazwą i pastylką statusu (nakładanie −42 px jak w makiecie). Dotknięcie karty z tyłu przenosi ją na przód (stan lokalny ekranu, kolejność reszty zachowana). Przednia karta: nazwa, pastylka statusu, inicjały w miejscu zdjęcia, imię i nazwisko (dla pojazdu model i numer rejestracyjny), tekst „Dane ukryte, dopóki ich nie pokażesz", przyciski „Pokaż dane" i „Szczegóły" (oba otwierają ekran dokumentu, pierwszy z odsłoniętymi danymi).
- Pod stosem: okrągłe skróty przedniego dokumentu (z danych) i grupa „Wymaga uwagi" z dokumentami o tonie `warn` lub `alert` (wiersz otwiera dokument).
- **Ekran dokumentu:** `NavBar` z nazwą, karta, `StatusRow` (ton i tekst statusu; dla `ok` „Dokument ważny"), skróty, `Group` „Dane dokumentu" (etykieta nad wartością; pola `sensitive` zamaskowane; przełącznik „Pokaż dane"/„Ukryj dane" z `aria-pressed`), grupa „Sprawy związane z tym dokumentem" (z `relatedCaseIds`, wiersz otwiera sprawę; brak → sekcja znika), link „Zapytaj o ten dokument" (asystent z kontekstem).
- Skrót z `serviceId` otwiera usługę, bez `serviceId` jest nieaktywny wizualnie i ma `aria-disabled`.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
test('Kacper ma legitymację na przodzie, Marta mDowód', () => {
  const k = renderWithApp(<DocumentsScreen />, { persona: 'kacper', now });
  expect(k.container.querySelector('.n-card.front')).toHaveTextContent('mLegitymacja studencka');
  k.unmount();
  const m = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  expect(m.container.querySelector('.n-card.front')).toHaveTextContent('mDowód');
});
test('dotknięcie karty z tyłu przenosi ją na przód', async () => {
  const { user, container } = renderWithApp(<DocumentsScreen />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /mPrawo jazdy/ }));
  expect(container.querySelector('.n-card.front')).toHaveTextContent('mPrawo jazdy');
});
test('PESEL jest ukryty do świadomego odsłonięcia', async () => {
  const { user } = renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'marta', now });
  expect(screen.queryByText('91071427765')).not.toBeInTheDocument();
  expect(screen.getByText('••••••• 7765')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Pokaż dane' }));
  expect(screen.getByText('91071427765')).toBeInTheDocument();
});
test('dokument Ewy pokazuje alarm i prowadzi do jej sprawy', () => {
  renderWithApp(<DocumentScreen documentId="mdowod" />, { persona: 'ewa', now });
  expect(screen.getAllByText(/Dowód traci ważność sob\. 05\.12/).length).toBeGreaterThan(0);
  expect(screen.getByRole('button', { name: /Twój dowód traci ważność/ })).toBeInTheDocument();
});
```


- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj oba ekrany.**
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Porównaj z makietą** (ekran 6) dla czterech osób.
- [ ] **Step 6: Commit** („Dodaj portfel dokumentów i ekran dokumentu").

---

### Task 13: Usługi, ekran poza zakresem i Kod QR

**Files:**
- Create: `src/screens/ServicesScreen.tsx`, `src/screens/ServiceScreen.tsx`, `src/screens/QrScreen.tsx`
- Test: `src/screens/Services.test.tsx`

**Interfaces:**
- Consumes: `SERVICES`, `SERVICE_GROUPS`, `CASES`, `normalize`, komponenty UI.
- Produces: `<ServicesScreen />`, `<ServiceScreen serviceId />`, `<QrScreen />`, funkcja `openService(serviceId)` w `src/state/effects.ts`: jeśli usługa ma sprawę bieżącej osoby → `push case`, inaczej → `push service`.

- **Usługi:** duży tytuł, pole wyszukiwania (`type="search"`, etykieta „Szukaj usługi"), grupa „Dla Ciebie" (usługi mające sprawę bieżącej osoby), potem grupy według `SERVICE_GROUPS`. Filtr: `normalize(tytuł)` zawiera `normalize(zapytanie)`; grupy bez wyników znikają. Brak wyników: „Nie znalazłem takiej usługi." i przycisk „Zapytaj asystenta" (otwiera asystenta z wpisanym tekstem jako pierwszą wiadomością).
- **Poza zakresem:** `NavBar` z nazwą usługi, `h1` „Poza zakresem prototypu", zdanie ze specyfikacji z opisem usługi, przycisk „Wróć".
- **Kod QR:** duży tytuł „Kod QR", dwa kafle. „Pokaż kod": kod rysowany na `<canvas>` jako losowa siatka 25×25 z trzema znacznikami narożnymi (ziarno z `now`, żeby się nie zmieniał przy każdym renderze), sześć cyfr, odliczanie od 3:00 w `role="timer"`, po zerze przycisk „Odśwież kod"; dopisek „Kod przykładowy. Niczego nie potwierdza." „Zeskanuj kod": tekst „Prototyp nie używa kamery."

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
test('wyszukiwanie ignoruje polskie znaki i wielkość liter', async () => {
  const { user } = renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  await user.type(screen.getByRole('searchbox', { name: 'Szukaj usługi' }), 'zastrzez');
  expect(screen.getByRole('button', { name: /Zastrzeż PESEL/ })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Recepty/ })).not.toBeInTheDocument();
});
test('„Dla Ciebie” zależy od osoby', () => {
  const k = renderWithApp(<ServicesScreen />, { persona: 'kacper', now });
  expect(within(screen.getByRole('group', { name: 'Dla Ciebie' })).getByRole('button', { name: /Mandaty/ })).toBeInTheDocument();
  k.unmount();
  renderWithApp(<ServicesScreen />, { persona: 'ewa', now });
  expect(within(screen.getByRole('group', { name: 'Dla Ciebie' })).queryByRole('button', { name: /Mandaty/ })).not.toBeInTheDocument();
});
test('usługa bez sprawy otwiera ekran poza zakresem, ze sprawą – sprawę', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: 'Usługi' }));
  await user.click(screen.getByRole('button', { name: /Zastrzeż PESEL/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'Poza zakresem prototypu' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Wróć' }));
  await user.click(within(screen.getByRole('group', { name: 'Dla Ciebie' })).getByRole('button', { name: /Mandaty/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'Mandat 200 zł do zapłaty' })).toBeInTheDocument();
});
test('brak wyników proponuje asystenta', async () => {
  const { user } = renderWithApp(<ServicesScreen />, { persona: 'marta', now });
  await user.type(screen.getByRole('searchbox'), 'xyzxyz');
  expect(screen.getByText('Nie znalazłem takiej usługi.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zapytaj asystenta' })).toBeInTheDocument();
});
```

`Group` z `label` renderuje `role="group"` z `aria-label`.

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj trzy ekrany i `openService`.** Podłącz skróty dokumentów z Zadania 12 do `openService`.
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Commit** („Dodaj Usługi, ekran poza zakresem i Kod QR").

---

### Task 14: Skrzynka, profil i O prototypie

**Files:**
- Create: `src/screens/InboxScreen.tsx`, `src/screens/sheets/ProfileSheet.tsx`, `src/screens/AboutScreen.tsx`
- Test: `src/screens/Inbox.test.tsx`

**Interfaces:**
- Consumes: `persona.inbox`, `personaState.readLetters`, `LetterSheet`, `Settings`.
- Produces: `<InboxScreen />`, `<ProfileSheet />`, `<AboutScreen />`.

- **Skrzynka:** `NavBar` „Skrzynka", lista pism od najnowszego: nadawca, temat, `relativeAgo`, kropka i pogrubienie dla nieprzeczytanych (oraz tekst „nieprzeczytane" dla czytników). Wiersz otwiera `LetterSheet`.
- **Profil (arkusz):** inicjały, imię i nazwisko, „{miasto}, {wiek} lat, {opis}"; przełączniki „Wysoki kontrast" i „Większy tekst" (`role="switch"`); wiersze „Panel demonstracji" (tylko w układzie bez ramki; otwiera `DemoPanel` jako ekran, Zadanie 16) i „O prototypie".
- **O prototypie:** tekst ze specyfikacji treści, lista „Co pokazuje prototyp" (trzy zdania z sekcji „Po co" specyfikacji), lista „Czego nie robi", link do repozytorium (adres z `package.json` → `repository`), nazwa i wersja.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
test('otwarcie pisma zdejmuje je z licznika', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  await user.click(screen.getByRole('button', { name: /Skrzynka, 1 nieprzeczytana/ }));
  await user.click(screen.getByRole('button', { name: /Decyzja o stypendium rektora/ }));
  await user.keyboard('{Escape}');
  await user.click(screen.getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('button', { name: 'Skrzynka, brak nieprzeczytanych' })).toBeInTheDocument();
});
test('przełączniki wyglądu zmieniają tryb aplikacji', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: /Profil: Ewa Nowak/ }));
  await user.click(screen.getByRole('switch', { name: 'Większy tekst' }));
  expect(container.querySelector('.app')).toHaveAttribute('data-large', 'on');
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj ekran, arkusz i stronę informacyjną.**
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Commit** („Dodaj Skrzynkę, profil i stronę O prototypie").

---

### Task 15: Asystent z przygotowanymi odpowiedziami

**Files:**
- Create: `src/assistant/types.ts`, `src/assistant/rules.ts`, `src/assistant/scripted.ts`, `src/screens/AssistantScreen.tsx`
- Test: `src/assistant/scripted.test.ts`, `src/screens/AssistantScreen.test.tsx`

**Interfaces:**
- Consumes: `Persona`, `CASES`, `CaseState`, `normalize`, `fillTemplate`, `openService`.
- Produces:

```ts
// types.ts
export type AssistantAction =
  | { kind: 'openCase'; caseId: string; label: string }
  | { kind: 'openDocument'; documentId: string; label: string }
  | { kind: 'openService'; serviceId: string; label: string }
  | { kind: 'openTab'; tab: Tab; label: string };
export interface AssistantInput { persona: Persona; caseStates: Record<string, CaseState>;
  context?: AssistantContext; history: ChatMessage[]; text: string; now: Date }
export interface AssistantReply { text: string; sources: Source[]; actions: AssistantAction[]; mode: 'scripted' | 'model' }
export interface AssistantProvider { id: 'scripted' | 'openai-compatible'; label: string;
  reply(input: AssistantInput, signal?: AbortSignal): Promise<AssistantReply> }
// scripted.ts
export const scriptedProvider: AssistantProvider;           // label: 'Przygotowane odpowiedzi'
export function matchRule(input: AssistantInput): string;   // identyfikator reguły, do testów
```

Reguły i odpowiedzi: tabela „Asystent: przygotowane odpowiedzi" w `tresci-person.md`. Kolejność w tabeli to kolejność dopasowania. Reguły `case-*` przy kontekście sprawy dopasowują się bez słowa o piśmie. Słowa kluczowe krótsze niż 4 znaki („oc”, „sms”, „zus”) dopasowuj tylko jako całe słowa, żeby „oc” nie łapało „pomoc” ani „docieplenie”. Dłuższe dopasowuj jako fragment.

Ekran: `NavBar` „Asystent" z przyciskiem zamknięcia i przyciskiem „Wyczyść rozmowę" (`chatClear`), pod spodem tryb pracy (`provider.label`). Pastylka kontekstu „Pytasz o: {tytuł sprawy lub dokumentu}" z przyciskiem usunięcia. Pusty stan: zdanie „Jestem asystentem opartym na sztucznej inteligencji, nie człowiekiem. Pomagam znaleźć i zrozumieć Twoje sprawy. Niczego nie wysyłam bez Ciebie." i podpowiedzi osoby jako przyciski. Wiadomości: dymek osoby po prawej (indygo), odpowiedź po lewej (biała karta) ze źródłami jako pastylki i akcjami jako przyciski. Lista wiadomości ma `role="log"` i `aria-live="polite"`. Po wysłaniu: wskaźnik „Piszę…" przez 500 ms, potem odpowiedź. Pole tekstowe z etykietą „Twoje pytanie", limit 500 znaków, wysyłka Enterem i przyciskiem (nieaktywnym dla pustego tekstu). Stopka ze specyfikacji treści. Akcja z odpowiedzi zamyka asystenta i przechodzi do celu.

Rozmowa jest zapisywana w `personaState.chat`, osobno dla każdej osoby.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```ts
// scripted.test.ts
const base = (persona: PersonaId, text: string, context?: AssistantContext): AssistantInput => ({
  persona: PERSONAS[persona], caseStates: initialAppState(persona).byPersona[persona].cases,
  context, history: [], text, now: new Date(2026, 10, 17) });

test.each([
  ['marta', 'Co to za pismo z Urzędu Skarbowego?', 'case-what'],
  ['marta', 'co bedzie jesli nie odpowiem w terminie', 'case-ignore'],
  ['kacper', 'ILE MAM PUNKTÓW KARNYCH?', 'points'],
  ['jan', 'Kiedy kończy się OC Transportera?', 'oc'],
  ['ewa', 'Dostałam dziwnego SMS-a', 'sms'],
  ['jan', 'Zgubiłem portfel', 'lost'],
  ['marta', 'jaka będzie jutro pogoda', 'fallback'],
] as const)('%s: „%s” → %s', (p, text, rule) => expect(matchRule(base(p, text))).toBe(rule));

test('kontekst sprawy wystarcza do pytania o sprawę', () =>
  expect(matchRule(base('kacper', 'o co chodzi?', { caseId: 'kacper-mandat' }))).toBe('case-what'));

test('odpowiedź o punktach bierze dane właściwej osoby', async () => {
  const k = await scriptedProvider.reply(base('kacper', 'ile mam punktów?'));
  expect(k.text).toMatch(/3/); expect(k.text).toMatch(/20/);
  expect(k.actions).toContainEqual({ kind: 'openDocument', documentId: 'prawo-jazdy', label: 'Pokaż dokument' });
  const m = await scriptedProvider.reply(base('marta', 'ile mam punktów?'));
  expect(m.text).toMatch(/5/); expect(m.text).not.toMatch(/20/);
});

test('pytanie o legitymację u osoby bez legitymacji', async () => {
  const r = await scriptedProvider.reply(base('marta', 'do kiedy ważna jest legitymacja?'));
  expect(r.text).toBe('Nie widzę legitymacji studenckiej w Twoich dokumentach.');
  expect(r.actions).toEqual([]);
});

test('odpowiedź zastępcza nie udaje wiedzy', async () => {
  const r = await scriptedProvider.reply(base('marta', 'jaka będzie pogoda'));
  expect(r.text).toMatch(/nie mam przygotowanej odpowiedzi/);
  expect(r.mode).toBe('scripted');
});
```

```tsx
// AssistantScreen.test.tsx
test('podpowiedź daje odpowiedź ze źródłem i akcją prowadzącą do sprawy', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.getByText('Przygotowane odpowiedzi')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Co to za pismo z Urzędu Skarbowego?' }));
  const log = screen.getByRole('log');
  expect(await within(log).findByText(/faktury za docieplenie domu/)).toBeInTheDocument();
  await user.click(within(log).getByRole('button', { name: 'Otwórz sprawę' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Urząd prosi o 3 faktury do ulgi w PIT-37' })).toBeInTheDocument();
});
test('rozmowa jednej osoby nie przechodzi do drugiej', async () => {
  const st = storageWithChat('marta', 'Co to za pismo?');
  renderWithApp(<Shell />, { persona: 'jan', now, storage: st });
  fireEvent.click(screen.getByRole('button', { name: 'Asystent' }));
  expect(screen.queryByText('Co to za pismo?')).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj reguły, dostawcę i ekran.** Dodaj do `src/test/render.tsx` pomocnik `storageWithChat(persona, text)` (zapisuje jedną wiadomość osoby w jej rozmowie). Podłącz „Zapytaj o tę sprawę", „Zapytaj o ten dokument" i „Zapytaj asystenta" z Usług.
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Commit** („Dodaj asystenta z przygotowanymi odpowiedziami").

---

### Task 16: Panel demonstracji i wybór osoby

**Files:**
- Create: `src/shell/DemoPanel.tsx`
- Modify: `src/shell/Shell.tsx`, `src/screens/sheets/ProfileSheet.tsx`
- Test: `src/shell/DemoPanel.test.tsx`

**Interfaces:**
- Consumes: `PERSONAS`, `PERSONA_ORDER`, `useApp`, `useCase`, akcje `selectPersona`, `resetPersona`, `setSetting`, `case/advance`.
- Produces: `<DemoPanel variant="side" | "screen" />`.

Zawartość od góry (wzór: prawa kolumna strony mobywatel.ai, ale naszym stylem):

1. Etykieta „Prototyp konkursowy" i tytuł `h2` „Tak mógłby wyglądać mObywatel z asystentem". Jedno zdanie: „Wybierz osobę i przejdź jej sprawę. Wszystko jest symulacją na fikcyjnych danych."
2. „Osoba w pokazie": cztery karty (inicjały, imię, „{miasto}, {wiek} lat"), `aria-pressed` na wybranej.
3. „Co sprawdzić": trzy wskazówki wybranej osoby jako lista numerowana.
4. „Sterowanie pokazem": przycisk „Zacznij tę osobę od nowa"; przełącznik „Symuluj brak połączenia"; przycisk „Urząd potwierdził odbiór" (aktywny tylko, gdy sprawa główna jest `sent`; wysyła `advance`); przełączniki „Wysoki kontrast" i „Większy tekst".
5. Stopka: „Osoby i dane są fikcyjne. To nie jest usługa administracji publicznej." i link „O prototypie".

W układzie z ramką panel jest w prawej kolumnie (`variant="side"`, wstawiany w `App` obok `Shell`). Bez ramki prawa kolumna ma `display: none`, a panel otwiera się z profilu jako ekran (`variant="screen"`). Wiersz „Panel demonstracji” w profilu jest ukryty przez CSS w układzie z ramką.

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
test('zmiana osoby podmienia całą aplikację i wskazówki', async () => {
  const { user } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Kacper/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'Dzień dobry, Kacprze' })).toBeInTheDocument();
  expect(screen.queryByText(/Marto|Kowalska|PIT-37/)).not.toBeInTheDocument();
  expect(screen.getByText(/Zapłać mandat i zobacz różnicę/)).toBeInTheDocument();
});
test('zmiana osoby w połowie sprawy nie gubi szkicu', async () => {
  const { user } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 2) });
  await user.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
  await user.click(screen.getByRole('button', { name: /Jan/ }));
  expect(screen.getByRole('heading', { level: 1, name: 'Dzień dobry, Janie' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Marta/ }));
  expect(screen.getByText(/Szkic, pytanie 3 z 4/)).toBeInTheDocument();
});
test('„Urząd potwierdził odbiór” jest aktywne dopiero po wysłaniu', async () => {
  const { user } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  const b = screen.getByRole('button', { name: 'Urząd potwierdził odbiór' });
  expect(b).toBeEnabled();
  await user.click(b);
  expect(b).toBeDisabled();
});
test('reset czyści tylko wybraną osobę', async () => {
  const { user } = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona: 'marta', now, storage: storageWithSentCase('marta', 'marta-us') });
  await user.click(screen.getByRole('button', { name: 'Zacznij tę osobę od nowa' }));
  expect(screen.getByRole('button', { name: 'Zacznij' })).toBeInTheDocument();
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: FAIL.
- [ ] **Step 3: Zaimplementuj panel w obu wariantach** i wejście z profilu.
- [ ] **Step 4: Uruchom testy.** Oczekiwane: PASS.
- [ ] **Step 5: Obejrzyj** układ 1440×900 obok zrzutu strony mobywatel.ai: telefon po lewej, panel po prawej, bez przewijania strony przy tej wysokości.
- [ ] **Step 6: Commit** („Dodaj panel demonstracji i wybór osoby").

---

### Task 17: Dostępność, wysoki kontrast, większy tekst

**Files:**
- Modify: `src/styles/tokens.css`, `src/styles/components.css`, `src/styles/screens.css`, komponenty według znalezisk
- Create: `src/a11y.test.tsx`

**Interfaces:**
- Consumes: wszystko powyżej.
- Produces: blok tokenów `.app[data-contrast="on"]`; klasa `.sr-only`; fokus na `h1` po zmianie ekranu (hak `useFocusOnMount` w `src/ui/useFocusOnMount.ts`).

Tokeny wysokiego kontrastu:

```css
.app[data-contrast="on"]{
  --n-bg:#FFFFFF; --n-sf:#FFFFFF; --n-ink:#000000; --n-mut:#2B2B2B; --n-line:#000000;
  --n-pri:#0A1AB8; --n-tint:#FFFFFF; --n-ok:#005A2B; --n-alert:#A30018;
  --n-warnbg:#FFE600; --n-warnline:#000000; --n-warnfg:#000000; --n-infobg:#FFFFFF; --n-infoline:#000000;
  --h-bg:#0A1AB8; --h-sub:#FFFFFF; --h-note:#FFE600; --h-step:#FFFFFF; --h-rest:rgba(255,255,255,.45); --h-gl:transparent; --h-sh:none;
}
```

W tym trybie: białe karty i pastylki dostają obramowanie 2 px `--n-line`, szkło staje się nieprzezroczyste z obramowaniem 2 px, gilosz znika, karty dokumentów mają jednolite tło `#0A1AB8` (pojazd `#7A3A00`, legitymacja `#00574B`, prawo jazdy `#5B1FA8`, KDR `#3A1E9E`).

- [ ] **Step 1: Napisz testy, które nie przechodzą**

```tsx
const cases: [PersonaId, RegExp][] = [['marta', /Marto/], ['jan', /Janie/], ['ewa', /Ewo/], ['kacper', /Kacprze/]];
test.each(cases)('%s: każdy główny widok ma dokładnie jeden nagłówek h1', async (persona) => {
  const { user } = renderWithApp(<Shell />, { persona, now });
  for (const tab of ['Dziś', 'Dokumenty', 'Usługi', 'Kod QR']) {
    await user.click(screen.getByRole('button', { name: tab }));
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  }
});
test('każdy przycisk ma nazwę', () => {
  renderWithApp(<Shell />, { persona: 'marta', now });
  for (const b of screen.getAllByRole('button')) expect(b).toHaveAccessibleName();
});
test('po przejściu do sprawy fokus jest na jej tytule', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByText('Urząd prosi o 3 faktury do ulgi w PIT-37'));
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
});
test('całą sprawę Kacpra da się przejść klawiaturą', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  screen.getByRole('button', { name: 'Zacznij' }).focus(); await user.keyboard('{Enter}');
  screen.getByRole('button', { name: 'Tak, mój' }).focus(); await user.keyboard('{Enter}');
  screen.getByRole('radio', { name: 'BLIK' }).focus(); await user.keyboard(' ');
  screen.getByRole('button', { name: 'Wybierz' }).focus(); await user.keyboard('{Enter}');
  const pay = screen.getByRole('button', { name: /Zapłać 200,00 zł/ });
  fireEvent.keyDown(pay, { key: 'Enter' }); act(() => vi.advanceTimersByTime(1200 + 900));
  expect(await screen.findByText('Zapłacone')).toBeInTheDocument();
  vi.useRealTimers();
});
```

- [ ] **Step 2: Uruchom testy.** Oczekiwane: część FAIL. Napraw komponenty, aż przejdą.
- [ ] **Step 3: Dodaj tokeny kontrastu i reguły trybu.**
- [ ] **Step 4: Przegląd ręczny w przeglądarce.** Dla każdej osoby przejdź Dziś, sprawę, wszystkie pytania, sprawdzenie, wynik, dokument, Usługi, asystenta w czterech ustawieniach: domyślne; większy tekst; wysoki kontrast; większy tekst przy 320 px. Oczekiwane: żaden tekst nie jest ucięty, żaden przycisk nie wychodzi poza ekran, przyciski dolne są osiągalne przewijaniem, kontrast tekstu do tła co najmniej 4,5:1 w trybie domyślnym (sprawdź `--n-mut` na `--n-bg` i `--h-sub` na gradiencie; popraw token, jeśli nie spełnia) i 7:1 w trybie kontrastu.
- [ ] **Step 5: Sprawdź `prefers-reduced-motion`** (emulacja w narzędziach przeglądarki): arkusze i przejścia pojawiają się bez animacji.
- [ ] **Step 6: Commit** („Dodaj tryb wysokiego kontrastu, większy tekst i poprawki dostępności").

---

### Task 18: Przejście całości, README, publikacja

**Files:**
- Create: `src/e2e.test.tsx`, `README.md`
- Modify: `/README.md` (link do prototypu), `package.json` (`repository`, `version`)

**Interfaces:**
- Consumes: całość.

- [ ] **Step 1: Napisz testy przejścia całości**

```tsx
describe.each([
  ['marta', 'marta-us', 'Wysłane'], ['jan', 'jan-vat', 'Wysłane'],
  ['ewa', 'ewa-dowod', 'Wniosek wysłany'], ['kacper', 'kacper-mandat', 'Zapłacone'],
] as const)('%s', (persona, caseId, sentTitle) => {
  test('od Dziś do statusu po wysłaniu samym interfejsem', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user, storage } = renderWithApp(<Shell />, { persona, now });
    await user.click(screen.getByRole('button', { name: 'Zacznij' }));
    await answerAllStepsHappyPath(user, caseId);          // pomocnik: klika główną odpowiedź każdego kroku
    await holdConfirm();                                  // pomocnik: przytrzymanie + opóźnienie wysyłki
    expect(await screen.findByText(sentTitle)).toBeInTheDocument();
    expect(loadState(storage)!.byPersona[persona].cases[caseId]!.status).toBe('sent');
    vi.useRealTimers();
  });
  test('odświeżenie w połowie wraca na to samo pytanie', async () => {
    const first = renderWithApp(<Shell />, { persona, now });
    await first.user.click(screen.getByRole('button', { name: 'Zacznij' }));
    await answerSteps(first.user, caseId, 1);
    const question = screen.getByRole('heading', { level: 1 }).textContent;
    first.unmount();
    const { user } = renderWithApp(<Shell />, { persona, now, storage: first.storage });
    await user.click(screen.getByRole('button', { name: 'Dokończ sprawę' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(question!);
  });
});
test('Ewa po wysłaniu nadal widzi swoją kolej na Dziś', async () => {
  renderWithApp(<Shell />, { persona: 'ewa', now, storage: storageWithSentCase('ewa', 'ewa-dowod') });
  expect(screen.getByText('Jedna sprawa czeka na Ciebie.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zobacz szczegóły' })).toBeInTheDocument();
});
test('aplikacja działa bez pamięci przeglądarki', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now, storage: null });
  await user.click(screen.getByRole('button', { name: 'Zacznij' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Czy to pismo dotyczy Ciebie i tej ulgi?' })).toBeInTheDocument();
});
test('uruchomienie 30 grudnia nie psuje terminów', () => {
  renderWithApp(<Shell />, { persona: 'marta', now: new Date(2026, 11, 30, 10, 0) });
  expect(screen.getByText('Termin: wt. 05.01, zostało 6 dni')).toBeInTheDocument();
});
```

Pomocniki `answerAllStepsHappyPath`, `answerSteps`, `holdConfirm` dodaj do `src/test/render.tsx`. „Główna odpowiedź" kroku to: `yes` dla potwierdzenia i załączników z decyzją, „Dalej" dla załączników bez decyzji, pierwsza opcja i `cta` dla wyboru, `keep` dla tekstu, „Dodaj zdjęcie" i „Dalej" dla pliku.

- [ ] **Step 2: Uruchom testy.** Oczekiwane: PASS (jeśli coś nie przechodzi, popraw kod, nie test).
- [ ] **Step 3: Napisz `README.md` aplikacji:** czym jest prototyp, link do działającej strony, jak uruchomić lokalnie (trzy polecenia), jak przełączać osoby (`?osoba=jan`), co jest symulacją, struktura katalogów w pięciu wierszach, sekcja „Model na żywo" z informacją, że to następny etap i gdzie będzie konfiguracja.
- [ ] **Step 4: Pełna kontrola.** `npm run test -- --run` (wszystko PASS), `npm run build` (bez błędów i ostrzeżeń TypeScript), `npm run preview` i ręczne przejście sprawy każdej osoby na zbudowanej wersji, w tym z brakiem połączenia i po odświeżeniu strony.
- [ ] **Step 5: Lista kontrolna przed publikacją.** W zbudowanym `dist/` nie ma: zdjęć osób z pierwowzoru (są tylko cztery wygenerowane portrety z `src/assets/osoby/`), godła, plików z prototypu odniesienia, kluczy, prawdziwych danych. Na każdym ekranie symulowanej czynności jest słowo „Symulacja". Strona „O prototypie" jest osiągalna z profilu i z panelu.
- [ ] **Step 6: Commit** („Dodaj testy przejścia całości i README"). Zapytaj użytkownika o zgodę na wypchnięcie gałęzi i włączenie GitHub Pages (Settings → Pages → Source: GitHub Actions). Po publikacji otwórz adres strony na telefonie i potwierdź, że działa bez logowania w oknie prywatnym.

---

### Task 19 (osobny etap, dopiero po akceptacji wersji podstawowej): model na żywo

Nie zaczynaj bez wyraźnej zgody użytkownika. Wcześniej trzeba ustalić dostawcę PLLuM (adres API, nazwę modelu, czy pozwala na wywołania z przeglądarki).

**Files:**
- Create: `src/assistant/openaiCompatible.ts`, `src/assistant/prompt.ts`, `src/assistant/config.ts`
- Modify: `src/shell/DemoPanel.tsx`, `src/screens/AssistantScreen.tsx`, `README.md`
- Test: `src/assistant/openaiCompatible.test.ts`, `src/assistant/prompt.test.ts`

**Interfaces:**
- Consumes: `AssistantProvider`, `AssistantInput`, `AssistantReply`.
- Produces:

```ts
// config.ts
export const MODEL_KEY = 'sprawy-na-dzis:model:v1';
export interface ModelConfig { baseUrl: string; model: string; apiKey: string }
export function loadModelConfig(storage: Storage | null): ModelConfig | null;
export function saveModelConfig(storage: Storage | null, c: ModelConfig | null): void;
// prompt.ts
export function buildSystemPrompt(input: AssistantInput): string;
export function parseModelReply(raw: string, input: AssistantInput): AssistantReply;
// openaiCompatible.ts
export function createOpenAICompatibleProvider(c: ModelConfig, fetchImpl?: typeof fetch): AssistantProvider;
```

Decyzje:

- Wywołanie: `POST {baseUrl}/chat/completions` z `Authorization: Bearer {apiKey}`, `model`, `messages`, `temperature: 0.2`, `max_tokens: 600`, bez strumieniowania. Limit czasu 30 s przez `AbortSignal`.
- Prompt systemowy: rola (asystent w prototypie, dane fikcyjne), zakaz wykonywania czynności i obiecywania skutków, nakaz odpowiedzi „nie wiem" przy braku danych, kontekst osoby (dokumenty bez pól wrażliwych, pozycje z Dziś, stan sprawy głównej) oraz lista dozwolonych akcji w formacie `[[akcja:openCase:marta-us]]`. `parseModelReply` wycina znaczniki akcji z tekstu i zamienia na `AssistantAction`; nieznane identyfikatory odrzuca.
- Pola wrażliwe (PESEL, numery dokumentów) nigdy nie trafiają do promptu. Test to przypina.
- Błąd sieci, limit czasu, odpowiedź inna niż 2xx albo pusta treść → wyjątek z krótkim opisem po polsku. Ekran pokazuje wiadomość z `error: true`, tekstem „Model nie odpowiedział: {opis}" i przyciskiem „Spróbuj ponownie". **Nie ma przełączania na przygotowane odpowiedzi.**
- Konfiguracja w panelu demonstracji, sekcja „Model na żywo": pola „Adres API", „Nazwa modelu", „Klucz API" (`type="password"`), przyciski „Zapisz i użyj modelu", „Wróć do przygotowanych odpowiedzi", „Sprawdź połączenie". Zdanie: „Klucz zostaje tylko w tej przeglądarce." Tryb pracy w nagłówku asystenta pokazuje nazwę modelu.
- README: jak podać klucz, przykłady adresów (OpenAI, lokalny serwer zgodny z OpenAI), ostrzeżenie o CORS i o tym, że pytania trafiają do dostawcy modelu.

Testy (z podstawionym `fetchImpl`): poprawne zapytanie i nagłówki; prompt nie zawiera żadnej wartości pola `sensitive`; znaczniki akcji są zamieniane, a nieznane odrzucane; kody 401, 429, 500, limit czasu i pusta odpowiedź dają błąd; `saveModelConfig(null)` usuwa zapis.

---

## Kolejność i zależności

Zadania 1–5 są fundamentem i muszą iść po kolei. 6 i 7 po 5. Ekrany 8–15 zależą od 7; wśród nich 8 → 9 → 10 → 11 idą po kolei (jedna ścieżka sprawy), a 12, 13, 14, 15 można robić w dowolnej kolejności po 9. Zadanie 16 po 11. Zadanie 17 po wszystkich ekranach. Zadanie 18 na końcu. Zadanie 19 jest osobnym etapem.

Jeśli czasu zabraknie, tnij w tej kolejności: Kod QR do statycznego ekranu, czytanie na głos, przycisk wstecz przeglądarki, grupa „Wymaga uwagi" w Dokumentach. Nie tnij: czterech osób, trzech gałęzi poza sukcesem, zapisu stanu, trybu kontrastu.

## Odstępstwa od planu

Dopisywane w trakcie budowy (co, dlaczego).

- **Zadanie 1.** Dodana zależność deweloperska `@testing-library/dom`. Wymaga jej `@testing-library/react` 16 jako zależności równorzędnej.
- **Zadanie 3.** Dodany plik `src/domain/personas/shared.ts` z budowaniem mDowodu i mPrawa jazdy oraz wspólnymi skrótami. Cztery osoby mają dzięki temu ten sam układ pól.
- **Zadanie 3.** Akapity pism i jednozdaniowe opisy usług napisane neutralnie tam, gdzie `tresci-person.md` podaje tylko temat. Do sprawdzenia przez zespół razem ze zdaniami `[W]`.
- **Zadanie 4.** Ekran wyjścia u Marty mówi „Nic nie zostało wysłane." zamiast „Niczego nie wysłałam.", tak jak u Jana: asystent mówi o sobie w formie neutralnej.
- **Zadanie 4.** W teście poprawki ze sprawdzenia wyrażenie regularne dopuszcza spację niełamiącą przed „zł" (`41.300.zł`), zgodnie z uwagą z Zadania 2. W `cases.test.ts` akcje mają typ `CaseAction[]` zamiast `as const`, bo `as const` daje tablicę tylko do odczytu i `tsc` jej nie przyjmuje.
- **Zadanie 4.** Dodany plik `src/domain/cases/helpers.ts` (odmiana „faktura", suma załączników, tytuł wybranej opcji). Daty w treści pism urzędowych w formacie liczbowym (`{D-5:num}`).
- **Zadanie 5.** Node 26 w środowisku testowym nie udostępnia `window.localStorage`, więc test `safeLocalStorage` podstawia działającą atrapę zamiast polegać na środowisku. `src/test/render.tsx` wystawia też `memoryStorage()` i `TEST_NOW`. Dodany test dostawcy (`AppProvider.test.tsx`): uszkodzony zapis, brak pamięci, odtworzenie szkicu po ponownym uruchomieniu, `?osoba=`.
- **Zadanie 5.** Kolejność wyboru osoby przy starcie: parametr `initialPersona` (testy) → `?osoba=` → zapis → Marta. Typy asystenta (`src/assistant/types.ts`) powstały już tu, bo `ChatMessage` ich potrzebuje.
- **Zadanie 6.** Tokeny `--fs-*` mają te same nazwy, ale wartości ×1,25 względem makiety (np. `--fs-13` = 16,5 px, `--fs-28` = 33 px). Makieta rysowała ekran o szerokości 296 px, prototyp ma 390 px, więc tekst przepisany 1:1 miałby ok. 13 px w treści. Kolory, gradienty i promienie bez zmian. Dodane tokeny odcieni ikon (`--tint-*`), szkła i przyciemnienia arkusza, żeby kolory nie siedziały w komponentach.
- **Zadanie 6.** Skala ramki na komputerze ustawiana progami `@media (max-height)` (1 / .92 / .85 / .78 / .72 / .65), bo dzielenie długości przez długość w `calc()` nie działa we wszystkich przeglądarkach. `Shell` przyjmuje opcjonalne `children` (używane w testach).
- **Zadanie 7.** `DocCard` ma opcjonalny `statusText` (status po podstawieniu dat), `StatusRow` opcjonalny `titleRef` (fokus na status po wysyłce), `Row.subtitle` przyjmuje `ReactNode`. Wspólne teksty stanów etapów w `src/ui/stageText.ts`. Zestaw ikon wstawia `IconSprite` w `Shell`.
- **Zadanie 8.** Dodane `src/screens/TopBar.tsx` (znak, Skrzynka, profil), `src/screens/useNav.ts` (skróty nawigacji), `src/shell/routes.tsx` (wybór widoku i arkusza; brakujące ekrany mają tymczasową zaślepkę do czasu swoich zadań) i `plural()` w `lib/text.ts`. Pasek etapów na kaflu jest elastyczny (`flex`), bo przy pięciu etapach równe kolumny łamały słowa w środku; etap „w toku" nigdy się nie skraca. Zakładka „Dokumenty" ma szerszą kolumnę paska. Kafel pokazuje też „Nie wiemy, czy dotarło." (`unknown`) i „Nie wysłano. Możesz wysłać ponownie." (`notSent`) pod terminem. Arkusz „Skąd to wiem?" dla pozycji z dokumentem ma przycisk „Pokaż dokument".
- **Zadanie 9.** Po wysłaniu ekran sprawy ma na dole „Wróć do Dziś" i „Pokaż, co wysłałam/wysłałem" (jak w makiecie, ekran 5). Drugi przycisk rozwija pod osią listę wysłanych danych (te same wiersze co na sprawdzeniu, bez „Zmień"), bez nowego typu arkusza. Dla `delivered` podtytuł statusu dopisuje „Urząd potwierdził odbiór.".
- **Zadanie 10.** Rama kroku przekazuje nagłówek, linki i „Zapisz i wyjdź" przez kontekst (`steps/StepFrame.tsx`), wspólne propsy kroków w `steps/types.ts`, czytanie na głos w `screens/useSpeech.ts`. Podgląd faktury z linku „Pokaż tę fakturę" to lokalny arkusz kroku (bez nowego typu w `SheetState`). Wyjście z przebiegu („Zapisz i wyjdź", wstecz z pierwszego pytania, „nie wiem") wraca do ekranu sprawy także wtedy, gdy przebieg otwarto prosto z „Dziś" (zdejmuje przebieg i wkłada sprawę). Każdy krok przewija się do góry (sprawdzone w przeglądarce; jsdom nie przewija, więc bez testu). Opcje wyboru to przyciski z `role="radio"`, nie natywne pola, bo strzałki na natywnej grupie od razu wybrałyby „Nie wiem" i zamknęły przebieg.
- **Zadanie 11.** `Screen` dla sprawy ma opcjonalne `focusStatus`: po wysyłce przebieg zdejmuje siebie (i sprawę pod spodem) i wkłada sprawę z fokusem na statusie. `Shell` nie przestawia fokusu na `h1`, jeśli ekran sam ustawił go wewnątrz treści. Komunikat „Nadal brak połączenia…" wynika z ostatniego wpisu historii (`checkedOffline`), więc przetrwa odświeżenie. W trakcie sprawdzania statusu widać „Sprawdzam…". Test anulowania wysyłki przy odmontowaniu używa zdarzenia `popstate` (przycisk wstecz przeglądarki), bo w stanie „Wysyłam…" nie ma przycisków. Przyciski „Zmień" mają `aria-describedby` z etykietą wiersza.
- **Zadanie 12.** `openService` powstał już tu jako hak `useOpenService()` w `state/effects.ts` (potrzebny skrótom dokumentów), z testem skrótu „Nowy dowód" u Ewy. `Screen` dokumentu ma opcjonalne `reveal` („Pokaż dane" na karcie otwiera dokument z odsłoniętymi danymi). Wspólne części kart w `screens/docParts.tsx`. Na ekranie dokumentu tytułem widocznym jest pasek nawigacji, a `h1` jest ukryty wizualnie (dla czytników i fokusu).
- **Zadanie 13.** Przykładowy kod QR rysowany jako SVG zamiast `<canvas>` (jsdom nie obsługuje `canvas`, a SVG jest ostry w każdej skali); ziarno ustalane raz przy otwarciu z `now` i zmieniane przy „Odśwież kod". Ekran asystenta dostaje wpisany tekst przez opcjonalne `ask` w `Screen` asystenta. „Dla Ciebie" zawiera usługi powiązane ze sprawą osoby (terminy z „Dziś" nie mają w danych powiązania z usługami).
- **Zadanie 14.** `Screen` ma wariant `{ name: 'demo' }` (panel demonstracji jako ekran na telefonie, wypełniany w Zadaniu 16). Przełącznik jako komponent `ui/Switch.tsx`. Wiek odmieniany („43 lata", „57 lat"). `package.json` ma `description` i `repository`, a `tsconfig.json` `resolveJsonModule` (strona „O prototypie" czyta adres repozytorium, nazwę i wersję). Link do repozytorium zadziała dla jury tylko, jeśli repozytorium będzie publiczne.
- **Zadanie 15.** Słowa kluczowe z tabeli treści nie łapały odmiany: „urzad" nie pasuje do „urzędu" (po zamianie: „urzedu"), więc podpowiedź Ewy „Czy muszę iść do urzędu?" dostawała odpowiedź zastępczą. Reguła `case-what` ma dodatkowo „urzed" i „czy musze" (odpowiedź to skrót sprawy, w którym jest zdanie o wizycie w urzędzie). Test pilnuje, żeby żadna podpowiedź żadnej osoby nie trafiała w odpowiedź zastępczą. Po wysłaniu sprawy reguły `case-*` zamiast terminu podają „{tytuł po wysyłce}. {co dalej}" (np. „Zapłacone. Teraz nie musisz nic robić…"), bo termin przestaje mieć znaczenie. Gdy osoba nie ma danej (badanie techniczne u Jana i Kacpra), odpowiedź mówi „Nie widzę daty badania technicznego w Twoich dokumentach." na wzór zdania o legitymacji. Odpowiedź przygotowuje efekt ostatniej wiadomości osoby, więc wyjście z ekranu albo wyczyszczenie rozmowy anuluje ją, a pytanie bez odpowiedzi dostaje ją po powrocie. Akcja „Otwórz sprawę"/„Pokaż dokument" z asystenta otwartego ze sprawy lub dokumentu tylko zamyka asystenta (bez drugiej kopii tego samego ekranu). `NavBar` ma opcjonalne `onClose` (przycisk „Zamknij"). Przycisk usunięcia pastylki kontekstu ma etykietę „Pytaj ogólnie".
- **Poprawka kroju (prośba właściciela, po Zadaniu 15).** Nagłówki z makiety miały grubość 800 i ujemne odstępy liter (do −0,025em). W systemowym kroju Apple (SF Pro Display w dużych rozmiarach) litery się zlewały („wieczór,Marto"). Nagłówki (`.n-lt`, `.n-h2`, `.n-ht`, `.n-status b`, `.n-cid b`, `.sheet-head h2`) mają teraz grubość 700 i odstęp 0, jak duże tytuły iOS, a aplikacja wygładzanie kroju jak na iPhonie (`-webkit-font-smoothing: antialiased`). Krój pozostaje systemowy: SF Pro na Apple, Roboto na Androidzie, Segoe UI na Windows. Tak samo robi mObywatel. Plików SF Pro nie można dołączać do strony (licencja Apple).
- **Zadanie 16.** Profil miał już wiersz „Panel demonstracji" z Zadania 14, więc `ProfileSheet.tsx` się nie zmienia. Panel obok ramki stoi poza `.app`, więc tokeny są zdefiniowane dla `.app, .side-panel`. Kontrast i większy tekst dotyczą tylko telefonu, nie panelu. Panel obok ramki ma tekst w skali 0,88 × skala ramki (`--s`), żeby przy 1440×900 zmieścił się bez przewijania. Przełącznik „Symuluj brak połączenia" ma podpowiedź „Wysyłka urwie się w trakcie". `ui/Switch` bierze nazwę z etykiety, a podpowiedź podaje jako opis (`aria-describedby`). Pod „Urząd potwierdził odbiór" jest krótka uwaga zależna od stanu („Działa po wysłaniu sprawy." / „Urząd już potwierdził odbiór."). Adres `?osoba=` idzie za wyborem osoby (`history.replaceState` w `AppProvider`), bo inaczej odświeżenie po zmianie osoby wracało do osoby z adresu. Wybranie tej samej osoby nic nie robi (nie zamyka otwartego ekranu).
- **Zadanie 17.** Testy dostępności przeszły od pierwszego uruchomienia: nagłówki, nazwy przycisków i fokus powstały w zadaniach 7–16. Sprawdziłem, że test nazw przycisków wyłapuje zepsuty przycisk (chwilowo usunięta etykieta „Asystent" → FAIL). Haka `useFocusOnMount` nie dodałem, bo fokus na `h1` po zmianie ekranu ustawia już `Shell` (Zadanie 7 i 11). W trybie domyślnym biały tekst nie spełniał 4,5:1 na jasnych końcach gradientów (kafel 2,4–2,6; karty dokumentów 1,6–3,4, najgorzej Pojazd), a placeholder wyszukiwarki miał 4,0. Jasne końce gradientów zastąpiłem głębszymi odcieniami tej samej barwy, tak że biały tekst ma co najmniej 4,7:1 w każdym punkcie (próbki co 5%). `--h-sub` ma krycie ,9 zamiast ,82. Etykiety i przyciski na kartach mają ciemne półprzezroczyste tło zamiast jasnego (co najmniej 6:1). Placeholder ma `#5F6379` (4,8:1). `--n-mut` na `--n-bg` ma 4,53:1, więc bez zmian. W trybie kontrastu wszystkie pary mają co najmniej 7:1. Obramowanie 2 px dostają grupy, pismo, dymki, pole czatu i karty osób (jako `border`, bo cień wewnętrzny zakrywało tło żółtego wiersza), a także pastylki, kółka skrótów i awatary (jako cień). Żółta etykieta „OC do…" zachowuje tło, a wyłączone przyciski są białe z szarą obwódką. Fokus na kafelku, kartach i dymku osoby ma białą obwódkę, bo niebieska ginęła na niebieskim tle. Przy większym tekście pasek zakładek ma stały rozmiar 12 px, jak w iOS. Na kaflu widać nazwę tylko bieżącego etapu (pozostałe są dla czytników, `StageBar` opakowuje nazwę w `span.n-step-label`). Tytuł paska nawigacji i nazwy kart dokumentów mogą zawinąć się do drugiego wiersza, a karty z tyłu stosu rosną. `prefers-reduced-motion` obsługuje globalna reguła w `base.css`. W tej przeglądarce nie da się go emulować, więc sprawdziłem tylko regułę, nie zachowanie.
- **Zadanie 18.** Pomocnik `holdConfirm()` jest asynchroniczny. Przycisk przytrzymania znajduje po klasie `.hold-btn`, bo nazwa przycisku zależy od sprawy. Wersja w `package.json`: 1.0.0. Główne `README.md` dostało link do prototypu i do README aplikacji. Lista kontrolna `dist/`: trzy pliki (HTML, JS, CSS), żadnych obrazów, godła, kluczy ani adresów e-mail. „Symulacja" jest na sprawdzeniu we wszystkich sprawach, przy wyborze płatności i przy dodawaniu zdjęcia. Ręczne przejście na `npm run preview`: cztery sprawy do końca, brak połączenia z „Nie wiemy, czy dotarło" i „Sprawdź status", odświeżenie w trakcie (Jan, pytanie 2 z 5). Workflow publikuje tylko z gałęzi `main`, więc strona zadziała dopiero po scaleniu gałęzi `prototyp` do `main`, wypchnięciu i włączeniu Pages (Settings → Pages → Source: GitHub Actions).
- **Poprawki po przeglądzie całości (po Zadaniu 18).** Niezależny przegląd całej gałęzi znalazł sześć ważnych usterek i jedenaście drobnych. Poprawione:
  - „Zapisz i wyjdź" zachowuje to, co jest na ekranie bieżącego pytania, a nie tylko zatwierdzone odpowiedzi: wpisany tekst, zaznaczoną opcję, zmienione załączniki i wybrane zdjęcie. Akcja `saveAndExit` ma opcjonalne `pending`. Krok podaje odpowiedź w toku przez `usePendingAnswer` w `StepFrame`. Opcja „nie wiem" nie jest zapisywana jako odpowiedź. Odpowiedź w toku nie przesuwa przebiegu dalej.
  - Stan po potwierdzeniu odbioru jest osobny dla każdej sprawy. `CaseDef` ma `deliveredLabel` i `deliveredNote`. Przykłady: Kacper „Płatność zaksięgowana. Sprawa jest zamknięta.", Ewa „Dowód gotowy do odbioru" z informacją o odbiorze. Z tych pól korzystają status, historia działań, asystent i przycisk w panelu. Przycisk w panelu ma więc nazwę zależną od sprawy, a uwaga pod nim brzmi „Ten etap jest już pokazany.".
  - Zapis w przeglądarce jest sprawdzany sprawa po sprawie. Sprawdzane są status, numer kroku, kształt i rodzaj odpowiedzi względem obecnych pytań, kompletność odpowiedzi przed bieżącym krokiem i numer po wysłaniu. Sprawa, która nie pasuje, wraca do początku, a pozostałe zostają. Aplikację obejmuje `ErrorBoundary` z komunikatem „Coś poszło nie tak" i przyciskiem „Zacznij od nowa", który czyści zapis.
  - Obrysy pól wyboru, opcji i wyłączonego przełącznika używają tokenu `--n-ctl` (`#80849B`, 3,7:1 na białym, 3,3:1 na tle). W trybie kontrastu są czarne, 2 px. Jsdom nie wczytuje CSS, więc sprawdziłem to w przeglądarce, odczytując style obliczone w obu trybach.
  - Panel demonstracji ma tekst w pełnym rozmiarze (`--ts: 1`) zamiast 0,88 × skala ramki i przewija się, gdy brakuje miejsca. Przy 1366×660 skalowanie dawało 6,9 px. Drobny tekst wybranej osoby ma `#565A72` (5,7:1).
  - Ekran sprawy po wysłaniu ma pod statusem dopisek „Symulacja. Nic nie zostało wysłane do urzędu." albo, przy płatności, „Symulacja. Żadne pieniądze nie zostały pobrane.". „Wysyłam…" ma dopisek „Symulacja. Nic nie wychodzi poza tę przeglądarkę.".
  - Przycisk przytrzymania potwierdza od razu po kliknięciu bez wcześniejszego wciśnięcia wskaźnika lub klawisza. Tak klika czytnik ekranu (VoiceOver, NVDA), a przytrzymać się nim nie da. Krótkie kliknięcie myszą lub palcem nadal nic nie robi. Przegląd ocenił to jako drobne, ale bez tej poprawki osoba z czytnikiem nie może niczego wysłać, więc poprawka weszła do tej rundy.
  
  Drobne usterki odłożone na później (decyzja zespołu): przyciski wstecz i dalej przeglądarki, dwie otwarte karty nadpisujące się nawzajem, sprawdzanie pamięci przy każdym renderze, test bez pamięci, który niczego nie sprawdza, regiony `aria-live` montowane razem z treścią, pozostałości po zmianie osoby (komunikat, mowa, fokus), cele dotyku poniżej 44 px, zapisany szkic z datą bezwzględną, niewidoczny tryb braku połączenia na telefonie, drobiazgi (`resetAll`, komentarze eslint, `cancel-in-progress`) oraz kontrast białej etykiety na wypełnieniu przy przytrzymaniu (3,9:1). Do zespołu: numer faktury „FV 114/08" w `tresci-person.md` jest stały, a miesiąc VAT względny (`{M-3}`), więc poza listopadem się nie zgadzają.
- **Drobne usterki z przeglądu i animacje (prośba właściciela, po poprawkach).**
  - Otwarcie arkusza (np. „Kończy się OC Toyoty Corolli") przewijało całą aplikację o 465 px w górę i z powrotem. Fokus trafiał na tytuł arkusza, gdy ten był jeszcze poza ekranem. Teraz fokus w arkuszu nie przewija (`preventScroll`), a `.app` i ekran telefonu mają `overflow: clip`.
  - Historia przeglądarki idzie za głębokością nawigacji (ekrany i arkusz): jeden wpis na poziom. Wstecz w aplikacji zdejmuje własne wpisy, a „Dalej" w przeglądarce niczego nie zamyka. Po odświeżeniu strony w głębi aplikacji pierwsze naciśnięcie Wstecz bywa puste (uproszczenie opisane w kodzie).
  - Zapis do przeglądarki tylko przy zmianie danych osób, ustawień albo osoby, nie przy samej nawigacji. Karta przejmuje zmiany zapisane w drugiej karcie (zdarzenie `storage`), zostając przy swojej osobie i ekranie. Pamięć przeglądarki sprawdzana raz.
  - Test „aplikacja działa bez pamięci przeglądarki" naprawdę działa bez pamięci.
  - „Wysyłam…" ogłasza jedyny globalny obszar `role="status"` (tylko dla czytnika). Pusty obszar zostaje w drzewie dostępności.
  - Zmiana osoby czyści komunikat poprzedniej osoby i przerywa czytanie na głos. Wybór osoby w panelu obok telefonu nie przenosi fokusu do telefonu.
  - Niezmieniony szkic odpowiedzi jest zapisywany jako szablon i liczy daty od dnia wznowienia.
  - Włączony brak połączenia widać w telefonie na każdym ekranie („Symulacja: brak połączenia", nowy plik `indicators.css`).
  - Cele dotyku „Pytaj ogólnie", „Pokaż pismo" i „O prototypie" mają co najmniej 44 px. Wypełnienie przytrzymania przyciemnia przycisk (biały napis ok. 10:1).
  - Usunięta nieużywana akcja `resetAll`, komentarze o nieistniejącym linterze zastąpione wyjaśnieniem, `cancel-in-progress: false` w workflow publikacji.
  - Animacje według reguł ui-motion-polish, tylko `transform` i `opacity`, wyłączone przy ograniczonym ruchu: nowy ekran wjeżdża z prawej (250 ms), powrót z lewej (200 ms), zakładka się przenika (150 ms) i jej bloki wchodzą falą co 30 ms (najwyżej 8 kroków). Arkusz wjeżdża w 250 ms i zjeżdża w 200 ms. Przyciski, wiersze i karty zmniejszają się do 97% przy naciśnięciu. Nowe pytanie wchodzi lekko z dołu, pasek postępu przesuwa wypełnienie. Pola wyboru, opcje i przełącznik (gałka wydłuża się w drodze) mają krótkie przejścia. Znak „Wysłane" pulsuje raz. Wiadomości czatu wchodzą od dołu. `Shell` ustawia na `.app` atrybut `data-nav` (`push`, `pop`, `tab`, `none`), od którego zależy przejście.
- Wybór języka (poza planem, na prośbę zespołu): wiersz „Język” w profilu (z flagą) otwiera arkusz z językami polskim, ukraińskim i angielskim; flaga z paska u góry usunięta, a duży tytuł ekranu wszedł do paska obok Skrzynki i profilu; wybór zapisuje się w ustawieniach i ustawia `lang` dokumentu.
  - Tłumaczenia w `src/i18n/`: kluczem jest polski tekst, brak tłumaczenia zostawia polski; daty i odmiana po liczebniku przez `Intl`.
  - Przetłumaczony interfejs, ekran Dziś, kafel sprawy, asystent (odpowiedzi i podpowiedzi) oraz przyciski odpowiedzi w sprawach. Treść pism, pytania w sprawach, dane z rejestrów, nazwy i adresy urzędów zostają po polsku z `lang="pl"` i dopiskiem, że to oryginał z urzędu.
  - Panel demonstracji zostaje po polsku (narzędzie prowadzącego pokaz).
- Motyw jasny/ciemny (poza planem, na prośbę zespołu): w profilu przełącznik „Auto / Jasny / Ciemny”, domyślnie automatyczny (idzie za ustawieniem systemu). Ciemna paleta jako tokeny w `tokens.css`; stałe kolory w stylach zamienione na tokeny, jasny wygląd bez zmian. Wysoki kontrast zawsze jasny, panel demonstracji zostaje jasny.
- Zdjęcia osób (poza planem, na prośbę zespołu): Marta, Jan, Ewa i Kacper mają portrety w stylu zdjęcia do dowodu, wygenerowane generatorem obrazów Codexa jako fikcyjne osoby (`src/assets/osoby/*.jpg`, 320×400, ok. 30 KB każde). Zdjęć `foto-*.jpg` z pierwowzoru nie użyto, bo jego README wyłącza je z licencji MIT. Portret jest na kartach dokumentów osoby, w profilu, w kółku profilu u góry, w panelu demonstracji i przy dodanym zdjęciu w sprawie; karta pojazdu ma dalej literę. Później doszło osiem portretów bliskich z „Moi bliscy” na KDR (Tomasz, Zofia, Antoni i Helena u Marty; Anna, Igor, Maja i Jakub u Jana), tym samym generatorem, z Martą i Janem jako wzorem stylu, w wieku zgodnym z PESEL-em (Helena to niemowlę). Są w wierszach listy i na karcie bliskiego.
  - Arkusz „Zniżki dla rodziny” ma dwie sekcje. „Ulgi z ustawy”: kolej (rodzice: bilet jednorazowy 37% taniej, miesięczny 49%), paszport (opłata 75% taniej dla dzieci, 50% dla rodziców) i bezpłatny wstęp do parków narodowych, według gov.pl („Tańsze wakacje z Kartą Dużej Rodziny”, ostatnia zmiana 2018) i broszury Poznańskiego Urzędu Wojewódzkiego. `[W]` Liczby trzeba potwierdzić w obecnym tekście ustaw przed zgłoszeniem. „Zniżki partnerów”: trzy wymyślone przykłady z miastem osoby, bez prawdziwych firm. Na dole jest link do Emp@tii i przycisk „Pokaż Kod QR”, który otwiera kod tej samej karty (także karty bliskiego), bo tak korzysta się ze zniżki. Nowe ikony: `train`, `tree`, `ticket`.
  - Link „Zapytaj o ten dokument" pod dokumentem zastąpiło kółko „Zapytaj" na końcu rzędu skrótów (na każdym dokumencie i na kartach KDR). Asystent otwarty z dokumentu podpowiada pytania o ten rodzaj dokumentu (`DOC_SUGGESTIONS` w `src/assistant/rules.ts`), a test pilnuje, żeby każde miało przygotowaną odpowiedź u każdej osoby z tym dokumentem. Nowe reguły KDR: ważność karty i kart bliskich, przedłużenie karty dziecka do 25. roku życia przy nauce `[W]`, ulgi z ustawy `[W]`. Reguła `lost` łapie teraz „zgubię" i stoi przed regułami dokumentów. Rząd skrótów KDR ma tę samą siatkę 4 kolumn co inne dokumenty.
  - Dźwięk przy dopisywaniu odpowiedzi (stuki z ElevenLabs) był dodany, ale usunięty: w Safari go nie było słychać, a w innych przeglądarkach brzmiał źle.
- Przegląd według ui-design-skill (branch `ui-skill-test`, kopia sprzed zmian: tag `kopia-przed-ui-skill`): kierunek „Urzędowe szkło” z ruchem „Snap”. Czasy animacji w tokenach (nacisk 100 ms, kolor 150 ms, ekran 200 ms w / 160 ms wstecz, arkusz 250 / 200, zakładka 100). Jedna rodzina przycisków: pigułka 52 (pełna szerokość) i 44 (w wierszu, na kaflu, na karcie); karty z obwódką 1 px zamiast cienia, promień 20; tytuły 650, −2%. Kafel Dziś ma jeden licznik („Odpowiedź: pytanie 1 z 4, potem wysyłka”) zamiast dwóch. Etap w toku jest poleceniem („Przygotuj odpowiedź”), zakończony zostaje w czasie przeszłym. Termin: czerwony od 2 dni, do tygodnia bursztynowy. Usługi, które działają w prototypie, mają dopisek; ważne dokumenty z tyłu stosu mają znak ✓ zamiast daty.
- Drugi przegląd według ui-design-skill (asystent, ikony, ruch). Asystent otwiera się jako pełny arkusz od dołu (250 ms, zjazd 200 ms, Escape i × zamykają, fokus wraca do przycisku), a ekran pod nim zostaje bez przewijania. W czacie: „Piszę…” to dymek z trzema kropkami, źródła są listą „Na podstawie” zamiast pigułek, pod odpowiedzią są 2 dopytania, przy sprawie podpowiedzi dotyczą tej sprawy, podpowiedź nie otwiera klawiatury, a „Wyczyść” można cofnąć przez 5 s. Ikony: jeden znak na jedno znaczenie (17 nowych, m.in. kłódka, osoba z kłódką, paszport, dom, licznik punktów, kierownica, stłuczka, tabletka, serce, czapka studencka, suwaki panelu, historia); skróty na dokumentach mają znak usługi, do której prowadzą; kolor ikony usługi mówi o grupie (fiolet, niebieski, bursztyn, zieleń, morski; czerwień tylko alarm). Celowo wspólne znaki: jeden „płatność” (mandat, podatek, ZUS, stypendium), jeden „rodzina” (Rodzina, KDR, 800+), jeden „pismo”, jeden „dowód” i skan przy „Sprawdź dowód” i „Zeskanuj kod”. Ruch: kropla na pasku zakładek skacze tylko przy zmianie zakładki, fala w ikonie asystenta oddycha trzy razy i staje. Skrzynka pokazuje datę dla pism starszych niż 30 dni; długie odpowiedzi w podsumowaniu są zwykłą grubością.
- Trzeci przegląd według ui-design-skill (czytelność i karty). Stos kart w Dokumentach działa jak portfel: każda karta ma zawsze pełną wysokość i treść (z tyłu wyłączoną), z tyłu wystaje pasek 54 px, a zmiana karty to tylko przesunięcie (transition 560 ms, sprężyna bez odbicia w 64 punktach zamiast 24). Wcześniej wysokość przeskakiwała w pierwszej klatce (96 ↔ 220 px), a krzywa z 24 punktów dawała „schodki” przy 120 Hz. Dziś: powitanie małe i szare, stan dnia duży; bez sprawy do decyzji najbliższy termin jest jedną dużą kartą („za 12 dni”), reszta w „Potem”, a „W toku, bez Ciebie” jest cichsze (kropka zamiast ikony). Nagłówki sekcji w całej aplikacji 20 px zamiast 16,5 (tyle co tytuł wiersza). Sprawa po wysłaniu: jedna karta stanu (stan, co teraz, pasek etapów, numer i symulacja), „O co chodzi” jako tekst, akcje jako lista; bez „Wróć do Dziś”. Krok wniosku: „Pytanie 1 z 4” nad pytaniem, „Przeczytaj” w pasku, „Dlaczego o to pytam?” jako cichy przycisk, fakty zwykłą grubością, nierozdzielny łącznik w „PIT‑37”, „Nie” jako tonowany przycisk.
- Czwarty przegląd według ui-design-skill (wszystkie ekrany i arkusze przy 375 px, jasny i ciemny). W arkuszach nagłówek grupy („Źródła”, „Wygląd i język”) jest małą szarą etykietą 15 px zamiast 20 px, więc pierwsza w oczy rzuca się treść; „Nie pokazuj tej podpowiedzi” to cichy przycisk tekstowy pod „Pokaż dokument”. Wyszukiwarka usług: to, co się pojawia, wjeżdża od dołu (200 ms, kolejne wiersze co 25 ms), liczba wyników jest ogłaszana czytnikowi ekranu, a brak wyników podsuwa trzy hasła, które od razu szukają. Ekran usługi spoza prototypu ma tytuł usługi i jej opis, a informację o prototypie w ramce; przycisk „Wróć do usług”. Zamknięcie wyboru języka wraca do profilu. Kod QR ma pasek ważności, który kurczy się razem z licznikiem. Podsumowanie przed wysłaniem pokazuje wszystkie odpowiedzi tą samą grubością; „e‑Doręczenia” nie łamie się po „e-”. Przełącznik motywu i odnośniki panelu demonstracji mają 44 px; napis pod „Wysyłam…” jest wyśrodkowany.
  - Napisy: „Skąd to wiem?” → „Skąd te informacje?”, „Nie pokazuj tej podpowiedzi” → „Nie przypominaj o tym”, na Dziś „Nadchodzi” → „Wkrótce”, „Potem” → „Później”, „W toku, bez Ciebie” → „Nie musisz nic robić”, „Skutek:” → „Co się stanie:”. Aplikacja mówi o sobie „my” („Powiadomimy Cię”, „Wysyłanie…”, „Nie ma usługi o takiej nazwie.”), a w pierwszej osobie mówi tylko asystent i pytania w sprawie. „Urząd tego nie ma” → „Wysyłka nie dotarła do urzędu”. Cudzysłów „Pojazd” zamykany polskim znakiem. Źródła mają znak swojego rodzaju: rejestr (nowa ikona bazy danych), dokument, pismo, wysłany wniosek, plik.
  - Po uwagach: pole czatu sięga do samego dołu (bez szczeliny, w której było widać przewijaną treść), a ostrzeżenie o błędach AI jest raz, na początku rozmowy. Wyszukiwarka animuje też pisanie: odpadające wiersze zwijają się w 180 ms, a wracające rozwijają; zostające się nie ruszają. Pozycja z Dziś otwiera szczegóły (tytuł, termin, kwota albo ostatnia zmiana, opis, akcje), a źródła są na dole drobnym „Na podstawie” (ten sam składnik co w czacie). Źródło z celem jest przyciskiem: dokument otwiera ekran dokumentu, pismo otwiera pismo, wysłany wniosek otwiera nowy arkusz z tym, co wysłano (przykładowe wnioski 800+ Marty i paszportu Jana); zamknięcie pisma albo wniosku wraca do arkusza, z którego go otwarto.
  - Pismo i wniosek otwarte ze źródła są kolejną stroną tego samego arkusza (ui-design-skill, zasada 107 i ruch 46): arkusz i tło stoją, nowa strona wjeżdża z prawej w 200 ms, po lewej jest „Wstecz” (powrót wjeżdża z lewej), × zamyka wszystko, a tytuł strony stoi pod przyciskami na całą szerokość. Tak samo Profil → Język. Widok wniosku: karta stanu (zielony znak, „Złożono pt. 13.11”, co się teraz dzieje, do kogo i numer), pod nią „Co jest we wniosku”.
  - Karty jak w obecnym mObywatelu (zrzuty z App Store, wariant B wybrany przez właściciela): każdy rodzaj dokumentu ma własny wzór cienkich białych linii zamiast pierścieni w rogu (mDowód i karta Dziś warstwice, prawo jazdy ukośne kreski, KDR i legitymacja łuki, pojazd pionowe kreski; wektor w `textures.css`, biel 10–13%, w wysokim kontraście wyłączony). W prawym górnym rogu znaczek 40 px (biel 20%) z ikoną rodzaju dokumentu albo sprawy, bez godła i logo urzędów. Pasek w stosie 62 px (przy większym tekście 72 px), nazwa 20 px półgruba. Status ważnego dokumentu nie stoi obok nazwy: na wierzchu jest w treści karty, z tyłu tylko dla czytnika ekranu; status wymagający uwagi stoi pod nazwą, więc nazwa się nie ucina („Pojazdy” z „OC Transportera do niedz. 06.12”). Plakietki i przyciski na karcie bez obwódek.
  - Drobiazgi po kartach (prośba właściciela „popraw i sprawdź wszystko”). Ekran dokumentu ma jasną kartę jak w mObywatelu: pastel w odcieniu rodzaju z tym samym wzorem linii, czarno‑białe zdjęcie z flagą pod spodem (bez godła; pojazd ma ikonę auta), a na karcie pierwsze jawne dane jako wartość z podpisem (mDowód: imię, nazwisko, data urodzenia; inne dokumenty: imię i nazwisko i dwa pola). Lista „Dane dokumentu” pokazuje tylko resztę, a ważność jest raz, w wierszu pod kartą. W ciemnym motywie i w wysokim kontraście karta wraca do koloru rodzaju z białym tekstem. Długa nazwa na pasku przechodzi do drugiej linii zamiast się ucinać („mLegitymacja studencka” przy 320 px); przycisk paska ma nazwę „nazwa, status”. Karta „Najbliższy termin” ma delikatne warstwice w kolorze akcentu. Ikona rodziny jest większa. Po odświeżeniu w głębi aplikacji Wstecz nie trafia już w puste wpisy: wpis starej sesji jest przeskakiwany o jeden krok, aż do zwykłej strony (start aplikacji niczego w historii nie cofa, bo wersja cofająca o zapisaną liczbę wpisów potrafiła wyjść poza aplikację). Sprawdzone przy 320 i 375 px, po polsku, ukraińsku i angielsku, w jasnym, ciemnym, z większym tekstem i w wysokim kontraście.
  - Karta dokumentu (prośba właściciela): „Pokaż dane” i „Szczegóły” robiły to samo. Teraz „Pokaż dane” odsłania PESEL i numer dowodu na samej karcie (każde pole w osobnej linii) i zmienia się w „Ukryj dane”, a „Szczegóły” otwiera ekran dokumentu. Karty bez ukrytych danych mają jeden przycisk „Szczegóły” i zamiast „Dane ukryte…” pokazują pierwsze pole (np. „Kategorie: B”, „Uczelnia: …”). Pojazdy wszystkich osób mają ilustracje aut (`src/assets/pojazdy/*.webp`, 480×360, wycięte z tła, płaski styl wektorowy, wygenerowane generatorem obrazów Codexa, bez marek, logo i znaków na tablicach; fotorealistyczna wersja odrzucona jako niepasująca do aplikacji), w poziomej ramce na stosie i na jasnej karcie. Na jasnej karcie wielkie litery tylko przy imieniu i nazwisku. Jedna mapa ikon dokumentów (`DOC_ICON` w `ui/DocCard.tsx`).
  - Odstępy według ui-design-skill (pomiar w przeglądarce przy 375 px): jeden rytm sekcji na Dziś (34 px od karty do kolejnego nagłówka, wcześniej 30 albo 42), pod okrągłymi skrótami 34 zamiast 46 px, przycisk obok nagłówka sekcji wyśrodkowany względem tekstu (wcześniej względem paddingu), tekst na ekranach sprawy i pytań zaczyna się 20 px od krawędzi jak tytuły zakładek (wcześniej 16 przy nagłówkach na 20), w arkuszach nagłówek → grupa 12 px. Cele dotyku na sprawdzonych ekranach co najmniej 44 px.
  - Druga runda (prośba właściciela): auto stoi wprost na karcie, bez szarej ramki i w kolorze (także na jasnej karcie). Numer rejestracyjny jako wirtualna tablica (`ui/Plate.tsx`: biała, z niebieskim paskiem „PL”) na stosie i na ekranie pojazdu, również u Jana z dwoma autami. Czat: odpowiedź dopisuje się słowo po słowie (do ~1,5 s, z kropką kursora), czytnik ekranu dostaje od razu całość, a przyciski i dopytania wchodzą po niej; przy ograniczonym ruchu odpowiedź staje od razu w całości. Po każdej odpowiedzi czat przewija się do samego dołu, więc pole pisania nie zasłania ostatniej wiadomości; nad polem mocniejsze, 28-pikselowe przejście w tło. Odstępy: nagłówek nad kartą w ekranach z marginesem (np. „Co wysłałaś”) 12 px zamiast 2, tytuł arkusza ma ten sam odstęp do treści przy jednej i dwóch liniach (15–18 zamiast 15 albo 24), 16 px między blokami arkusza, panel demonstracji na telefonie z tekstem 20 px od krawędzi i 28 px między sekcjami. Sprawdzone też doły przewiniętych ekranów (26 px nad paskiem kart, 28–32 px na ekranach bez paska).
  - Poprawki po audycie „Dziś” i asystenta (gałąź `ui-skill-rework-krystian`). Tytuł sprawy zajmuje całą szerokość pod znaczkiem, więc przy 320 px mieści się w dwóch wierszach. Nagłówek czatu i pole pisania pozostają widoczne podczas przewijania rozmowy. Nagłówek przy większym tekście może zająć dwa rzędy. Nowa wiadomość przewija rozmowę tylko wtedy, gdy użytkownik był przy dole albo sam wysłał pytanie. Przygotowana odpowiedź zaczyna odsłaniać się po około 100 ms, krótkimi fragmentami także w środku słowa, przez maksymalnie około pół sekundy. Pełny tekst jest od razu dostępny dla czytnika, a źródła, akcje i dopytania pojawiają się z pierwszym fragmentem. Zarezerwowane miejsce na odpowiedź utrzymuje pozycję przycisków. Przy ograniczonym ruchu tekst pojawia się w całości.
  - Po uwagach do czatu dymek odpowiedzi rośnie po każdym nowym wierszu. Źródła, akcje i dopytania pojawiają się po ostatnim fragmencie. Czat przewija się wraz z dymkiem tylko wtedy, gdy użytkownik pozostaje przy dole rozmowy. Sekcja „Na podstawie” ma osobne wiersze z wyrównanymi ikonami. Data odbioru pisma z e‑Doręczeń jest podpisem pod nazwą. Zapisane wcześniej odpowiedzi wyświetlają tę samą strukturę.
  - Arkusz asystenta w ramce telefonu zaczyna się 17 px poniżej wyspy. Pod nagłówkiem jest 24 px przejścia, które stopniowo odsłania przewijaną rozmowę. Dolne przejście kończy się pod obwódką aktywnego pola pisania, więc cały fokus jest widoczny.
  - Asystent pokazuje „Myślę…” przez 300–950 ms zależnie od pytania. Najkrócej czekają powitania, proste odczyty trwają około 500 ms, a pytania o sprawę od 800 do 950 ms. Wartości symuluje dostawca przygotowanych odpowiedzi. Dopisywanie trwa do około 1,1 s. Przy ograniczonym ruchu po komunikacie pojawia się cały tekst.
  - Na ekranie pojazdu ilustracja jest po lewej, a model i tablica po prawej. Tło jest wspólne z kartą ze stosu Dokumentów. „Pojazd” jest w pasku nawigacji. Podpisy modelu i tablicy są dostępne dla czytnika ekranu, a przy powiększeniu tekstu dane mogą zejść pod ilustrację.
  - Karta pojazdu w Dokumentach w wariancie B ma większą ilustrację po lewej, a model i tablicę po prawej. We wspólnej stopce po lewej jest termin OC lub badania, a po prawej przycisk „Szczegóły” ze strzałką i obszarem dotyku o wysokości co najmniej 44 px. Na pasku w głębi stosu wciąż widać wyróżnienie statusu, gdy wymaga uwagi.
  - Termin w stopce pojazdu ma ikonę kalendarza. Ikony w stopce są 4 px od tekstu. „Szczegóły” mają przezroczyste tło po najechaniu i reagują na kliknięcie krótkim zmniejszeniem etykiety, po czym otwierają dokument. Przy ograniczonym ruchu dokument otwiera się od razu.
  - Odświeżono cztery ilustracje aut. Mają wspólne ujęcie z przodu i z boku oraz przezroczyste tło (WebP 480 × 360). Te same obrazy wyświetlają się na karcie w stosie i w szczegółach pojazdu.
  - Znaczki w stosie Dokumentów mają 36 × 36 px i delikatnie wygaszają wzór pod ikoną. Wspólne symbole dowodu, kierownicy, rodziny i auta mają prostsze kontury.
  - Termin wymagający uwagi na złożonej karcie pojazdu ma przygaszoną, ciemną etykietę z jasnym tekstem (wariant C). Wysoki kontrast korzysta z żółtego tła.
  - Szczegóły Karty Dużej Rodziny mają fioletową kartę z portretem, przykładowym numerem i jednym statusem ważności w stopce. Okrągły skrót „Znajdź zniżki” prowadzi do oficjalnej wyszukiwarki Emp@tia. Liczba osób Marty jest pod skrótem „Rodzina”, a PESEL odsłania się w rozwijanych danych dokumentu.
  - „Okaż kartę” otwiera arkusz symulacji KDR ze zdjęciem, danymi demonstracyjnymi, ważnością i zegarem okazania. Symbol QR oznacza miejsce weryfikacji w scenariuszu demonstracyjnym.
  - Ekran KDR według wzoru karty elektronicznej (Dz.U. 2025 poz. 154, s. 5). Karta w szczegółach ma imię i nazwisko, zdjęcie, numer karty (17 cyfr: gmina, rodzina, członek, kolejna karta), jawny PESEL jak w mObywatelu, termin ważności i napis „RZECZPOSPOLITA POLSKA”. Zamiast hologramu z orłem jest własny znak: cienka biała rozeta jak na banknocie, po której co kilka sekund przechodzi delikatny połysk z lekką tęczą (przy ograniczonym ruchu stoi), bo prototyp nie używa godła ani oficjalnego logo KDR. W stopce karty, po prawej, tyka sam zegar z sekundami, żeby było widać, że to żywy dokument, a nie zrzut ekranu. Skrót „Kod QR” (jak w innych miejscach aplikacji) otwiera arkusz z kodem do weryfikacji i godziną wygenerowania; karta z zegarem jest widoczna nad arkuszem. Kod rysuje ten sam `SampleCode` co ekran „Kod QR”, przeniesiony do `src/ui/`. Bez dopisków „Kod przykładowy” (tu i na ekranie „Kod QR”), bo cała aplikacja jest prototypem. Liczba osób w rodzinie jest w „Danych dokumentu”, a skrót „Rodzina” otwiera usługę Rodzina. „Znajdź zniżki” otwiera arkusz z trzema przykładowymi zniżkami oznaczonymi jako symulacja, z linkiem do Emp@tii na dole, więc pokaz działa bez internetu. Na złożonej karcie KDR w stosie przycisk „Szczegóły” jest 16 px od dołu, jak w mDowodzie, a wolne miejsce rozkłada się po równo nad osobą i pod nią.
  - Usunięto z interfejsu wszystkie dopiski o symulacji i przykładowych danych: po wysłaniu i płatności („Symulacja. Nic nie zostało wysłane…”, „…pieniądze nie zostały pobrane”), w kroku sprawdzenia, podczas wysyłki, przy pliku, piśmie, dokumencie, adresach urzędów i zniżkach KDR. Wskaźnik trybu bez sieci mówi „Brak połączenia”. Informację, że to prototyp, mają tylko ekran O aplikacji i Panel demonstracji.
  - Pod kartą KDR zamiast „Danych dokumentu” jest sekcja „Karty bliskich”, jak funkcja „Moi bliscy” w mObywatelu: członkowie rodziny z inicjałami, pokrewieństwem i ważnością (rodzic bezterminowo, dziecko do szablonowej daty 18. urodzin). Pola „Liczba osób”, „Wydana przez” i „Data wydania” usunięto, bo nie ma ich we wzorze karty. Dane są w `relatives` dokumentu KDR Marty i Jana.
  - Sekcja nazywa się teraz „Moi bliscy”, a każdy wiersz otwiera kartę członka rodziny: ten sam wzór, jego numer karty, PESEL i ważność, Kod QR z jego numerem i zniżki. Tak opisuje to gov.pl: listę wydanych kart można okazać tak jak własną kartę. Na karcie bliskiego nie ma listy bliskich ani skrótu „Rodzina”. Dokładny wygląd tego ekranu w mObywatelu nie jest publiczny.
  - Ekran „Dziś” ma tytuł wyrównany do ikon Skrzynki i profilu. Karta pokazuje rodzaj akcji, tytuł sprawy i nazwę urzędu. W stopce po lewej jest termin, a po prawej przycisk. Szczegóły sprawy pokazują jej etapy, a szkic na „Dziś” zachowuje numer pytania. Sekcja z terminami ma nagłówek w liczbie pojedynczej albo mnogiej, zależnie od liczby pozycji.
  - Panel demonstracji obok telefonu ma wysokość zależną od okna, więc przełączenie osoby nie przesuwa panelu, wyboru postaci ani stopki. W szerokim układzie scenariusz i wskazówki są po lewej, a sterowanie sprawą i wyglądem telefonu po prawej. Na małych oknach przewija się obszar scenariusza i ustawień.
  - Czerwony kolor wiodący jak w mObywatelu (`--n-pri` `#C8102E`, ciemny `#FF8595`, wysoki kontrast `#9B0015`), także karta mDowodu i znak AI asystenta w odcieniach czerwieni. Żeby czerwień marki nie myliła się z alarmem: kafel daty zwykłego terminu jest szary, do 7 dni bursztynowy, do 2 dni na pełnym kolorze alarmu; ramki informacji szare.
  - „Dostosuj widok” (jak ekran o tej nazwie w mObywatelu): arkusz kolejności ma nad listą wybór układu Dokumentów z podglądem w kolorach Twoich kart. Karuzela zostaje domyślna; do wyboru Stos (wybrana karta cała na dole, reszta wystaje paskiem z nazwą i znakiem ostrzeżenia, zmiana karty przejściem widoku), Lista ze statusem i Siatka 2×2 (opisane niżej). Wybór jest ustawieniem urządzenia (`settings.docLayout`), wspólnym dla wszystkich osób. Pod każdym układem poza karuzelą są „Dostosuj widok” i „Dodaj dokument”.
  - Stos zmierzony na Google Portfelu (telefon 1080×2400, 3 px/dp) i odtworzony: rozłożony stos to osobny ekran bez tytułu i paska zakładek, ✕ 48 dp nad pierwszą kartą z 8 dp przerwy, każda karta wystaje 78% wysokości (krok 152 dp przy karcie 196 dp), wybrana leży cała na dole. Bez linku pod kartami, bo „Dostosuj widok” jest na ekranie Dokumentów. Jak w Portfelu pierwsze dotknięcie karty rozkłada stos, a dopiero drugie otwiera dokument. Dotknięcie innej karty w rozłożonym stosie składa go z tą kartą na wierzchu i zaraz po tym ruchu otwiera jej szczegóły; po powrocie ta karta zostaje na wierzchu. Po zmianie zakładki (albo osoby) stos zaczyna znów od pierwszego dokumentu w ustawionej kolejności; wybór siedzi w stanie nawigacji (`nav.front`), który zmiana zakładki buduje od nowa. Przy składaniu karty leżą w kolejności docelowej (wybrana na wierzchu, dalej według głębokości), bo przejście widoku domyślnie zostawia kolejność rozłożonego stosu i poprzednia karta przykrywała wybraną. Pociągnięcie w dół prowadzi karty za palcem: wybrana idzie 1:1, schowane rozchodzą się proporcjonalnie, nabierają pełnej szerokości i jasności, za pełnym rozłożeniem palec ciągnie z oporem. Po puszczeniu (ponad 56 px) przejście widoku dokańcza ruch, krótsze pociągnięcie wraca w 200 ms. Rozkładanie 220 ms z mocnym wyhamowaniem, składanie 200 ms. Na kartach niewybranych nie widać imienia ani tablicy, które i tak schodzą pod następną kartę.
  - Siatka 2×2 i Lista ze statusem wybrane z trzech wariantów każda (porównanie na danych Jana). Siatka: kolorowy kafel z treścią w środku, jak kafle urządzeń w Apple Home: ikona w kółku i żółty znak ostrzeżenia u góry, nazwa, przy pojazdach model, i stan na dole; proporcja 1:1,02 jest minimum, przy dużym tekście kafel rośnie. Lista: najpierw grupa „Wymaga uwagi” w żółtej ramce, potem „Ważne”; bez spraw do zrobienia jedna grupa bez nagłówków. Miniatura wygląda jak karta (znaczek u góry, małe zdjęcie osoby na dole). Stan zostaje pełnym tekstem pod nazwą, nie skrótem po prawej jak w szkicu, żeby działał w trzech językach.
  - Stos: ✕ rozłożonego stosu jest szklany (`.glass`) jak przyciski arkuszy. Karty schowane głębiej niż drugi pasek leżą dokładnie pod nim zamiast być przezroczyste, więc przy składaniu żadna nie znika w ostatniej klatce. Zmiana kolejności dokumentów (albo osoby) kładzie na wierzch pierwszy dokument zamiast ostatnio wybranego. Poza karuzelą „Moje pojazdy” z kilkoma autami otwiera arkusz „Moje pojazdy” (to samo rozmyte tło co inne arkusze) z kartą każdego auta: model, tablica, zdjęcie, OC i badanie; dotknięcie karty otwiera ekran auta.
  - Na PC rozłożony stos dostawał pasek przewijania, który zwężał karty o ~15 px; migawka przejścia rozciągała je przy składaniu i tekst zmniejszał się skokiem już po złożeniu. Ekran ze stosem ma stałe miejsce na pasek (`scrollbar-gutter: stable`), więc karty mają tę samą szerokość w obu stanach.
  - Asystent jak Diia.AI: nad polem stoi tylko najważniejsza podpowiedź (pierwsza z listy; w rozmowie pierwsze dopytanie), a przycisk ✦ po lewej stronie pola otwiera arkusz „Podpowiedzi” ze wszystkimi (bez już zadanych). „Nowa” nie kasuje rozmowy, tylko odkłada ją do historii („Poprzednia rozmowa jest w historii.” z „Cofnij”). Szklane kółko z zegarem w nagłówku otwiera arkusz „Historia rozmów” (tytuł: pierwsze pytanie albo nazwa sprawy, którą zaczął agent; data i godzina); wybór przywraca rozmowę, a bieżąca idzie do historii. Historia (`chats`, najwyżej 20) jest zapisywana razem z rozmową osoby. Testy wybierają podpowiedzi pomocnikiem `pickTip` (kafel albo arkusz pod ✦).
  - „Nowa” w nagłówku asystenta to szklane kółko z ikoną dymka z plusem (`chatNew`), jak kółko historii i ✕. Buźka asystenta (przycisk na pasku i powitanie w rozmowie) żyje: patrzy w stronę kursora (cała twarz do 1,8 jednostki siatki 24, oczy o połowę dalej, 350 ms ease-out), po najechaniu robi oczy „^ ^”, po naciśnięciu szeroko się uśmiecha, a kula powitania lekko się wgniata. Mruga co 3–7 s tylko przez 6 s po ruchu kursora, więc to reakcja, a nie pętla obok czytanego tekstu (WCAG 2.2.2). Małe buźki w odpowiedziach stoją; przy ograniczonym ruchu nic się nie rusza.
  - Ikony asystenta narysowane przez Codex CLI (gpt-6.2-astra, reasoning high) w stylu zestawu (siatka 24, pole 3–21, miękkie wypełnienie korpusu). Para w nagłówku czatu: `chatHistory` (dymek z zegarem) i `chatNew` (ten sam dymek z plusem), więc wyglądają jak jeden komplet; `history` zostaje dla historii pojazdu. Podpowiedzi pod ✦ mają ikonę tematu według reguły, która na nie odpowie (`TIP_ICON` w AssistantScreen: pismo, termin, kroki, punkty, OC, badanie, ważność, przedłużenie, zniżki, płatność, zguba, SMS, pytanie), „załatw za mnie” zostaje ze znakiem AI. Test: różne ikony dla podpowiedzi Marty.
  - Poprawka ikon: dymek z małym zegarem był w kółku nieczytelny, więc historia rozmów to znów zegar ze strzałką wstecz, tylko z miękkim wypełnieniem jak dymek „Nowa”. Przycisk podpowiedzi przy polu ma żarówkę (`tips`, Codex astra high) zamiast ✦, żeby nie wyglądał jak podpowiedź „załatw za mnie”. Podpowiedź nad polem ma ikonę tematu (✦ tylko gdy agent zaczyna sprawę).
  - Głos w asystencie (wygląd i działanie bez ElevenLabs). Pole jak w ChatGPT: żarówka, tekst, mikrofon i po prawej przycisk rozmowy głosowej (fala), który zmienia się w „Wyślij”, gdy w polu jest tekst. Mikrofon dyktuje do pola rozpoznawaniem mowy przeglądarki (`useDictation.ts`, język interfejsu, tekst dopisuje się na żywo, w trakcie czerwone kółko ze „stop”). Rozmowa głosowa (`chat/VoiceMode.tsx`) zakrywa ekran asystenta: kula z buźką oddycha, gdy słucha, unosi się, gdy myśli, i „mówi” (usta, puls), gdy czyta odpowiedź; dotknięcie kuli przerywa odpowiedź, dwa duże przyciski: wycisz mikrofon i zakończ (Escape też). Pytania i odpowiedzi trafiają do tej samej rozmowy. Odpowiedź czyta na razie głos systemu albo, bez niego, tylko udaje mówienie; ElevenLabs do podłączenia w `VoiceMode` (klucz nie może być w kodzie strony na GitHub Pages). Bez rozpoznawania mowy (Firefox) przycisków mikrofonu nie ma; bez zgody na mikrofon widać „Brak dostępu do mikrofonu.”. Ikony mic, voice, micOff, stop: Codex astra high.
  - Mikrofon w Brave (i w Chromium bez usług Google) nie działał po cichu: przeglądarka ma API rozpoznawania mowy, ale każda próba kończy się błędem `network` (sprawdzone w Brave 1.100 na stronie testowej). Teraz każdy błąd ma komunikat (`micProblem` w useDictation.ts): brak zgody, brak mikrofonu, przeglądarka bez rozpoznawania („Otwórz prototyp w Chrome albo Edge”). Działające dyktowanie także w Brave i Firefoksie wymaga własnego rozpoznawania (np. ElevenLabs Scribe razem z głosem albo Whisper w przeglądarce).
  - Skaner kodu QR włącza aparat (`Scanner` w QrScreen.tsx): tylny w telefonie, kamerka w komputerze (wtedy obraz jak w lustrze). Na obrazie sam celownik (ikona `frame`, bez ✓, który wyglądałby jak już odczytany kod) i podpowiedź „Skieruj aparat na kod QR”. Aparat gaśnie po przejściu do „Pokaż kod QR” i po wyjściu z zakładki. Bez zgody, przy zajętym aparacie i bez aparatu skaner mówi, co się stało; przy dwóch pierwszych jest „Spróbuj ponownie”. Kod nie jest jeszcze odczytywany (to tylko podgląd).
  - Komunikat o mikrofonie to bursztynowa karta nad polem (`.chat-note`): ikona wyciszonego mikrofonu, pogrubione „co się stało” i pod nim „co zrobić”, ✕ do zamknięcia (zamiast ciemnego paska z podkreślonym „Zamknij”). `micProblem` zwraca tytuł i podpowiedź osobno; rozmowa głosowa pokazuje tytuł jako stan, a podpowiedź pod nim. Profil pokazuje cały PESEL (wcześniej ukryte cyfry, choć dokumenty pokazują go w całości); `maskSensitive` usunięte.
  - Profil: sekcja „Twoje dane” pod kartą osoby, trzy wiersze z bieżącą wartością w podpisie, każdy otwiera arkusz ze strzałką do profilu (`PersonalDataSheets.tsx`). „Dane kontaktowe”: e-mail i telefon. „Dane zameldowania”: adres, kod i miejscowość, gmina, powiat, województwo, rodzaj pobytu, data zameldowania, a na końcu „Historia zmian adresów” z pustym stanem „Tu zobaczysz swoje wcześniejsze adresy zameldowania”. „Dane paszportu”: „Ważne” (numer, data wydania, ważności, organ) i „Unieważnione” (numer, data i powód). Dane w personach (`contact`, `residence`, `passports`): Ewa nie ma ważnego paszportu, więc „Ważne” mówi to wprost. Adresy e-mail w domenie example.com, numery telefonów fikcyjne.
  - Profil, poprawki i ustawienia. Pusta historia adresów: sama ikona domu (56 px, cieńsza kreska), bez koła; tytuł arkusza „Historia adresów”, żeby mieścił się w jednej linii. Unieważniony paszport: wiersz z numerem i „Unieważniony 14.05.2019” otwiera arkusz z danymi paszportu, datą i powodem unieważnienia (tytuł to numer). Nowe w profilu: „Bezpieczeństwo” (logowanie biometryczne jako przełącznik z ikoną, zmiana hasła z formularzem i sprawdzaniem na bieżąco, urządzenia, historia aktywności), „Aplikacja” (powiadomienia z czterema przełącznikami i podpisem „Włączone: 3 z 4”, pomoc techniczna z wejściem do asystenta, „O aplikacji” zamiast „O prototypie”, panel demonstracji), a na końcu „Dezaktywuj aplikację” i „Wyloguj się”: potwierdzenie z dwoma przyciskami i ekran „Wylogowano” / „Aplikacja dezaktywowana” z powrotem do aplikacji (dane zostają). Ustawienia z tych arkuszy żyją do przeładowania (`prefs` w SettingsSheets.tsx). Ikony fingerprint, bell, key, activity, lifebuoy, power, logout: Codex astra high.
  - Naprawa w arkuszach: długi arkusz ściskał grupę bez nagłówka (`.n-grp` z overflow:hidden w kolumnie flex) do zera wysokości, więc ostatnie wiersze profilu znikały. `.sheet-body>*{flex-shrink:0}`.
  - Ikony profilu poprawione (Codex astra high, dwie rundy): odcisk palca to trzy łuki z wypełnioną opuszką i większymi odstępami, klucz leży poziomo z dużym wypełnionym uchwytem, historia aktywności to zegar (wypełnione koło, wskazówki, kreski godzin) zamiast karty z wykresem. „O aplikacji” (zamiast „O prototypie”, też w panelu demonstracji): jedno zdanie, czym jest aplikacja (z dopiskiem o fikcyjnych danych, bo strona jest publiczna), „Co znajdziesz w aplikacji” jako wiersze z ikonami (Dziś, Dokumenty, Asystent AI, Skrzynka, podpisy w jednej linii) i „Informacje” (wersja, twórcy) oraz link do kodu. Bez listy „Czego nie robi”; stare teksty usunięte ze słowników.
  - Godło mObywatela w lewym górnym rogu paska zakładek (Dziś, Dokumenty, Usługi, Kod QR), jak w makiecie konkursowej (`assets/icon-mobywatel.svg` skopiowane do `src/assets/marka/godlo.svg`). 32 px, krawędź na 20 px jak tytuł, przycisk „Strona główna” wraca na „Dziś”.
    Wciśnięcie godła: zapada się do 84% z przechyleniem −6° i czerwoną poświatą w 100 ms, po puszczeniu wraca sprężyną (420 ms, małe przestrzelenie); przy ograniczonym ruchu tylko przyciemnienie.
  - Tło pod arkuszem: rozmycie 2 → 3 px. Ciemne plamy w zaokrąglonych rogach ekranu w ramce: backdrop-filter rozmywał też czarną ramkę telefonu za rogami. `.phone-screen` dostał `clip-path:inset(0 round 54px)`, który robi z ekranu korzeń tła, więc rozmycie (arkusz, szkło paska) widzi tylko treść aplikacji.
    Pasek stanu (godzina, ikony, kamera) przy otwartym arkuszu leży nad jego tłem i się nie rozmywa: `.app:has(.sheet-layer) .sb{z-index:61;background:none}`.
  - Ekran sprawy (wszystkie osoby) uporządkowany. Pod tytułem sam urząd zamiast „Sprawa: imię nazwisko, urząd”. Termin nie jest osobną kartą: siedzi pod krokiem osoby na osi („Termin: pon. 30.11, zostało 5 dni”, w kolorze pilności). Przyciski kroku w jednej kolumnie równej szerokości (281 px, 44 px wysokości, 8 px odstępu) zamiast dwóch pigułek o różnej szerokości. Ostatni etap mandatu: „Sprawa zamknięta” zamiast „Zamknięty”. Usunięte style `.n-due`.
    Po wysłaniu ta sama oś etapów co przed wysłaniem (w karcie „Wysłane” pod zdaniem „co teraz”, oddzielona kreską) zamiast paska segmentów z podpisem. `StageBar` usunięty razem ze stylami `.n-steps` i dwoma tekstami.
  - Face ID po przytrzymaniu „Zapłać” / „Podpisz i wyślij” (w sprawie i w asystencie), w miejscu Dynamic Island: wyspa u góry rośnie w czarny zaokrąglony kwadrat, a na końcu do niej wraca. W środku animacja z shorta (Codex gpt-6.2-astra xhigh, SVG), cała na zielono: buźka, jej narożniki łączą się w ramkę, ramka zmienia się w pierścienie kręcące się w 3D, potem kółko z ptaszkiem i podpis „Face ID”; 3,25 s, dopiero potem idzie wysyłka. W ramce kwadrat startuje z kształtu `.sb .island`, bez ramki z miejsca wyspy iPhone'a. `src/ui/FaceId.tsx`, bez bibliotek. Aktywacja czytnikiem ekranu (samo kliknięcie) potwierdza od razu, bez animacji.
  - Pod każdym dokumentem cztery kółka, każde z tą samą rolą: pokaż, główna usługa, odnów, zgubiony. mDowód: Kod QR, Zastrzeż PESEL, Nowy dowód, Zgubiony?; prawo jazdy: Kod QR, Punkty karne, Wymiana, Zgubione?; legitymacja: Kod QR, Ulgi studenckie, Przedłuż, Zgubiona?; KDR: Kod QR, Znajdź zniżki, Przedłuż, Zgubiona?; pojazd: Historia pojazdu, Sprzedaż, mStłuczka, Zgubiony?. Arkusze w `src/screens/sheets/DocActionSheet.tsx` (kroki po utracie, odnowienie z datą ważności i przypomnieniem, przełącznik zastrzeżenia PESEL, mStłuczka, zgłoszenie sprzedaży auta). Usługi „Zastrzeż PESEL”, „Zastrzeż dokument” i „mStłuczka” mają teraz własną treść (ta sama co w arkuszach). Bez powtórek: „Sprawdź OC” zszedł z ekranu auta (OC stoi w jego danych, a usługa wracała listą aut na ten sam ekran), „Mandaty” spod prawa jazdy (ta sama sprawa co w „Sprawach związanych”), „Historia użycia” i „Więcej” odrzucone (dublowały Historię aktywności, Kod QR i pole „Zapytaj”). Wiersze w kartach, w tym przełączniki, przy wciśnięciu tylko ciemnieją, bez zmniejszenia.
  - Kroki w arkuszach pod dokumentem sprawdzone na gov.pl (26.11.2026) i poprawione: prawo jazdy bez „możesz dalej jeździć” (bez ważnego dokumentu nie wolno prowadzić, potwierdzenie wniosku go nie zastępuje; wtórnik w 30 dni, zgłoszenie w banku), dowód rejestracyjny: wtórnik osobiście, na czas czekania pozwolenie czasowe; nowy dowód: odciski palców w urzędzie w 30 dni; wymiana prawa jazdy także online; legitymacja: przedłużanie zależy od uczelni; duplikat KDR 17 zł; sprzedaż auta: gov.pl albo wydział, ubezpieczyciel w 14 dni; mStłuczka: kod QR albo liczbowy, dane z rejestrów, pieczęć ministerstwa, tylko szkody w autach z Polski. Treść jest w jednym miejscu, `src/domain/docHelp.ts`, i czytają ją arkusz oraz asystent. Każdy arkusz pomocy (oraz ulgi i zniżki) ma na dole „Zapytaj asystenta”: otwiera rozmowę z pytaniem o to samo, a odpowiedź ma te same kroki (test w `scripted.test.ts`). Punkty karne i historia pojazdu to ekrany z polem „Zapytaj…”, więc bez osobnego przycisku.
  - Asystent otwarty przyciskiem spoza czatu (pytanie z arkusza, „Załatw z asystentem” dla innej sprawy) zaczyna nową rozmowę; poprzednia idzie do historii, a na dole jest sama informacja o tym, bez „Cofnij” (to inna rozmowa; „Cofnij” zostaje przy przycisku „Nowa”). Wcześniej nowe pytanie trafiało do starej rozmowy, a karta prowadzonej sprawy (np. „Czy to Twój mandat?”) wracała pod odpowiedzią. Ta sama sprawa prowadzona w bieżącej rozmowie zostaje w niej. Niedokończona odpowiedź w odłożonej rozmowie nie blokuje nowego pytania.
  - Informacja „Poprzednia rozmowa jest w historii.” zamyka się kliknięciem (i przyciskiem ✕ z klawiatury), a znika zjazdem w dół (160 ms) zamiast od razu, także po 5 s. Arkusze „Ulgi studenckie” i „Zniżki dla rodziny” bez przycisku „Pokaż kod QR”: kod jest w pierwszym kółku pod kartą, na dole zostaje tylko „Zapytaj asystenta”.
  - Prawo jazdy po zapłacie mandatu wychodzi z „Wymaga uwagi” (w każdym układzie Dokumentów i na karcie): ostrzeżenie dokumentu, które bierze się z jego sprawy, gaśnie po wysłaniu sprawy, a tekst „3 z 20 punktów” zostaje, bo zapłata punktów nie kasuje (`withCaseProgress` w `AppProvider.tsx`). Alarm dowodu Ewy zostaje do odbioru nowego.
  - Informacja „Poprzednia rozmowa jest w historii.”: przy zawiniętym tekście ma oddech u góry i u dołu, a „Cofnij” i ✕ stoją na środku wysokości.
  - Nowe ikony w ustawieniach: odcisk palca (wzór Phosphor „fingerprint”), klucz (Lucide „key-round”) i historia aktywności (Lucide „history”, zegar ze strzałką wstecz), przerysowane w naszym kroju przez Codex gpt-6.2-astra xhigh.
  - Po „nie” w pytaniu potwierdzającym w czacie (Kacper „Nie zgadzam się”, Ewa „Coś się zmieniło”, Jan i Marta „Nie, to pomyłka”) asystent dopisuje wiadomość pod odpowiedzią: tytuł i wyjaśnienie wyjścia oraz „Wróć do pytania” (pyta jeszcze raz) i „Pokaż mandat/pismo/dowód”. Wcześniej wyjaśnienie stało nad odpowiedzią w dymku pytania i nic dalej nie było (`kind: 'exit'` w `guide.ts`). Po „Nie wiem, muszę sprawdzić” u Jana wiadomość o szkicu ma przycisk „Wracam do pytania”.
  - Trójkąt ostrzeżenia w kółku (oś czasu historii pojazdu, znacznik na karcie w portfelu) podniesiony o 1 px: ma ciężar nisko, więc przy środku ramki wyglądał na przesunięty w dół.
  - Ekran Dziś, karta sprawy od nowa (wzorce: Monzo, nadchodzące płatności i podgląd postępu; Live Activities, termin i postęp w jednym miejscu). Rodzaj sprawy jako plakietka, większy tytuł, a pod urzędem pole asystenta: pasek z odcinkami (dane z rejestrów, każde pytanie, wysłanie), który zapełnia się z odpowiedziami, i linijka „Asystent ma… Zostały 2 pytania.”. Na dole termin, przycisk „Załatw z asystentem” na całą szerokość i „Wypełnij samodzielnie” pod nim. Bez rozwijanego „Szczegóły i inne opcje”, a streszczenie sprawy jest na ekranie sprawy.
  - Wiersze terminów na Dziś: z prawej przycisk do najczęstszej rzeczy (Jan „Zapłać” przy ZUS otwiera kartę zapłaty w asystencie, „Pokaż auto” przy OC i badaniu, Kacper „Sprawdź” przy punktach karnych). Przesunięcie wiersza w lewo odsłania „Nie przypominaj” i chowa przypomnienie, a na dole na 5 s jest „Nie przypomnimy o tym. Cofnij” (`unhideItem`). Krótkie przesunięcie wraca na miejsce. Bez gestu to samo daje „Nie przypominaj o tym” w szczegółach.
  - Dziś, poprawki po przeglądzie: przycisk asystenta w karcie sprawy ma pełny gradient karty z poświatą zamiast przyciemnionego odcienia. Kartki z datą w stylu ikon aplikacji (obrys, miękkie wypełnienie w kolorze terminu, dwa zaczepy u góry jak w ikonie kalendarza). „Nie musisz nic robić”: ikona pozycji w cichym kafelku, a w podpisie stan (pulsująca kropka, gdy urząd jeszcze działa; zielony ptaszek przy „Przyznane” i „Aktywne”, pole `done`). Wciśnięcie wiersza z przyciskiem podświetla cały wiersz, nie prostokąt do przycisku, a przy przesuwaniu nic się nie podświetla. Schowany wiersz po zjeździe zwija się do zera (240 ms), a gdy był ostatni, zwija się cała sekcja z nagłówkiem, więc reszta podjeżdża płynnie zamiast skakać.
  - „Na podstawie” w arkuszach: wiersz źródła w kolorze tekstu (nie różowy), wciśnięcie z zaokrągleniem, bez powtórzonego „w Skrzynce” w nazwie pisma (pod spodem i tak jest „Pismo w Skrzynce”), data nie zostaje sama w linii.
  - Archiwum w Skrzynce: pismo przesunięte w lewo idzie do Archiwum (pasek „Pismo jest w Archiwum. Cofnij”), w piśmie przycisk „Przenieś do Archiwum”, w prawym górnym rogu Skrzynki przycisk Archiwum (nowa ikona `archive`). W Archiwum przesunięcie i przycisk „Przywróć do Skrzynki” oddają pismo, pusty widok mówi, jak tu coś odłożyć. Zarchiwizowane nieprzeczytane pismo nie liczy się na ikonie Skrzynki (`archivedLetters` w stanie osoby). Przesuwanie i pasek „Cofnij” są wspólne dla Dziś i Skrzynki (`ui/SwipeRow.tsx`).
  - Dokumenty, układ „Lista ze statusem”: odstęp między kartą „Wymaga uwagi” a nagłówkiem „Ważne” zmniejszony z 48 do 24 px, nagłówki w linii z tytułami sekcji na Dziś.
  - Przesuwany wiersz (Dziś, Skrzynka) ma z prawej takie same zaokrąglone rogi jak karta, także gdy wraca na miejsce; obrys fokusu w wierszu idzie do środka, więc przy przesuwaniu nie zostaje różowa pionowa kreska przy przycisku.
  - „Nie musisz nic robić”: pozycje i wysłaną sprawę też da się schować przesunięciem w lewo (z „Cofnij”), a pozycja ma „Nie przypominaj o tym” w szczegółach. Zakończona sprawa („Sprawa zamknięta”) ma zielony ptaszek zamiast pulsującej kropki. W kartach list obrys fokusu idzie do środka, więc nie zostaje z niego ucięta różowa kreska pod wierszem.
  - „Cofnij” po schowaniu albo zarchiwizowaniu oddaje wiersz z animacją odwrotną do zniknięcia: miejsce rośnie (240 ms, a gdy wiersz był w sekcji sam, rośnie cała sekcja z nagłówkiem), potem wiersz wjeżdża z lewej (280 ms). Bez animacji przy ograniczonym ruchu.
  - Arkusz pozycji z Dziś: przyciski zawsze na dole. „Na podstawie” przed nimi, w karcie jak „Termin” (nagłówek nad kartą, wiersze z kreską między nimi). Podtytuł arkusza (np. „Polisa w Allianz”) nie jest już ucinany u góry: miał ujemny margines większy niż górny odstęp przewijanej treści.
  - Ikony bez tła, jak w Usługach: w „Nie musisz nic robić”, w „Na podstawie” i przy „i” w wiadomości po „nie” w czacie. Kółka zostają tam, gdzie oddzielają znak od kolorowego tła albo są punktem osi (ostrzeżenie na kartach portfela i siatki, ikona rodzaju w siatce, szkoda na osi historii pojazdu): decyzja właściciela.
  - Poprawki po audycie rozdzielczości. Tytuł zakładki maleje na wąskim telefonie (do 20 px przy 320 px), więc „Dokumenty” nie wchodzi pod Skrzynkę. Na wysokim ekranie (2K, 4K) telefon rośnie do 1,08–1,4×, a panel demonstracji rośnie razem z nim. Panel ma wysokość telefonu, a na niskim laptopie (≤ 850 px) jest węższy (do 480 px). Na tablecie i przy telefonie poziomo aplikacja stoi w kolumnie 500 px na środku, zamiast rozciągać się na całą szerokość. Godło ma 44 px szerokości, a tytuł karty sprawy 43 px wysokości do dotknięcia.
  - Stos kart na komputerze (zgłoszenie z MacBooka). W ramce telefonu nie ma paska przewijania: na Macu z myszą i na Windows/Linux zwężał treść i karty o ok. 15 px. Przeciąganie stosu, przesuwanie wierszy, karuzela i soczewka paska zakładek idą równo z kursorem, także gdy ramka jest przeskalowana (wcześniej przy skali 0,92 karta uciekała przed kursorem). Animacja rozkładania działa tylko w przeglądarkach z `view-transition-class`; w starszych (Safari przed 18.2) stos zmienia się bez animacji, bo karty traciły tam kolejność i się rozciągały.
  - Stos kart w Safari/WebKit (sprawdzone w WebKitGTK 2.54 przy oknie MacBooka 16): schowane karty nad wybraną liczyły się tam z wysokości treści, więc były o ok. 70 px węższe i przyklejone do lewej, a przy pociąganiu rozjeżdżały się krzywo. Paski mają teraz szerokość podaną wprost (szerokość stosu minus 8 lub 16 px z boków), więc w Safari i Chrome wyglądają tak samo. Karuzela, odwracanie karty z kodem QR, przeciąganie i rozkładanie stosu w WebKit działają poprawnie.
  - Porządki po audycie repo: z `warianty-karty-dzis` usunięte logi narzędzia (ścieżki z komputera osoby z zespołu i identyfikatory sesji), pliki `.DS_Store` wyjęte z gita i dopisane do `.gitignore`. Jedna funkcja `daysUntil` w `lib/dates.ts` zamiast dwóch kopii (karta pojazdu i asystent); data w innej postaci niż dd.mm.rrrr nie daje już „NaN dni”. Pytanie do asystenta skracane do 500 całych znaków, więc emoji na końcu nie rozpada się na „�”. Test zapisu archiwum Skrzynki i schowanych przypomnień po odświeżeniu. Usunięte style elementów, których już nie ma (znaczek rodzaju, przyciski pod kartą pojazdu, kafel QR, pusty czat).
  - Karta sprawy na Dziś, wariant „Pismo”: tło bez wzoru linii z kart dokumentów (wyglądała jak mDowód), gładki gradient z poświatą w rogu i blady rysunek rodzaju sprawy (koperta przy piśmie, kartka wniosku, karta z monetą przy płatności); ikona w plakietce. Pod urzędem kafelki z tym, co asystent już ma (krótkie nazwy źródeł, pole `short`), wjeżdżają po kolei i otwierają źródło. Zamiast paska z odcinkami: kropka na każde pytanie (odpowiedziane z ptaszkiem), „Zostały 4 pytania · ok. 2 min”, a dotknięcie rozwija listę pytań. Po wysłaniu zamiast pytań etapy sprawy z pulsującym bieżącym (gdy nazwy się nie mieszczą, widać tylko bieżącą). Linijka „Asystent ma…” i pole `agentHas` usunięte, bo mówiły to samo co kafelki.
  - Pasek ważności w karcie asystenta (OC, badanie techniczne) był odwrotny: pokazywał, ile zostało z roku, więc 21 dni przed terminem był prawie pusty. Teraz pokazuje, ile roku minęło, i zapełnia się w miarę zbliżania terminu; pełny = termin, 21 dni przed nim ok. 94 %. Test w `AssistantScreen.test.tsx`.
  - Dwa nowe scenariusze i dwie osoby w pokazie (panel: sześć osób w dwóch rzędach). **Zuzanna Wójcik** (24, Poznań, pierwsza praca w przedszkolu): sprawa `zuzanna-krk`, zaświadczenie o niekaralności bez wizyty w sądzie, wzorowane na Diia (dane z mDowodu i rejestru PESEL, opłata 20 zł jak w e-KRK, wynik zwykle tego samego dnia). Po etapie „Zaświadczenie gotowe” w Dokumentach pojawia się karta zaświadczenia (rodzaj `krk`, granatowa) z kodem QR dla pracodawcy i „Kopią PDF”, a w Skrzynce pismo z KRK; dokumenty i pisma z polem `afterCase` są ukryte do końca sprawy (`withCaseProgress`). **Bartosz Mazur** (17, Wrocław): sprawa `bartek-pkk` (profil kandydata na kierowcę ze zgodą rodzica), mDowód z kafelkiem „Niepełnoletni, 18 lat skończy …”. **Kasa samoobsługowa** w panelu demonstracji (napój energetyczny 18+): gdy telefon pokazuje kod QR (zakładka Kod QR albo kod mDowodu), „Kasa skanuje kod” otwiera w telefonie sprawdzanie twarzy przednim aparatem (bez aparatu: zdjęcie z mDowodu), potem porównanie ze zdjęciem z mDowodu; kasa dostaje tylko odpowiedź (pełnoletni, niepełnoletni albo nic), bez daty urodzenia i zdjęcia. Przełącznik „Twarz się nie zgadza” pokazuje odmowę i „Spróbuj ponownie”. Twarz nie jest naprawdę porównywana (wynik z przełącznika i daty urodzenia). Asystent: reguły `krk` i `age`. Portrety obu osób wygenerowane (fikcyjne). Teksty po ukraińsku i angielsku.
  - Zaświadczenie o niekaralności jak w Diia (витяг про несудимість, zrzuty z aplikacji): ekran powitalny przed pytaniami („Witaj, Zuzanno”, co trzeba podać, ile to trwa i ile kosztuje: elektroniczne 20 zł, papierowe 30 zł) z przyciskiem „Rozpocznij”; sprawa zaczyna się dopiero po nim (pole `intro` w sprawie, Dziś i ekran sprawy go nie pomijają). Cel zapytania z dziesięcioma celami, nowe pytanie o formę (elektroniczne w Dokumentach i na e-mail, papierowe w sądzie albo pocztą) i kwota z formy w skutku i na przycisku (`amount`, znacznik `{kwota}`). Papierowe nie dodaje karty do Dokumentów ani pisma do Skrzynki (`afterCaseIf`). Menu „⋯” w przebiegu każdej sprawy: Pytania i odpowiedzi (asystent o tę sprawę), Pomoc, Oceń usługę.
  - Poprawki po przejściu nowych ekranów: w planie asystenta („Mam już”) nie ma już opłaty ani miejsca odbioru, zanim wybierzesz formę (oba wiersze zależą od formy, więc mają „Zmień”; test pilnuje, że wiersze bez „Zmień” nie zależą od odpowiedzi). Cel na zaświadczeniu to cel wybrany we wniosku, a nie zawsze „praca z dziećmi”. Status karty „Podpisane elektronicznie” zamiast powtórzonego wyniku. Czas wszędzie „zwykle tego samego dnia”. Orzeczenie lekarskie (PDF) ma przycisk „Dodaj plik” i ikonę dokumentu zamiast twarzy. „Twarz się nie zgadza” bez aparatu pokazuje twarz innej osoby. Ekran powitalny po ukraińsku i angielsku wita imieniem (bez polskiego wołacza). Asystent i arkusz „Nowe” podają obie opłaty (20 i 30 zł). Dopisane brakujące tłumaczenia (podpowiedzi asystenta, źródła danych, etapy).
  - Gotowe zaświadczenie: ekran zakończonej sprawy mówi „Zaświadczenie gotowe” (tytuł karty stanu to teraz `deliveredLabel` każdej sprawy, a ostatni etap zakończonej sprawy jest odhaczony, nie „w toku”) i ma przyciski „Pokaż zaświadczenie” (karta w Dokumentach) i „Kopia PDF” (pole `result` w sprawie). Kopia PDF to nowy ekran `pdf`: podgląd strony jak „Informacja o osobie z Krajowego Rejestru Karnego” z e-KRK, po polsku, ze znakiem „WZÓR”; otwiera go też „Kopia PDF” na ekranie zaświadczenia. Tekst po zakończeniu zależy od formy (`deliveredNote` może być funkcją odpowiedzi). Bez prawdziwego pliku do pobrania.
  - Zaświadczenie z KRK to plik, nie dokument: zniknęła karta w Dokumentach (rodzaj `krk` i jego kod), a PDF otwiera się z zakończonej sprawy („Pokaż zaświadczenie (PDF)”) i z załącznika w piśmie z KRK (pole `attachment` w piśmie). Wynik sprawy opisuje pole `result` (`pdf` albo `number`, z warunkiem `when`). Profil kandydata na kierowcę kończy się numerem PKK do skopiowania, bez pliku, bo w rzeczywistości to tylko wpis w systemie kierowców. Gdy etap zmienia się przy otwartym ekranie sprawy (np. „Pokaż” w panelu), karta stanu wchodzi płynnie: znak, tytuł, tekst i wynik po kolei, kropka zmienionego etapu „wskakuje” (przy ograniczonym ruchu bez animacji).
  - **Wyciągi** w Usługach (wzór: „Витяги” w Diia), usługa `wyciagi` z własnym ekranem: „Gotowe” (pliki PDF osoby: wydane przed pokazem z pola `extracts` w danych osoby, zamówione w aplikacji z `extracts` w stanie osoby, gotowe zaświadczenie z KRK) i „Zamów”. Osiem wyciągów (`domain/extracts.ts`): zaświadczenie o zameldowaniu (17 zł), odpis skrócony aktu urodzenia i małżeństwa (22 zł), zaświadczenie o dochodach (17 zł), o niezaleganiu w podatkach (21 zł), o niezaleganiu w ZUS (bezpłatne), odpis z księgi wieczystej (20 zł), wyciąg z CEIDG (bezpłatny). Wyciąg jest tylko u osoby z danymi w rejestrach (pole `registry`: małżonek, nieruchomość, firma, dochód). Zamówienie krótko: dane z rejestrów, opłata, przytrzymanie (albo „Pobierz PDF”, gdy bezpłatny) i od razu PDF na wspólnym ekranie `pdf`. Asystent (reguła `extract`): lista gotowych wyciągów z przyciskami do PDF, „masz już…”, zamówienie z opłatą albo „nie widzę danych w rejestrach”.
  - **Wybrany wygląd Dziś, Usług i Skrzynki.** Na Dziś karta sprawy pochodzi z „Pierwszego planu”, a lista najbliższych terminów z „Rejestru”, z datą po lewej i linią przy nagłówku. W Usługach rubinowa karta „Dla Ciebie” stoi nad katalogiem. W Skrzynce „Do odpowiedzi” i treść pisma przesuwają się razem, odsłaniając „Archiwizuj” na całej wysokości karty. Gest, archiwizację i cofnięcie sprawdzono w Chrome przy szerokościach od 320 do 420 px.
