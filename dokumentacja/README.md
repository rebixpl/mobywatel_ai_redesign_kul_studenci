# Research redesignu mObywatela z AI

Stan: **17 listopada 2026**, Europe/Warsaw. Materiał roboczy zespołu KUL. To analiza źródeł, kodu i lokalnej demonstracji, nie badanie użytkowników ani audyt produkcyjnego mObywatela.

## Najważniejsze ustalenia

1. **Warto projektować kompletną sprawę, z kontrolą danych i wiarygodnym statusem.** W demonstracji mocne są karty potwierdzeń i propozycje kolejnych kroków. Największe luki dotyczą spójności osoby, dat i skutków anulowania — [ocena UX](04-ocena-ux.md).
2. **Pobrany prototyp został uruchomiony i przeklikany lokalnie.** Sprawdzono cztery osoby, pięć układów dokumentów, główne rodziny scenariuszy, potwierdzanie/anulowanie, szczegóły dokumentów i stronę wypożyczalni. Dokładny zakres oraz niewykonane warianty: [dziennik przejścia](02-przejscie-prototypu.md). Tryb live, prawdziwy głos i skanowanie dwoma urządzeniami pozostają poza testem wykonawczym.
3. **Repozytorium fajfer to fragment systemu projektowego**, nie gotowa aplikacja lub emulator: 192 pliki Kotlin, 102 Swift, brak kompletnej konfiguracji budowania. Zawiera także komponenty czatu ze źródłami i oceną odpowiedzi — [audyt GitHuba](05-repo-fajfer.md).
4. **Oficjalny mObywatel ma już Wirtualnego asystenta PLLuM.** Komunikat MC opisuje pomoc informacyjną, bez dostępu do indywidualnych rejestrów. Wykonywanie spraw w rozmowie jest więc projektowaną możliwością naszej koncepcji — [research użytkowników i usług](06-uzytkownicy-i-inspiracje.md).
5. **Wnioski o użytkownikach są hipotezami.** Przygotowano pięć protoperson i siedem scenariuszy badań. Nie przypisujemy seniorom czy studentom jednakowych kompetencji.

## Dokumenty

| Plik | Zawartość |
|---|---|
| [01 — Konkurs i Q&A](01-konkurs-i-qa.md) | Wszystkie pytania, wymagania zgłoszenia, źródła i niewiadome |
| [02 — Przejście prototypu](02-przejscie-prototypu.md) | Środowisko, ścieżki, wyniki, dowody, zakres pokrycia |
| [03 — Architektura](03-architektura-prototypu.md) | Pełny katalog kodu, 66 narzędzi, stan, wiedza, głos, języki, symulacje |
| [04 — Ocena UX](04-ocena-ux.md) | Dobre wzorce, problemy z priorytetami, porównanie układów |
| [05 — Repozytorium fajfer](05-repo-fajfer.md) | Android/iOS, komponenty, tokeny, licencje, braki uruchomienia |
| [06 — Użytkownicy i inspiracje](06-uzytkownicy-i-inspiracje.md) | Źródła, protopersony, gov UX, Dribbble/Pinterest, plan badań |
| [07 — Rejestr researchu](07-rejestr-zrodel-research.md) | Adresy, daty, zakres potwierdzenia i ograniczenia źródeł |
| [08 — Kierunki dalszej pracy](08-kierunki-redesignu.md) | Hipotezy przewagi, proponowany zakres demonstracji i kryteria |
| [09 — Treści usług](09-weryfikacja-tresci-uslug.md) | Kontrola wybranych obietnic prototypu w źródłach urzędowych |
| [Galeria dowodów](dowody/galeria.md) | Zrzuty ekranów z podpisami i pliki tekstowe |

## Jak odtworzyć demonstrację

Z katalogu głównego repo:

```sh
python3 dokumentacja/skrypty/uruchom_audyt.py
```

Otwórz [lokalny prototyp Marty](http://127.0.0.1:8790/aplikacja?osoba=marta) albo [stronę wypożyczalni](http://127.0.0.1:8790/komputer). Zatrzymanie: Ctrl+C w terminalu serwera. Skrypt wymusza brak kluczy API i wyłącza odczyt pęku kluczy, nie zmieniając źródeł prototypu. Nie korzysta z płatnego modelu. Nie jest konfiguracją wdrożeniową.

Pobrane źródła GitHuba są w `materialy_zrodlowe/fajfer-mObywatel/`; pochodzenie i SHA zapisano w `dowody/repo-fajfer-metadata.json`. Oryginalna paczka konkursowa pozostała w `koncepcja_ze_strony_konkursu/`. Folder `nasz_redesign/` pozostawiono na kolejny etap.

## Jak czytać wiarygodność

- **UI:** wynik zaobserwowany w lokalnej przeglądarce, z dowodem.
- **Kod:** implementacja odczytana statycznie; nie oznacza działającej integracji.
- **Źródło:** deklaracja wydawcy/urzędu z datą odczytu.
- **Hipoteza:** propozycja lub ocena zespołu wymagająca testu.

Nie łączymy wyników trybu scenariuszowego z oceną jakości modelu live. Dane, zdjęcia i dokumenty demonstracyjne służą analizie; prawa do oznaczeń, treści i assetów opisano w raportach 03 i 05.

## Sprawdzenie materiału

Weryfikacja lokalnych odnośników, JSON, plików JPEG oraz integralności źródeł:

```sh
python3 dokumentacja/skrypty/sprawdz_dokumentacje.py
```

[Wynik sprawdzeń HTTP](dowody/runtime-http.json) obejmuje serwer użyty do przeglądu i osobne uruchomienie skryptu odtworzenia na porcie 8791. Osiem odczytów zwróciło HTTP 200, a trzy próby API modelu/głosu — oczekiwane HTTP 503 bez kluczy. Proces testowy 8791 zatrzymano. [Manifest dowodów](dowody/manifest-dowodow.json) zawiera rozmiary i SHA-256 zapisanych plików. Nie jest to raport testów aplikacji produkcyjnej.
