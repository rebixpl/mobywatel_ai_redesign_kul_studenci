# mObywatel – prototyp

Klikalny prototyp koncepcji mObywatel na konkurs mObywatel Challenge. Pokazuje, jak mObywatel z asystentem mógłby przeprowadzić osobę przez jedną urzędową sprawę: od informacji na ekranie „Dziś", przez kilka pytań i sprawdzenie, do wysłania i śledzenia statusu.

To niezależna koncepcja zespołu studentów KUL. Nie jest to aplikacja mObywatel ani usługa administracji publicznej. Osoby, pisma i numery są fikcyjne, a do urzędów nic nie jest wysyłane.

**Działająca wersja:** https://rebixpl.github.io/mobywatel_ai_redesign_kul_studenci/ (strona działa, gdy zmiany są na gałęzi `main`, a w ustawieniach repozytorium włączono GitHub Pages ze źródłem „GitHub Actions"). Nie wymaga logowania.

## Uruchomienie lokalne

Potrzebny jest Node.js 22 lub nowszy.

```bash
cd nasz_redesign/prototyp
npm ci
npm run dev
```

Testy: `npm run test -- --run`. Wersja produkcyjna: `npm run build`, a podgląd zbudowanej wersji: `npm run preview`.

## Osoby w pokazie

W pokazie jest sześć osób. Każda ma własną sprawę na ekranie „Dziś”. Aby otworzyć wybrany scenariusz, dopisz parametr z tabeli do adresu aplikacji.

| Osoba | Sprawa | Parametr adresu |
|---|---|---|
| Marta, Warszawa | odpowiedź na wezwanie Urzędu Skarbowego | `?osoba=marta` |
| Jan, Kraków | wyjaśnienia w sprawie VAT | `?osoba=jan` |
| Ewa, Lublin | wniosek o nowy dowód osobisty | `?osoba=ewa` |
| Kacper, Gdańsk | zapłata mandatu | `?osoba=kacper` |
| Zuzanna, Poznań | wniosek o zaświadczenie o niekaralności z Krajowego Rejestru Karnego | `?osoba=zuzanna` |
| Bartosz, Wrocław | wniosek o profil kandydata na kierowcę (PKK) | `?osoba=bartek` |

Na komputerze obok telefonu stoi panel demonstracji. Można w nim zmienić osobę, przeczytać, co warto sprawdzić, zasymulować brak połączenia, potwierdzić odbiór przez urząd, zacząć osobę od nowa oraz włączyć wysoki kontrast i większy tekst. Na telefonie ten sam panel otwiera się z profilu (zdjęcie w prawym górnym rogu). Postęp każdej osoby jest zapisywany w tej przeglądarce osobno.

## Co jest symulacją

- Wysyłka pism, podpis i płatność. Nic nie wychodzi poza przeglądarkę, a numery potwierdzeń są wymyślone. Każdy taki ekran ma dopisek „Symulacja".
- Dane osób, dokumentów, pism i terminów. Daty liczą się od dzisiejszego dnia, więc terminy zawsze wyglądają aktualnie.
- Asystent. Domyślnie korzysta z przygotowanych odpowiedzi. W panelu demonstracji można połączyć własny model.
- Poza sześcioma głównymi sprawami można m.in. zamówić przykładowy wyciąg i zobaczyć jego podgląd. Część usług ma jedynie opis.

## Struktura

```
src/domain/     osoby, dokumenty, sprawy i silnik kroków (czysty TypeScript)
src/state/      stan aplikacji, zapis w przeglądarce, wysyłka z opóźnieniem
src/assistant/  asystent: reguły i przygotowane odpowiedzi
src/screens/    ekrany i arkusze aplikacji
src/shell/      ramka telefonu, nawigacja, panel demonstracji
```

## Model na żywo

W panelu demonstracji rozwiń **Połączenia AI**. Wpisz bazowy adres HTTPS serwera (np. zakończony `/v1`) i jego klucz. **Połącz model** pobiera pierwszy model z `GET /models`. Czat wysyła pytania do `POST /chat/completions` z nagłówkiem `Authorization: Bearer …`. Serwer na drugim komputerze musi działać podczas pokazu. Dla dostępu z innej domeny skonfiguruj CORS dla adresu strony oraz nagłówków `Authorization` i `Content-Type`. HTTP jest obsługiwane dla localhost i adresu pętli zwrotnej.

Model otrzymuje ostatnie osiem wiadomości, aktualne pytanie i kontekst fikcyjnej osoby oraz sprawy. Może uruchomić lokalne prowadzenie sprawy. Podpis i zapłata wymagają osobnego potwierdzenia. Każdy uczestnik pokazu może korzystać z wersji scenariuszowej bez konfiguracji. Model, adres API i jego klucz są przechowywane w sessionStorage karty i przywracane po odświeżeniu. „Rozłącz model” je usuwa. Klucz ElevenLabs jest przechowywany osobno w sessionStorage tej samej karty. „Odłącz ElevenLabs” usuwa go także z pamięci sesji.

### Głos ElevenLabs

W [panelu kluczy API ElevenLabs](https://elevenlabs.io/app/api/api-keys) utwórz ograniczony klucz z dostępem do **Speech to Text** i **Text to Speech**. Wpisz go w sekcji **Rozmowa głosowa · ElevenLabs** i wybierz **Włącz ElevenLabs**. To ustawienie jest niezależne od wyboru modelu rozmowy.

Otwórz rozmowę głosową przy pustym polu czatu, zezwól na mikrofon i po pytaniu wybierz **Wyślij nagranie**. Po minucie nagranie kończy się automatycznie. Scribe zamienia nagranie w tekst, asystent odpowiada w tej samej rozmowie, a Eleven Multilingual v2 czyta odpowiedź. Zamknięcie rozmowy przerywa nagrywanie i odtwarzanie. Usługa wykorzystuje limit własnego konta. Przycisk dyktowania do pola tekstowego nadal korzysta z rozpoznawania mowy przeglądarki.
