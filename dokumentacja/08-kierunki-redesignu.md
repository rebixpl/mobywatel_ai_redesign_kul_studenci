# Kierunki dalszego redesignu — hipotezy do wyboru

17.11.2026. Materiał po researchu, **bez implementacji nowej wersji**. Nie jest zatwierdzonym projektem ani rozstrzygnięciem, którego użytkownika wybieramy. Uzasadnienia: [obserwacje prototypu](02-przejscie-prototypu.md), [problemy UX](04-ocena-ux.md), [źródła i protopersony](06-uzytkownicy-i-inspiracje.md).

## Najmocniejsza hipoteza przewagi

**Asystent prowadzi jedną sprawę do zrozumiałego końca, a użytkownik przez cały czas wie: czyja to sprawa, skąd są dane, co dopiero przygotowano i co zostało potwierdzone.** Dokumenty pozostają dostępne bez rozmowy. W prototypie pokazujemy także odmowę, korektę i powrót po błędzie.

To wniosek projektowy z zaobserwowanych luk. Nie mamy dowodu, że jest to najczęstszy problem obywateli. Powinien zostać sprawdzony z użytkownikami przed rozbudową zakresu.

## Trzy możliwe kierunki

| Kierunek | Co pokazać w demonstracji | Potencjalna przewaga | Niewiadoma / koszt |
|---|---|---|---|
| **A. „Rozumiem pismo i wiem, co dalej”** | Wyjaśnienie pisma prostym językiem, źródło i termin, plan kroków, edycja odpowiedzi/załączników, podsumowanie, wysłanie i osobny status doręczenia, wznowienie | Dobrze pokazuje rolę AI w objaśnianiu; można porównać z gotowym skryptem bez projektowania całej aplikacji | Wrażliwe dane, prawidłowe terminy i treści wymagają źródeł i kontroli; nie obiecywać interpretacji prawnej |
| **B. „Bezpiecznie po utracie portfela”** | Rozróżnienie dowodu fizycznego, mDowodu, e-dowodu, kart i PESEL; wybór czynności, skutki odwracalne/nieodwracalne, kontrola statusu, droga do banku | Konkretny, stresujący kontekst; mierzalne rozumienie konsekwencji i brak przypadkowego potwierdzenia | Większa odpowiedzialność za copy i warunki usług; trzeba testować odmowę i nieuprawnione działanie |
| **C. „Student: dokument od razu, pomoc kiedy potrzebna”** | Legitymacja bez czatu, ważność/brak dokumentu, jasna pomoc uczelni; jedna dodatkowa sprawa studenta ze stanem i źródłem | Dostępna grupa do rekrutacji na KUL, czytelna poprawa brakującej pomocy w prototypie | Łatwo zbudować tylko ładny portfel i słabo pokazać wartość AI; nie wolno utożsamiać wszystkich studentów z jedną personą |

Roboczo warto zacząć badania od **A**, a zadanie szybkiego pokazania dokumentu stosować jako kontrolę, czy dodanie AI nie pogorszyło podstawowego użycia. B i C pozostają równorzędnymi wariantami do sprawdzenia krótkimi zadaniami. To rekomendacja audytora, nie decyzja zespołu.

## Minimalny zakres mocnej demonstracji

1. Ekran główny rozpoznawalny jako mObywatel: dokumenty, sprawy i wejście do asystenta. Krótka informacja, że to niezależna demonstracja na danych fikcyjnych.
2. Jedna kompletna sprawa dla jednej wybranej protopersony; alternatywne wejście przez listę usług. Nie wymaga się pisania idealnego promptu.
3. Dane z jawnego źródła, widoczna osoba i stan. Każde pole można sprawdzić i poprawić; UI nie dorabia brakujących faktów.
4. Karta przed akcją: czynność, adresat, dane/załączniki, ewentualny koszt i skutek; wyraźna możliwość rezygnacji. Autoryzacja jest pokazana jako symulowana.
5. Wynik z oddzielonymi stanami: szkic, oczekiwanie na potwierdzenie, wysłane, oczekiwanie na odpowiedź, zakończone albo wynik nieznany.
6. Co najmniej trzy gałęzie poza ścieżką sukcesu: anulowanie, korekta błędnych danych, brak odpowiedzi/połączenia. Wznowienie bez podwójnego wysłania.
7. Działający wariant bez logowania i bez klucza dla oceniających. Jeśli użyjemy modelu, tryb symulowany musi być jawny i nie może udawać urzędu.

## Jak udowodnić, że jest lepiej

| Pytanie | Dowód, który zbieramy |
|---|---|
| Czy użytkownik kończy właściwą sprawę? | Ukończenie bez pomocy moderatora, błędne wejścia, krytyczne pomyłki |
| Czy rozumie akcję i jej status? | Własnymi słowami wyjaśnia skutek przed przyciskiem i stan po nim |
| Czy zachowuje kontrolę? | Potrafi skorygować pole, odmówić, wrócić i sprawdzić historię działania |
| Czy AI pomaga? | Porównanie wykonania tego samego zadania z listą/formularzem i z asystentem |
| Czy projekt jest dostępny? | Zadanie z dużym tekstem, klawiaturą/czytnikiem, bez głosu i bez precyzyjnego gestu |
| Czy model jest wiarygodny? | Jawny brak odpowiedzi przy braku źródła; brak wymyślonego statusu i wykonania |

Nie podajemy procentowej poprawy ani oszczędności czasu bez badania porównawczego. Siedem gotowych scenariuszy badawczych znajduje się w raporcie 06.

## Co zachować z materiałów źródłowych

Z prototypu konkursowego: intencje opisane ludzkim językiem, karty podsumowań, dalsze kroki, możliwość tekstu. Z kodu fajfera: nazewnictwo i struktury komponentów, źródła czatu, stany ładowania, przyciski, dostępność i skale odstępów; uwzględnić braki tokenów i warunki licencji. Z GOV.UK: pojedyncze pytania, sprawdzenie odpowiedzi, potwierdzenie i lista etapów. Z Dribbble/Pinterest: inspiracje hierarchią i skrótami, a nie gotowe ekrany do skopiowania.

Przed kodowaniem wybrać jednego odbiorcę, jedną sprawę i scenariusz porównawczy. Następnie przygotować szkic przepływu i test. `nasz_redesign/` jest miejscem na tę pracę; obecne zadanie dostarczyło dokumentację i materiał źródłowy.
