# Przekazanie do Codexa: prototyp „Sprawy na dziś” (stan na 20.11.2026)

Wklej ten plik jako pierwszą wiadomość w Codexie albo każ mu go przeczytać. Pisz do użytkownika po polsku.

## O projekcie

Klikalny prototyp przeprojektowanego mObywatela z asystentem AI. To zgłoszenie studentów KUL do konkursu mObywatel Challenge, termin 30.11.2026. Kod jest w `nasz_redesign/prototyp`: Vite 6, React 18, TypeScript strict i Vitest, bez backendu. Dane czterech fikcyjnych osób (Marta, Jan, Ewa, Kacper) są w `src/domain/personas/`, a sprawy w `src/domain/cases/`.

Dokumenty źródłowe:
- `nasz_redesign/projekt-prototypu.md`: co budujemy i jak ma działać.
- `nasz_redesign/tresci-person.md`: wszystkie teksty i dane.
- `nasz_redesign/plan-implementacji.md`: plan i dziennik zmian. Każdą większą zmianę dopisuj tam jako podpunkt na końcu, tak jak poprzednie wpisy.

## Gdzie jesteśmy

- Gałąź `ui-skill-test`. Ostatni commit `e3e0bc5` nie jest wypchnięty na origin. Drzewo jest czyste, poza nieśledzonym `.claude/`, które ma tak zostać.
- Testy: 272 przechodzą (38 plików). `tsc` i build są czyste.
- Ostatnia runda poprawek jest zrobiona i zacommitowana:
  - auto na karcie pojazdu bez szarej ramki i w kolorze (przezroczyste WebP w `src/assets/pojazdy/*.webp`, 480×360);
  - numer rejestracyjny jako wirtualna tablica: `src/ui/Plate.tsx` (`isPlate`, `Plate`), styl `.n-plate` w `components.css`;
  - czat w `src/screens/AssistantScreen.tsx`: odpowiedź dopisuje się słowo po słowie (`useStream`; czytnik ekranu dostaje od razu całość; przy ograniczonym ruchu bez animacji);
  - przyciski i podpowiedzi czatu wchodzą po dopisaniu odpowiedzi;
  - czat przewija się do samego dołu warstwy, a nad polem pisania jest mocniejsze przejście (28 px);
  - odstępy:
    - nagłówek nad kartą w `.n-pad`: 12 px;
    - tytuł arkusza do treści: około 16 px (`.sheet-head:not(.paged) .n-circ{margin-block:-6px}`);
    - `.sheet-body` gap: 16 px;
    - panel demonstracji na telefonie: tekst 20 px od krawędzi, sekcje co 28 px.

## Polecenia (z `nasz_redesign/prototyp`)

```bash
timeout 300 npx vitest run < /dev/null
timeout 120 npx tsc -b --noEmit
timeout 180 npm run build
npm run dev -- --port 5173 --strictPort
```

## Zasady, których pilnuj (ustalone z użytkownikiem)

**Git**
- W commitach i PR-ach nie dopisuj `Co-Authored-By`, podpisu asystenta ani „Generated with…”. Autorem jest tylko użytkownik.
- Nie rób `git push`, nie scalaj do `main` ani `prototyp` i niczego nie publikuj (także GitHub Pages) bez wyraźnej zgody. Użytkownik pushuje sam, przez GitHub Desktop.
- Rób mało commitów. Drobne poprawki UI łącz w jeden.
- `--amend` tylko wtedy, gdy commit nie jest na origin. Sprawdź to wcześniej: `git fetch` i `git branch -r --contains HEAD` (pusty wynik oznacza, że można).

**Czego nie ruszać**
- Nie zmieniaj niczego w `dokumentacja/`, `koncepcja_ze_strony_konkursu/` ani `materialy_zrodlowe/`. Czytać wolno.
- Nie kopiuj stamtąd grafik, zdjęć ani godła. Prototyp `koncepcja_ze_strony_konkursu/mobywatel-ai/mockup` to tylko inspiracja; CSS pisz własny.
- Zadanie 19 (PLLuM na żywo) zaczynaj tylko po wyraźnej zgodzie. Klucze API nigdy nie trafiają do repo ani do builda.

**Treść**
- Żadnych bezwzględnych dat terminów: daty są szablonami `{D+12}` z `fillTemplate`.
- Żadnych prawdziwych danych.
- Bez dopisków „Symulacja”, „przykładowy” czy „niczego nie potwierdza” w interfejsie (decyzja użytkownika z 21.11.2026): wiadomo, że to prototyp. Zaznaczają to tylko ekran O aplikacji i Panel demonstracji.

**Styl i wygląd**
- Styl to „urzędowo-żywy”: kierunek „Urzędowe szkło” z ruchem „Snap” (szczegóły w `src/styles/tokens.css`).
- Odrzucone: szeryfy, wygląd papieru i duże wielokolorowe kafle.
- Karty dokumentów mają wyglądać jak w obecnym mObywatelu: gradient w kolorze dokumentu, delikatne faliste linie, biały tytuł i znaczek w prawym górnym rogu.
- System odstępów:
  - tekst 20 px od krawędzi, karty 16 px;
  - nagłówek sekcji do karty: 12 px;
  - karta do kolejnego nagłówka: 34 px;
  - cele dotyku co najmniej 44 px.
- Odstępy mierz w przeglądarce (szerokość 375 px i 320 px), a nie na oko ze zrzutu. Użytkownik wyraźnie tego oczekuje: kilka razy wytknął, że poprawki nie były zweryfikowane pomiarem.
- Wytyczne do przeglądu UI są w `~/.claude/skills/ui-design-skill/` (`SKILL.md` i `references/patterns.md`). Możesz je czytać jako zwykłe pliki.
- Obrazy (np. ilustracje aut) generuje skrypt `~/.claude/skills/codex-image/scripts/codex_image.sh <katalog> <nazwa> <plik-z-promptem>`. Styl płaski, wektorowy, bez marek i bez logo.

**Po sprawdzaniu w przeglądarce przywróć stan pokazu**
- Ustaw: motyw Auto, język polski i osobę Marta.
- Jeśli ruszałeś sprawę którejś osoby, w Profil → Panel demonstracji wybierz ją i kliknij „Zacznij tę osobę od nowa” (to wraca do Dziś).

## Czego nie sprawdzono

- Tablica rejestracyjna w trybie ciemnym i wysokim kontraście oraz przy szerokości 320 px.
- Tempo dopisywania odpowiedzi na prawdziwym telefonie: było mierzone w ukrytym panelu przeglądarki, gdzie liczniki czasu mogą zwalniać.
- Czytnik ekranu (VoiceOver/TalkBack) w czacie podczas dopisywania.

## Możliwe dalsze kroki (nic nie zlecone, zapytaj użytkownika)

- Wypchnięcie `ui-skill-test` i ewentualne scalenie robi użytkownik.
- Ostatni przegląd całości przed terminem: dark mode, 320 px, tekst 200%.
- Zadanie 19 (PLLuM) tylko po zgodzie.
