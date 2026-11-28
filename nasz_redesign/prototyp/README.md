# Sprawy na dziś – prototyp

Klikalny prototyp koncepcji „Sprawy na dziś" na konkurs mObywatel Challenge. Pokazuje, jak mObywatel z asystentem mógłby przeprowadzić osobę przez jedną urzędową sprawę: od informacji na ekranie „Dziś", przez kilka pytań i sprawdzenie, do wysłania i śledzenia statusu.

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
- Asystent. Dopasowuje pytanie do przygotowanych odpowiedzi i uzupełnia je danymi osoby oraz sprawy. Rozmowa działa według reguł zapisanych w prototypie, bez połączenia z modelem językowym.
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

Podłączenie modelu językowego to plan dalszych prac. Punktem integracji jest interfejs `AssistantProvider` w [src/assistant/types.ts](src/assistant/types.ts).
