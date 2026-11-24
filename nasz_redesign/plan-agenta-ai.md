# Agent AI w prototypie – plan wdrożenia

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Asystent staje się agentem: ma własny znak AI na każdym ekranie, prowadzi cztery sprawy z czatu do wysyłki przez kartę zgody, załatwia proste czynności i odzywa się na ekranach Dziś, pisma i dokumentu.

**Architecture:** Wiadomość czatu nie kopiuje sprawy, tylko na nią wskazuje (`agent: { caseId, kind, stepId? }`). Wszystko, co widać w dymku kroku i na karcie zgody, liczy się na bieżąco ze stanu sprawy (`personaState.cases`) i istniejących selektorów, a odpowiedzi idą tym samym `caseReducer` co na ekranie kroków. Kolejną wiadomość prowadzącą wylicza czysta funkcja `nextGuideMessage` w `src/assistant/guide.ts`. Dymek kroku osadza istniejące komponenty kroków (`StepView`) w ramie czatu, przez `StepFrameContext`.

**Tech Stack:** Vite 6, React 18, TypeScript strict, Vitest + Testing Library, zwykły CSS z tokenami.

**Spec:** [projekt-agenta-ai.md](projekt-agenta-ai.md) (zaakceptowany). Tło: [projekt-prototypu.md](projekt-prototypu.md).

## Global Constraints

- Katalog roboczy: `nasz_redesign/prototyp`. Sprawdzenie: `timeout 120 npx tsc -b --noEmit` i `timeout 300 npx vitest run < /dev/null` (wszystkie testy zielone; dziś 300).
- Każdy nowy napis interfejsu ma tłumaczenia `uk` i `en` w `src/i18n/dict/*.ts` z tymi samymi znacznikami `{…}` (pilnuje `i18n.test.ts`). Pytania i odpowiedzi spraw zostają po polsku z `lang="pl"`.
- Formy zależne od płci przez `persona.gender` / `byGender`. Daty w treściach tylko szablonami (`{D+18}`), nigdy na sztywno.
- Znak AI wyłącznie na rzeczach od AI. Gradient: `#2F3CED` → `#7C4DE8` → `#C04BD9` → `#1FA2E6`. Obrót obwódki ok. 6 s, stoi przy `prefers-reduced-motion: reduce`; w wysokim kontraście (`[data-contrast=on]`) pełna obwódka w kolorze tekstu zamiast gradientu; tryb ciemny przez `[data-theme=dark]`.
- Agent nie odpowiada za człowieka na żaden krok i nic nie wysyła ani nie płaci bez przytrzymania na karcie zgody.
- Bez napisów „Symulacja” / „przykładowy”. Bez godła i logotypów.
- Commity: jeden na etap (4 etapy), bez `Co-Authored-By` i bez „Generated with”, autorem jest tylko użytkownik. Nic nie wypychamy.

## Review Focus

1. Sprawa odpowiedziana na ekranie kroków, gdy w czacie wisi dymek tego kroku: dymek pokazuje się jako odpowiedziany, czat pyta o następny krok (test w Zadaniu 5).
2. Przeładowanie strony w środku rozmowy prowadzącej: po odczycie stanu czat wraca do tego samego kroku z aktywnym dymkiem (test w Zadaniach 4 i 5).
3. Włączony „Brak połączenia”: karta zgody pokazuje „nie wysłano” z ponowieniem, ponowienie po włączeniu sieci wysyła (test w Zadaniu 5).
4. Interfejs po angielsku lub ukraińsku: teksty agenta przetłumaczone, pytania spraw po polsku z `lang="pl"` (test w Zadaniu 5).
5. Zamknięcie asystenta w trakcie wysyłki (900 ms): sprawa zostaje w sprawdzeniu, po powrocie karta zgody jest znów aktywna (test w Zadaniu 5).

---

## Etap 1: znak AI i nowe wejścia

### Task 1 (Zadanie 1): tokeny, iskra i klasy znaku AI

**Files:**
- Modify: `src/domain/types.ts` (`IconName` + `'spark'`), `src/ui/IconSprite.tsx` (symbol iskry), `src/styles/tokens.css`, `src/styles/components.css`
- Test: `src/ui/ai.test.tsx` (nowy)

**Interfaces:**
- Produces: ikona `spark`; klasy CSS `.ai-ring` (obracająca się obwódka, na pole i przycisk) i `.ai-edge` (nieruchoma obwódka, na treści od AI); `.ai-who` (nagłówek „✦ Asystent” w treściach od AI); tokeny `--ai-grad`, `--ai-ink` (kolor nagłówka, fiolet `#6A3FE8` w jasnym).

- [ ] **Step 1: test** `renders spark icon`: `render(<><IconSprite /><Icon name="spark" /></>)`, oczekuj `container.querySelector('symbol#i-spark')` (lub nazwy, jaką sprite nadaje symbolom) i `<use>` wskazującego na nią.
- [ ] **Step 2:** uruchom `npx vitest run src/ui/ai.test.tsx` → FAIL (brak symbolu).
- [ ] **Step 3:** dodaj iskrę: ścieżki `M12 2c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8Z` i `M19 15c.25 2 1.3 3 3 3.2-1.7.3-2.75 1.3-3 3.3-.25-2-1.3-3-3-3.3 1.7-.2 2.75-1.2 3-3.2Z` (viewBox 24). Iskra w znaku AI wypełniona gradientem (`<linearGradient id="ai-grad">` w sprite), w kontraście `currentColor`.
- [ ] **Step 4:** CSS: `@property --ang` + `@keyframes ai-spin` (6 s, linear); `.ai-ring::before` maska z `conic-gradient(from var(--ang), …)`; `.ai-edge::before` maska z `--ai-grad`, 1.5 px; `@media (prefers-reduced-motion: reduce)` bez animacji; `[data-contrast=on]` obwódka `2px solid var(--n-ink)`; wartości ciemne pod `[data-theme=dark]`.
- [ ] **Step 5:** test zielony, `tsc` czysty.

### Task 2 (Zadanie 2): pole „Zapytaj o…”, przycisk na zakładkach, usunięcie starych wejść

**Files:**
- Create: `src/ui/AskBar.tsx`
- Modify: `src/shell/Shell.tsx` (renderuje pole), `src/ui/TabBar.tsx` (`.n-fab` → `ai-ring`, ikona `spark`), `src/screens/docParts.tsx` (usuń `onAsk` z `Shortcuts`), `src/screens/DocumentScreen.tsx`, `src/screens/FamilyCardScreen.tsx`, `src/screens/CaseScreen.tsx` (usuń wiersz „Zapytaj o tę sprawę”), `src/screens/ServiceScreen.tsx` (usuń „Zapytaj asystenta”), `src/screens/ServicesScreen.tsx` (przycisk przy braku wyników: ikona `spark`, klasa `ai-edge`), `src/styles/components.css`, `src/i18n/dict/screens.ts`
- Test: `src/shell/AskBar.test.tsx` (nowy); popraw `src/screens/Documents.test.tsx`, testy ekranu sprawy i usługi, które szukają starych wejść

**Interfaces:**
- Produces: `askTarget(screen: Screen, persona: Persona, t: T): { label: string; context: AssistantContext } | null` w `src/ui/AskBar.tsx`; `AskBar({ label, onOpen }: { label: string; onOpen: () => void })`.

- [ ] **Step 1: testy** w `AskBar.test.tsx`:
  - `askTarget({ name: 'document', documentId: 'mdowod' }, …)` → `{ label: 'Zapytaj o mDowód…', context: { documentId: 'mdowod' } }`;
  - `case` → `'Zapytaj o tę sprawę…'`, `{ caseId }`; `vehicleHistory` → `'Zapytaj o historię pojazdu…'`, `{ documentId }`; `service` → `'Zapytaj o tę usługę…'`, `{ serviceId }`;
  - `flow`, `assistant`, `inbox`, `about`, `demo` → `null`;
  - Shell, Jan, Dokumenty → mDowód → „Szczegóły”: przycisk o nazwie `Zapytaj o mDowód…` jest widoczny; klik otwiera asystenta z pastylką „Pytasz o: mDowód”;
  - na Dziś nie ma pola, a przycisk „Asystent” ma klasę `ai-ring`;
  - na karcie mDowodu nie ma przycisku `Zapytaj` w rzędzie skrótów (`.n-short`).
- [ ] **Step 2:** uruchom → FAIL.
- [ ] **Step 3:** zaimplementuj `askTarget` i `AskBar` (przycisk z klasą `ask-bar ai-ring`, ikona `spark`, tekst `label`). Shell renderuje `AskBar` poza `<main>`, gdy `askTarget(top)` nie jest `null` i nie ma nakładki asystenta; `onOpen` → `push({ name: 'assistant', context })`. Klasa `.app.has-ask` daje `.app-body` dolny odstęp i dolne wygaszenie treści, jak `has-tabs`. Pole ma `z-index` paska zakładek (20): pod paskiem stanu (25), komunikatami (40) i arkuszami (60); przy otwartym arkuszu jest `inert`, jak `tabs-slot`.
- [ ] **Step 4:** usuń stare wejścia z plików wyżej. Popraw testy, które ich szukały, tak by sprawdzały pole „Zapytaj o…”.
- [ ] **Step 5:** pełne `vitest` + `tsc` zielone. Podgląd w przeglądarce (mobile, jasny i ciemny): pole na mDowodzie, KDR, sprawie, historii pojazdu; przycisk z obwódką na Dziś.
- [ ] **Step 6: commit etapu 1**

```bash
git add nasz_redesign/prototyp
git commit -m "Znak AI: obwódka i iskra, pole „Zapytaj o…” na ekranach szczegółów, przycisk asystenta z obwódką; bez kółka „Zapytaj” i starych wejść"
```

## Etap 2: sprawy z czatu

### Task 3 (Zadanie 3): czysta logika prowadzenia (`guide.ts`)

**Files:**
- Create: `src/assistant/guide.ts`, `src/assistant/guide.test.ts`
- Modify: `src/assistant/types.ts`, `src/state/types.ts`

**Interfaces:**
- Produces (w `src/assistant/types.ts`):
  ```ts
  export type AgentRef =
    | { kind: 'intro'; caseId: string }
    | { kind: 'step'; caseId: string; stepId: string }
    | { kind: 'consent'; caseId: string }
    /** dymek człowieka z odpowiedzią na krok: nie idzie do dostawcy odpowiedzi */
    | { kind: 'answer'; caseId: string; stepId: string }
    /** „Zapisałem szkic…” po odłożeniu kroku: prowadzenie stoi do następnej wiadomości człowieka albo `start` */
    | { kind: 'paused'; caseId: string }
    | { kind: 'payment'; itemId: string };
  ```
  `AssistantReply.agent?: AgentRef`; `ChatMessage.agent?: AgentRef` (w `src/state/types.ts`). `AssistantInput` dostaje `paid: string[]` (Zadanie 7 tego potrzebuje; tu tylko typ i przekazanie z `AssistantScreen`).
- Produces (w `src/assistant/guide.ts`):
  - `guideIntro(def: CaseDef, state: CaseState, persona: Persona, now: Date, lang: Lang): string` – tekst z listą ✓ (wiersze `reviewRows` bez `editStepId`, np. „✓ Imię, nazwisko i adres z mDowodu”) i ○ (pytania kroków bez odpowiedzi, `fillTemplate(step.question)`).
  - `guideCaseId(chat: ChatMessage[]): string | undefined` – `caseId` ostatniej wiadomości z `agent` typu `intro|step|consent|answer|paused`.
  - `isGuideAnswer(m: ChatMessage): boolean` – `m.agent?.kind === 'answer'`. Takie wiadomości pomija efekt dostawcy, `waiting`, `askedTexts`/`followUps` w `AssistantScreen`.
  - `activeGuideId(chat: ChatMessage[], caseId: string): string | undefined` – id najnowszej wiadomości `step` albo `consent` tej sprawy. Tylko ona może być aktywna (dwa dymki tego samego kroku po „Zmień” albo po pytaniu w trakcie: aktywny jest tylko nowszy).
  - `nextGuideMessage(def: CaseDef, state: CaseState, chat: ChatMessage[], now: Date, lang: Lang): { id: string; text: string; agent: AgentRef } | null` – zwraca dymek dla bieżącego kroku (`def.steps[state.stepIndex]`, tekst = pytanie) albo kartę zgody (gdy `isReview(def, state)`, tekst „Gotowe do wysłania: {tytuł}”), a `null`, gdy: najnowsza wiadomość prowadząca tej sprawy już na to wskazuje; ostatnia wiadomość jest od człowieka i nie jest `answer` (czeka na dostawcę); ostatnia wiadomość prowadząca to `paused` i po niej nie ma wiadomości człowieka; sprawa jest `new`, `exited`, `sent` lub `delivered`. `id` jest deterministyczne: `guide:${caseId}:${stepId|'consent'}:${state.log.length}:${liczba odpowiedzi}`.

- [ ] **Step 1: testy** w `guide.test.ts`, dla każdej z czterech spraw (`ewa-dowod`, `jan-vat`, `kacper-mandat`, `marta-us`):
  - `guideIntro` po starcie zawiera „✓” dla każdego wiersza `review` bez `editStepId` i „○” dla każdego kroku;
  - `nextGuideMessage` po `start` → `{ agent: { kind: 'step', stepId: def.steps[0].id } }`;
  - po wiadomości z tym krokiem jako ostatniej → `null`;
  - po odpowiedzi na krok 1 (przez `caseReducer` i `happyAnswer`) → krok 2;
  - po odpowiedziach na wszystkie kroki → `{ kind: 'consent' }`;
  - po `edit` kroku 2 ze sprawdzenia → znów krok 2; po odpowiedzi → znów `consent`;
  - status `sent` → `null`;
  - ostatnia wiadomość człowieka z `agent.kind === 'answer'` → następny krok (nie `null`); zwykła wiadomość człowieka → `null`;
  - po `paused` → `null`; po `paused` i wiadomości człowieka, a potem odpowiedzi dostawcy → znów bieżący krok;
  - dwa razy ten sam stan → to samo `id`;
  - `activeGuideId` po dwóch dymkach tego samego kroku → id nowszego;
  - `guideCaseId([])` → `undefined`; po `intro` i zwykłej odpowiedzi bez `agent` → dalej `caseId` sprawy.
- [ ] **Step 2:** FAIL. **Step 3:** zaimplementuj. **Step 4:** PASS + `tsc`.

### Task 4 (Zadanie 4): zapis nowych wiadomości i stan „zapłacone”

**Files:**
- Modify: `src/state/persistence.ts` (`readChat`, `readPersona`), `src/state/types.ts` (`PersonaState.paid: string[]`, akcja `{ type: 'payItem'; itemId: string }`), `src/state/appReducer.ts` (`initialPersonaState` z `paid: []`, obsługa `payItem`, reset osoby czyści; `chatAppend` pomija wiadomość o `id`, które już jest w czacie – chroni przed podwójnym dopisaniem w `StrictMode`)
- Test: `src/state/persistence.test.ts`, `src/state/appReducer.test.ts`

- [ ] **Step 1: testy:** zapis i odczyt czatu z wiadomościami `agent` każdego rodzaju zwraca je bez zmian; wiadomość z `agent: { kind: 'step' }` bez `stepId` albo z nieznanym `kind` odpada; stary zapis bez `paid` daje `paid: []`; `payItem` dopisuje raz; `resetPersona` czyści `paid`; `chatAppend` dwa razy z tym samym `id` → jedna wiadomość.
- [ ] **Step 2:** FAIL. **Step 3:** w `readChat` dopuść `agent`, gdy jest obiektem z poprawnym `kind` i polami (`str`); wiadomości muszą mieć niepusty `text`. **Step 4:** PASS.

### Task 5 (Zadanie 5): rozmowa prowadząca i karta zgody w asystencie

**Files:**
- Create: `src/ui/ConsentCard.tsx`, `src/screens/chat/GuideMessage.tsx`
- Modify: `src/screens/FlowScreen.tsx` (wyeksportuj `StepView`), `src/screens/AssistantScreen.tsx`, `src/state/types.ts` (`Screen` asystenta + `start?: string`), `src/styles/screens.css`, `src/i18n/dict/screens.ts`
- Test: `src/screens/AssistantGuide.test.tsx` (nowy)

**Interfaces:**
- Consumes: `AgentRef`, `nextGuideMessage`, `guideIntro`, `guideCaseId` (Zadanie 3); `ChatMessage.agent` (Zadanie 4); `useSubmitCase`, `useCase`, `reviewRows`, `isReview`; `StepView`, `StepFrameContext`; `HoldButton`.
- Produces:
  - `ConsentCard({ title, to, rows, holdLabel, confirmLabel, note, status, onConfirm, onEdit }: { title: string; to: string; rows: { label: string; source: string; value: string; editable: boolean }[]; holdLabel: string; confirmLabel: string; note?: string; status?: ReactNode; onConfirm: () => void; onEdit?: (rowIndex: number) => void })` – karta „✦ Gotowe do wysłania” z klasą `ai-edge`; Zadanie 7 używa jej do płatności.
  - `{ name: 'assistant'; context?: AssistantContext; ask?: string; start?: string }`.

Zachowanie (wiąże implementację):
- `start: caseId` przy wejściu (raz, pilnowane `useRef` jak dzisiejsze `asked`, bo `main.tsx` ma `StrictMode`): gdy sprawa `new` → `case start`; gdy `exited` → `case reopen`; potem jedna wiadomość asystenta `{ text: guideIntro(…), agent: { kind: 'intro', caseId } }`. Bez dymka człowieka. Rozmowa dopisuje się do istniejącej historii osoby.
- Efekt po każdej zmianie czatu lub stanu sprawy `guideCaseId(chat)`: `nextGuideMessage` ≠ `null` → `chatAppend` z jego `id`.
- Efekt dostawcy, `waiting` („Myślę…”) i podpowiedzi pomijają wiadomości `isGuideAnswer`.
- `GuideMessage` dla `step`: aktywny tylko, gdy jego id to `activeGuideId(chat, caseId)`, `stepId === def.steps[state.stepIndex]?.id` i status `draft`; wtedy osadza `StepView` w `StepFrameContext` z `head`, `links`, `foot` = `null`, w kontenerze `.chat-step` (bez `.grow`, przyciski w wierszu). Odpowiedź → `case answer` + dymek człowieka z `agent: { kind: 'answer', caseId, stepId }` i tekstem odpowiedzi (wybrana opcja, nazwa pliku, „Tak”/„Nie”, „Zostawiam szkic”/„Poprawiony tekst”, liczba załączników). Nieaktywny → sam tekst pytania.
- `onDefer` w czacie (opcja „Nie wiem, muszę sprawdzić” w `jan-vat`) → `case saveAndExit` bez `pending` i wiadomość asystenta „Zapisałem szkic. Wróć, gdy sprawdzisz fakturę.” z `agent: { kind: 'paused', caseId }`.
- `GuideMessage` dla `consent`: `ConsentCard` z `reviewRows`; „Zmień” → `case edit` kroku; `onConfirm` → `useSubmitCase(caseId).submit`. `status` ze stanu sprawy: w trakcie wysyłki „Wysyłam…”; `sent` → tytuł `def.sentTitle`, numer `reference` i przycisk „Otwórz sprawę”; `notSent` → komunikat i „Wyślij ponownie”; `unknown` → „Sprawdź status” (`check`). Karta jest aktywna tylko, gdy jej id to `activeGuideId(chat, caseId)`.
- Usunięcie pastylki kontekstu nie przerywa prowadzenia (`caseId` z wiadomości). „Nowa” czyści czat i kończy prowadzenie; stan sprawy zostaje.

- [ ] **Step 1: testy** (Shell, `renderWithApp`):
  - Ewa: push `assistant` z `start: 'ewa-dowod'` → wiadomość z „✓” i „○”, potem dymek pierwszego kroku; przejście wszystkich kroków w czacie (pomocnik jak `answerAllStepsHappyPath`, ale w czacie) → karta „Gotowe do wysłania” z wierszami i źródłami; `holdConfirm()` → po `SEND_DELAY_MS` w czacie numer sprawy; na ekranie sprawy status „wysłane”;
  - to samo dla `jan-vat`, `kacper-mandat`, `marta-us` (pętla po sprawach);
  - Review Focus 1: `storageWithDraft` z 1 odpowiedzią, start z czatu (dymek kroku 2), odpowiedź na kroku 2 na ekranie `flow`, powrót do czatu → dymek kroku 2 nieaktywny, jest dymek kroku 3;
  - Review Focus 2: odpowiedź na krok 1 w czacie, ponowny render z tego samego `storage` → aktywny dymek kroku 2;
  - Review Focus 3: `setSettingForTest('simulateOffline', true)`, przytrzymanie → „Wyślij ponownie”; wyłączenie, ponowienie → wysłane;
  - Review Focus 4: `setLangForTest('en')` → intro po angielsku, pytanie kroku z `lang="pl"`;
  - Review Focus 5: przytrzymanie, zamknięcie asystenta przed upływem `SEND_DELAY_MS`, ponowne otwarcie → sprawa w sprawdzeniu, karta aktywna;
  - po każdej odpowiedzi w czacie nie pojawia się „Na to pytanie nie mam przygotowanej odpowiedzi” ani „Myślę…”;
  - „Zmień” przy wierszu z `editStepId` → dymek tego kroku i w logu dokładnie jedna aktywna grupa wyboru; po odpowiedzi znów jedna aktywna karta;
  - pytanie wpisane w trakcie (np. „Co to za sprawa?”) → odpowiedź dostawcy, potem znów dymek bieżącego kroku, w logu jedna aktywna grupa;
  - Jan, „Nie wiem, muszę sprawdzić” → „Zapisałem szkic…”, bez ponownego dymka tego kroku; po „Dokończ z asystentem” krok wraca;
  - odpowiedź „Nie” na krok `confirm` → sprawa `exited`, w czacie tekst `exit` kroku.
- [ ] **Step 2:** FAIL. **Step 3:** zaimplementuj. **Step 4:** pełne `vitest` + `tsc`.

### Task 6 (Zadanie 6): start sprawy słowami i przyciski „Załatw z asystentem”

**Files:**
- Modify: `src/domain/types.ts` (`CaseDef.intents: string[]` – frazy po `normalize`), `src/domain/cases/*.ts` (frazy), `src/assistant/rules.ts` (reguła `case-start` przed `case-what`), `src/assistant/scripted.ts` (odpowiedź z `agent: { kind: 'intro', caseId }` i tekstem `guideIntro`), `src/screens/AssistantScreen.tsx` (dla odpowiedzi z `agent.kind === 'intro'` wykonaj `start`/`reopen` sprawy przed dopisaniem), `src/screens/TodayScreen.tsx`, `src/screens/CaseScreen.tsx`, `src/screens/sheets/LetterSheet.tsx`, `src/assistant/rules.ts` (podpowiedzi), persony (`assistantSuggestions` z jednym zdaniem startu)
- Test: `src/assistant/scripted.test.ts`, `src/screens/Today.test.tsx` (lub obecny test Dziś), test ekranu sprawy, test pisma

Frazy (`intents`): Ewa `['nowy dowod', 'wyrobic dowod', 'wymienic dowod']`; Kacper `['zaplac mandat', 'oplac mandat', 'przyjmij mandat']`; Jan `['odpowiedz urzedowi', 'wyjasnij fakture', 'odpowiedz na pismo']`; Marta: odpowiednik „odpowiedz urzędowi” dla jej sprawy (z `marta-us.ts`).

Przyciski (decyzja 6 w projekcie): `heroAction` `start` → główny „Załatw z asystentem” (`push assistant { start: caseId }`) i drugi, cichy „Wypełnię sam” (`push flow`); `resume` → „Dokończ z asystentem” i „Dokończ sam”; `check`/`details` bez zmian. To samo na ekranie sprawy i w piśmie (zamiast „Przejdź do sprawy”, gdy sprawa nie jest wysłana).

- [ ] **Step 1: testy:** „Muszę wyrobić nowy dowód” u Ewy → reguła `case-start`, odpowiedź z `agent.kind === 'intro'`; „Jak zapłacić mandat?” u Kacpra zostaje `case-how`; fraza sprawy innej osoby → nie `case-start`; Dziś Jana: przyciski „Załatw z asystentem” i „Wypełnię sam”, pierwszy otwiera asystenta z dymkiem pierwszego kroku, drugi ekran kroków; po jednej odpowiedzi „Dokończ z asystentem”; pismo Jana: oba przyciski. Popraw dotychczasowe testy szukające „Zacznij” i „Przejdź do sprawy”.
- [ ] **Step 2:** FAIL. **Step 3:** zaimplementuj. **Step 4:** pełne `vitest` + `tsc`; podgląd: Ewa od Dziś do wysłania w czacie (mobile, jasny i ciemny).
- [ ] **Step 5:** popraw `projekt-prototypu.md`, sekcja „Asystent”: zamiast „Asystent sam nic nie wysyła i nie potwierdza” – wysyła po wyraźnej zgodzie na karcie zgody w czacie; wysyłka trafia do historii sprawy jak z ekranu.
- [ ] **Step 6: commit etapu 2**

```bash
git add nasz_redesign/prototyp nasz_redesign/projekt-prototypu.md
git commit -m "Agent prowadzi sprawy w czacie: pytania jako dymki z krokami sprawy, karta zgody z przytrzymaniem, start słowami i przyciskiem „Załatw z asystentem”"
```

## Etap 3: proste czynności

### Task 7 (Zadanie 7): kod QR i opłata składki ZUS z czatu

**Files:**
- Modify: `src/assistant/types.ts` (`AssistantAction` + `{ kind: 'openQr'; documentId: string; label: string }`), `src/assistant/rules.ts` (reguły `qr` i `zus-pay` przed `zus`), `src/assistant/scripted.ts`, `src/screens/AssistantScreen.tsx` (`openQr` → arkusz `documentQr`), `src/screens/chat/GuideMessage.tsx` (`payment`), `src/screens/TodayScreen.tsx` (pozycje z `paid` znikają), `src/i18n/dict/*.ts`
- Test: `src/assistant/scripted.test.ts`, `src/screens/AssistantGuide.test.tsx`

- [ ] **Step 1: testy:**
  - „Pokaż kod QR dowodu” → akcja `openQr` z `documentId: 'mdowod'`; klik otwiera arkusz „Kod QR”;
  - „Sprawdź OC Transportera” (Jan) → odpowiedź z „VW Transporter” i źródłem UFG (istniejąca reguła `oc`; test pilnuje frazy);
  - Jan: „Zapłać składkę ZUS” → `agent: { kind: 'payment', itemId }` i karta zgody: kwota `1 926,76 zł`, odbiorca „Zakład Ubezpieczeń Społecznych”, tytuł z pozycji, płatność „przelew natychmiastowy z Twojego banku”, przycisk „Przytrzymaj, aby zapłacić”; `holdConfirm()` → „Zapłacone” w karcie, pozycja znika z Dziś; potem „Ile mam zapłacić ZUS?” → „Składki są zapłacone.”;
  - u osoby bez pozycji ZUS „Zapłać ZUS” → odpowiedź bez karty.
- [ ] **Step 2:** FAIL. **Step 3:** zaimplementuj (`ConsentCard` z Zadania 5, `dispatch({ type: 'payItem' })` po `SEND_DELAY_MS`). Reguły `zus` i `zus-pay` czytają `input.paid`: zapłacona pozycja daje „Składki są zapłacone.” bez karty. Karta płatności jest nieaktywna (pokazuje „Zapłacone”), gdy jej `itemId` jest w `paid`. **Step 4:** pełne `vitest` + `tsc`.
- [ ] **Step 5: commit etapu 3**

```bash
git add nasz_redesign/prototyp
git commit -m "Proste czynności w czacie: kod QR dokumentu, OC, opłata składki ZUS przez kartę zgody"
```

## Etap 4: agent na ekranach

### Task 8 (Zadanie 8): linijka agenta na Dziś, streszczenie pisma, notatka na dokumencie

**Files:**
- Modify: `src/domain/types.ts` (`CaseDef.agentHas: string`, `Letter.agentSummary?: string`, `DocumentDef.agentNote?: string`), `src/domain/cases/*.ts`, `src/domain/personas/*.ts`, `src/assistant/guide.ts` (`heroAgentLine`), `src/screens/TodayScreen.tsx`, `src/screens/sheets/LetterSheet.tsx`, `src/screens/DocumentScreen.tsx`, `src/i18n/dict/*.ts`
- Test: `src/assistant/guide.test.ts`, testy Dziś, pisma i dokumentu

**Interfaces:**
- Produces: `heroAgentLine(def: CaseDef, state: CaseState, lang: Lang): string | null` – przed startem i w toku: „Agent ma {agentHas}. {Zostało N pytanie/pytania/pytań}.” (`plural`); po wysłaniu `null`.

Treści (do dopisania w danych, w tonie przykładów): `agentHas` – Jan „fakturę FV 114/2026 i szkic wyjaśnienia”, Ewa „Twoje dane z mDowodu”, Kacper „dane mandatu z CEPiK”, Marta (odpowiednik z jej sprawy); `agentSummary` dla każdego pisma ze sprawą: co to znaczy i co zrobić, 1–2 zdania; `agentNote` tylko tam, gdzie jest coś do powiedzenia (np. mDowód Ewy: traci ważność; mDowód Jana: „Dowód jest ważny jeszcze ponad 3 lata. Przypomnę Ci pół roku przed terminem.” z datą przez szablon).

- [ ] **Step 1: testy:** `heroAgentLine` dla Jana przed startem → „Agent ma fakturę FV 114/2026 i szkic wyjaśnienia. Zostały 4 pytania.” (Jan ma 4 kroki); po 1 odpowiedzi liczba spada; po wysłaniu `null`; Dziś Jana pokazuje linijkę w elemencie z klasą `ai-edge`; pismo Jana pokazuje streszczenie nad treścią; mDowód Jana pokazuje notatkę, mPrawo jazdy bez notatki nie pokazuje nic; po angielsku linijka przetłumaczona.
- [ ] **Step 2:** FAIL. **Step 3:** zaimplementuj. **Step 4:** pełne `vitest` + `tsc`; podgląd wszystkich czterech osób na Dziś (mobile, jasny i ciemny, wysoki kontrast).
- [ ] **Step 5: commit etapu 4**

```bash
git add nasz_redesign/prototyp
git commit -m "Agent na ekranach: linijka na Dziś, streszczenie pisma i notatka na dokumencie, w znaku AI"
```
