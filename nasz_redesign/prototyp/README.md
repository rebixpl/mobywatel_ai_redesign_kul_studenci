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

Prototyp ma cztery osoby, każda z jedną sprawą:

| Osoba | Sprawa | Adres |
|---|---|---|
| Marta, Warszawa | odpowiedź na wezwanie Urzędu Skarbowego | `?osoba=marta` |
| Jan, Kraków | wyjaśnienia w sprawie VAT | `?osoba=jan` |
| Ewa, Lublin | wniosek o nowy dowód osobisty | `?osoba=ewa` |
| Kacper, Gdańsk | zapłata mandatu | `?osoba=kacper` |

Na komputerze obok telefonu stoi panel demonstracji. Można w nim zmienić osobę, przeczytać, co warto sprawdzić, zasymulować brak połączenia, potwierdzić odbiór przez urząd, zacząć osobę od nowa oraz włączyć wysoki kontrast i większy tekst. Na telefonie ten sam panel otwiera się z profilu (inicjały w prawym górnym rogu). Postęp każdej osoby jest zapisywany w tej przeglądarce osobno.

## Co jest symulacją

- Wysyłka pism, podpis i płatność. Nic nie wychodzi poza przeglądarkę, a numery potwierdzeń są wymyślone. Każdy taki ekran ma dopisek „Symulacja".
- Dane osób, dokumentów, pism i terminów. Daty liczą się od dzisiejszego dnia, więc terminy zawsze wyglądają aktualnie.
- Asystent. W tej wersji odpowiada z przygotowanej listy dopasowań (tryb „Przygotowane odpowiedzi"), bez modelu językowego.
- Usługi spoza czterech spraw są tylko pokazane na liście.

## Struktura

```
src/domain/     osoby, dokumenty, sprawy i silnik kroków (czysty TypeScript)
src/state/      stan aplikacji, zapis w przeglądarce, wysyłka z opóźnieniem
src/assistant/  asystent: reguły i przygotowane odpowiedzi
src/screens/    ekrany i arkusze aplikacji
src/shell/      ramka telefonu, nawigacja, panel demonstracji
```

## Model na żywo

To następny etap, jeszcze nie zrobiony. Asystent ma już wspólny interfejs dostawcy (`src/assistant/types.ts`), więc model zgodny z API OpenAI (na przykład PLLuM) dojdzie jako drugi dostawca obok przygotowanych odpowiedzi. Adres API, nazwę modelu i klucz będzie można wpisać w panelu demonstracji, w sekcji „Model na żywo". Klucz zostanie tylko w przeglądarce, która go wpisała, i nie trafi do repozytorium ani do zbudowanej strony.
