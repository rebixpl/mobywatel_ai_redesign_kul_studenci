# Zadanie dla Astry: audyt UI prototypu „Sprawy na dziś" i 3–4 propozycje zmian

Pracujesz w worktree `.worktrees/astra-audyt-ui` na gałęzi `astra/audyt-ui`. Główny checkout (`main`) i serwer na porcie 5180 to praca zespołu: nie ruszaj ich.

## Kontekst

Prototyp `nasz_redesign/prototyp` (React 18 + Vite + TypeScript) to klikalna koncepcja konkursowa studentów KUL na mObywatel Challenge. Pokazuje, jak mObywatel z asystentem prowadzi osobę przez jedną urzędową sprawę: ekran „Dziś" → kilka pytań → sprawdzenie → wysłanie → śledzenie statusu. Najpierw przeczytaj `nasz_redesign/prototyp/README.md`, `nasz_redesign/projekt-prototypu.md` i `nasz_redesign/tresci-person.md`.

- Prototyp działa już pod **http://localhost:5181** (Vite z HMR z tego worktree, więc twoje zmiany widać od razu). Nie startuj drugiego serwera. Jeśli ten nie odpowiada, napisz o tym i dopiero wtedy uruchom `npm run dev -- --port 5181 --strictPort` w `nasz_redesign/prototyp`.
- Osoby w pokazie przełączasz w panelu demonstracji obok telefonu albo adresem `?osoba=marta|jan|ewa|kacper|zuzanna|bartek`. Postęp zapisuje się w localStorage, a „Zacznij tę osobę od nowa" go czyści.
- Panel demonstracji ma też tryb offline, potwierdzenie odbioru przez urząd, wysoki kontrast i większy tekst. Przetestuj je wszystkie.
- Komponenty UI leżą w `src/ui`, ekrany w `src/screens`, ramka i nawigacja w `src/shell`, tokeny w `src/styles/tokens.css`.
- Oficjalne komponenty mObywatela (Android/iOS) są w `materialy_zrodlowe/fajfer-mObywatel`. Redesign ma wyglądać jak mObywatel, a nie jak obca apka, więc porównuj z nimi kolory, typografię, wiersze, przyciski i odznaki statusu.
- Wcześniejsze warianty karty „Dziś" są w `nasz_redesign/warianty-karty-dzis` (briefy i HTML). Nie dubluj tamtej pracy, chyba że znajdziesz w obecnej karcie realny problem.

## Metoda: skill `ui-design-skill`

Pracuj według `/home/jurkowski/.claude/skills/ui-design-skill/SKILL.md`. Przeczytaj go w całości, a przed oceną także `references/patterns.md` i `references/product.md` (onboarding, zaufanie, ton i sekcja 8 o aplikacjach „vibe coded"). Przy animacjach czytaj `references/motion.md`, a przy kierunkach wizualnych `references/styles.md`. Jesteś w trybie „Web app": przeglądarka (browser use) i `scripts/probe.js` uruchamiany w konsoli strony. Skryptów adb (`measure.py`, `crawl.py`, `rec.sh`) tu nie używaj.

## Krok 1: przeklikaj i przemagluj cały prototyp

Głęboko, nie szeroko. Przejdź każdą osobę od ekranu „Dziś" aż do wysłania i statusu po wysyłce. Do tego:

- zakładki i ekrany: Dziś, Dokumenty (każdy rodzaj dokumentu, PDF, QR, wyciągi, historia pojazdu, karta rodziny), Usługi, Skrzynka, asystent (czat, głos, przewodnik), ustawienia/profil, „O aplikacji", ekran wyjścia, sprawdzenie wieku;
- stany: pusty, ładowanie, błąd, offline, wysyłanie, wysłane, odebrane przez urząd, termin blisko i po terminie;
- arkusze (sheets), swipe rows, hold-to-confirm, Face ID, kopiowanie, cofanie;
- jasny i ciemny motyw, wysoki kontrast, większy tekst (i zoom przeglądarki 200%), szerokość 360/375 px oraz desktop z panelem;
- klawiatura: Tab, Shift+Tab, Enter, Escape, kolejność i widoczność focusu, pułapki focusu w arkuszach;
- treść: polszczyzna i prosty język urzędowy, długość etykiet, spójność nazw (ta sama rzecz ma wszędzie tę samą nazwę, ikonę i kolor), czy coś obiecuje więcej, niż prototyp robi.

Mierz, nie zgaduj: `probe.js`, DevTools i computed styles dają marginesy, odstępy, wysokości celów dotyku, kontrast i czasy przejść. Zrzuty ekranu zapisuj do `nasz_redesign/audyt-ui-astra/zrzuty/` (nazwy w rodzaju `marta-dzis-ciemny.png`).

Patrz, nie działaj „na serio": to symulacja, ale nie zmieniaj niczego poza tym worktree i nie wysyłaj nic na zewnątrz.

## Krok 2: raport

Zapisz `nasz_redesign/audyt-ui-astra/RAPORT.md` po polsku, w formacie z kroku 3 skilla: werdykt w 2 zdaniach, co już działa (max 3 linijki), tabela znalezisk `# | gdzie (plik:linia lub ekran) | problem (zmierzony) | poprawka (wartość) | reguła | waga 🔴🟠🟡`, top 3 oraz czego nie sprawdziłaś. Zgłaszaj tylko prawdziwe problemy, bez lania wody.

Ponad checklistę skilla sprawdź szczególnie:

- **Dostępność (WCAG 2.1 AA):** apka publiczna musi ją spełniać z mocy prawa, więc liczy się kontrast, etykiety przycisków-ikon, nazwy dla czytnika, cele ≥ 44 px i informacja nie tylko kolorem.
- **Zaufanie i AI:** czy zawsze widać, co zrobił asystent, a co osoba; skąd asystent wziął dane; co jeszcze nie zostało wysłane; i czy da się wszystko sprawdzić i poprawić przed wysłaniem.
- **Hierarchia ekranu „Dziś":** czy największy element prowadzi do czegoś, co da się zrobić teraz.
- **Spójność z mObywatelem** (patrz wyżej).
- **Spójność komponentów:** policz warianty przycisków, kart, pigułek i nagłówków (reguły 181–188 i 206).

## Krok 3: 3–4 konkretne propozycje (przykłady)

Z raportu wybierz 3–4 zmiany, które najbardziej poprawią prototyp przy rozsądnym nakładzie pracy. Mieszaj rodzaje: na przykład jedna naprawa błędu/dostępności, jedna poprawa hierarchii lub układu ekranu, jedna o spójności systemu (tokeny, komponent) i jedna „wow", ale uzasadniona.

Dla każdej propozycji:

1. Folder `nasz_redesign/audyt-ui-astra/propozycja-N-krotka-nazwa/` z `README.md`: problem (zrzut „przed" + zmierzone wartości), 2–3 warianty z wartościami, rekomendacja i uzasadnienie (reguła ze skilla), ryzyko.
2. Podgląd wariantów zrobiony `scripts/preview.py SPEC.json OUT.html` (zacznij od `scripts/examples/`), z prawdziwą treścią i kolorami prototypu. Wariant A to „Teraz" (zmierzony obecny stan). Nazywaj warianty stylem i wartościami (Quiet Tool, Snap…), a nie nazwami innych aplikacji.
3. Wdrożenie rekomendowanego wariantu w prototypie jako **osobny commit** na `astra/audyt-ui` (jeden commit na propozycję, opis po polsku). Wspólne wartości trafiają do tokenów, bez magicznych liczb. Zmiana ma być mała i odwracalna, bez ruszania logiki domeny (`src/domain`, `src/state`), chyba że propozycja dotyczy właśnie tego.
4. Zrzut „po" obok „przed" w tym samym folderze, z wartościami („wiersz 40 → 48 px", „kontrast 3.1 → 4.8:1"), sprawdzony w jasnym i ciemnym motywie, przy większym tekście i na 375 px.

Nie przeprowadzaj „grillowania" z kroku 4 skilla, bo nikt nie odpowie na bieżąco. Pytania, które powinien rozstrzygnąć zespół, wpisz do `RAPORT.md` w sekcji „Do decyzji zespołu" w formacie ❓ z kroku 4 i z twoją rekomendacją.

## Zasady

- Po każdej propozycji uruchom w `nasz_redesign/prototyp` `npm run test -- --run` i `npm run build`. Jeśli test sprawdza tekst lub strukturę, którą świadomie zmieniłaś, popraw test i napisz o tym w commicie. Nie wyłączaj testów.
- Nie pushuj, nie twórz PR i nie mergeuj. Commity zostają lokalnie na `astra/audyt-ui`; zespół je przejrzy.
- Raport, foldery propozycji i zrzuty też commitujesz (osobny commit „Audyt UI: raport"). Ten plik PROMPT.md commitujesz razem z raportem.
- Pisz po polsku, prosto i konkretnie: zdania twierdzące, bez marketingu.
- Na końcu podsumuj w terminalu: listę commitów, ścieżki do raportu i propozycji, top 3 oraz czego nie sprawdziłaś.
