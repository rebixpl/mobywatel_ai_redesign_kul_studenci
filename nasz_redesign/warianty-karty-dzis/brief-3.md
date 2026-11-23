Trzecia runda. Druga runda (`warianty-2.html`: Licznik pytań, Tydzień w kalendarzu, Komplet dokumentów, Notatka asystenta) dobrze trzymała styl aplikacji, ale autor mówi wprost: za dużo tam jest naładowane. Z poziomu zwykłego użytkownika, czyli typowego Polaka, który otwiera aplikację, nie wiadomo, o co chodzi i na czym skupić uwagę. Zrób 4 nowe warianty, które ten problem rozwiązują. Styl aplikacji zostaje jak w drugiej rundzie (tokeny, krój, znak AI, załączone zrzuty). Co z treści pokazać od razu, co schować albo przenieść niżej i jak to zrobić, decydujesz sam.

Wynik zapisz jako `warianty-3.html` w bieżącym katalogu. Nie zmieniaj żadnych innych plików.

---

Brief drugiej rundy, dla przypomnienia (obowiązuje dalej, poza nazwą pliku):

Druga runda. W pierwszej zrobiłeś `warianty.html` (List z urzędu, Termin w kalendarzu, Rozmowa, Teczka sprawy). Pomysły autorowi się podobały, ale stylistycznie odjechały od aplikacji: własna kremowa paleta, ciemna zieleń, szeryfowe tytuły. Zrób to jeszcze raz, 4 nowe warianty (mogą rozwijać pomysły z pierwszej rundy albo być nowe), tym razem trzymając się stylu naszej aplikacji: jej kolorów, kroju, rozmiarów tekstu, promieni, cieni, ikon i znaku AI. Wartości są w `src/styles/tokens.css` i `src/styles/components.css`; załączone zrzuty pokazują, jak dziś wyglądają ekran Dziś, czat z kartą zgody i ekran mDowodu (karta sprawy na zrzucie Dziś to ta, która się nie podoba). Układ, hierarchię i formę karty dalej wymyślasz sam.

Przycisk asystenta otwiera w aplikacji pełnoekranowy czat (jest na zrzucie), więc nie projektuj okna z przebiegiem sprawy: tylko samą kartę na ekranie Dziś.

Zadanie z pierwszej rundy, dla przypomnienia: zaprojektuj kilka (4) różnych wariantów jednej karty w aplikacji mobilnej. Wymyśl je sam: wygląd, układ, hierarchię i interakcję zostawiam Tobie. Warianty mają się od siebie wyraźnie różnić podejściem, nie tylko kolorem.

## Co to jest

Redesign aplikacji mObywatel (polska aplikacja rządowa: dokumenty, sprawy urzędowe) na konkurs. Główny ekran „Dziś” zaczyna się od karty najważniejszej sprawy, która czeka na decyzję człowieka. Nowość tego redesignu: asystent AI (agent) może załatwić sprawę za człowieka w rozmowie. Ma już dane z rejestrów i dokumentów, zadaje tylko brakujące pytania, a wysyła dopiero po wyraźnej zgodzie (przytrzymanie przycisku). Człowiek może też wypełnić sprawę sam, krok po kroku, bez asystenta.

## Co karta musi przekazać (treść jest prawdziwa, użyj jej)

- rodzaj: „Do odpowiedzi”
- tytuł sprawy: „Urząd prosi o 3 faktury do ulgi w PIT-37” (dotknięcie tytułu otwiera ekran sprawy)
- urząd: „Urząd Skarbowy Warszawa-Mokotów”
- termin: niedziela 29.11, zostało 6 dni (termin ma mieć wagę: im bliżej, tym pilniej)
- co agent już ma: 3 faktury za docieplenie i szkic odpowiedzi
- ile pytań zostało: 1 (sprawa jest w toku, człowiek odpowiedział już na 2 z 3 pytań)
- główna akcja: dokończyć sprawę z asystentem („Dokończ z asystentem”)
- druga droga: dokończyć samodzielnie („Dokończ samodzielnie”), dostępna, ale mniej ważna

Pokaż każdy wariant także w stanie przed startem (agent ma to samo, zostały 3 pytania, akcje „Załatw z asystentem” / „Wypełnij samodzielnie”).

## Kontekst, który możesz przeczytać (nie musisz się go trzymać co do wyglądu)

Kod prototypu: /Users/krystiangulas/Desktop/Projects_2025/GitHub/mobywatel_ai_redesign_kul_studenci/nasz_redesign/prototyp
- tokeny kolorów, typografii i promieni: src/styles/tokens.css
- obecna karta: src/screens/TodayScreen.tsx (HeroTile) i src/styles/components.css (klasy .n-hero, .n-h*)
- znak AI używany w aplikacji: tokeny --ai-* w tokens.css, klasy .ai-ring/.ai-edge/.ai-who w components.css, ikona „spark” w src/ui/Icon.tsx
- projekt agenta: nasz_redesign/projekt-agenta-ai.md

Obecna karta autorowi się nie podoba (nazywa ją „slopem”), więc nie kopiuj jej. Całość ma wyglądać jak część tej aplikacji, obok reszty ekranu Dziś.

## Zasady projektu (twarde)

- Teksty po polsku, zwracamy się do człowieka neutralnie płciowo (bez „sam/sama”, „zrobiłeś/zrobiłaś”).
- Bez godła i oficjalnych logotypów, bez napisów „Symulacja” ani „przykładowy”.
- Dostępność: kontrast WCAG AA, cele dotyku co najmniej 44 px, informacja nie tylko kolorem.
- Ma działać na telefonie o szerokości 375 px.

## Wynik

Jeden samodzielny plik HTML (bez zewnętrznych skryptów; ten sam krój co aplikacja) w bieżącym katalogu: `warianty-2.html`. Każdy wariant w ramce telefonu 375 px, pokazany na tle górnej części ekranu „Dziś” (nagłówek „Dziś”, pod kartą kawałek listy „Najbliższe terminy”), w obu stanach. Przy każdym wariancie 1–2 zdania: jaki pomysł za nim stoi. Dodaj przełącznik jasny/ciemny dla całej strony.

Nie zmieniaj żadnych plików poza `warianty-2.html` w bieżącym katalogu.
