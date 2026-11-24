# Projekt prototypu „Sprawy na dziś"

Stan: 17.11.2026, wersja 2 (po akceptacji kierunku i rozszerzeniu zakresu). Termin zgłoszenia: 30.11.2026.

Powiązane pliki:

- wygląd: [koncepcje/sprawy-na-dzis.html](koncepcje/sprawy-na-dzis.html), ton „z kolorem" (zaakceptowany stylistycznie, układ ekranów do dopracowania według tego dokumentu),
- treści: [tresci-person.md](tresci-person.md),
- plan budowy: [plan-implementacji.md](plan-implementacji.md),
- research: [../dokumentacja/README.md](../dokumentacja/README.md).

## Po co

Konkurs wymaga klikalnego linku bez logowania i porównuje zgłoszenia z prototypem Janusza Cieszyńskiego (mobywatel.ai). Tamten prototyp to portfel plus czat. Nasz pokazuje inną tezę:

> Aplikacja sama mówi, co wymaga decyzji, prowadzi sprawę do końca po jednym pytaniu naraz i przez cały czas pokazuje, czyja to sprawa, skąd są dane i jaki jest prawdziwy stan.

Asystent AI jest pomocnikiem w tym procesie, a nie jedynym wejściem.

## Cele

1. Cała aplikacja da się przeklikać: Dziś, Dokumenty, Usługi, Kod QR, Skrzynka, Asystent, profil.
2. Cztery osoby do wyboru (Marta, Jan, Ewa, Kacper), tak jak w prototypie odniesienia. Każda ma własne dokumenty, własne „Dziś" i jedną sprawę, którą da się przejść od początku do końca.
3. Jeden mechanizm sprawy obsługuje trzy rodzaje spraw: odpowiedź na pismo, wniosek, płatność.
4. Trzy gałęzie poza ścieżką sukcesu działają w każdej sprawie: przerwanie i wznowienie, poprawka danych, brak połączenia przy wysyłce.
5. Wygląd rozpoznawalny jako mObywatel, odświeżony (szklany pasek zakładek, zakładka Dziś).
6. Działa z linku na GitHub Pages, na telefonie i komputerze, bez klucza API i bez logowania.
7. Czat jest przygotowany na model na żywo: polski model (PLLuM, Bielik) przez API zgodne z OpenAI, z kluczem wpisywanym przez oceniającego. To osobny, późniejszy etap.

Uwaga do punktu 7: według Q&A konkursu polskie modele nie są obowiązkowe, są „mile widziane". Warto je mieć, ale wersja podstawowa musi działać bez nich.

## Czego nie robimy

- Prawdziwych integracji, logowania, podpisu, płatności i wysyłki. Wszystko jest symulacją i jest tak oznaczone.
- Głosu na wejściu (mikrofonu), kamery i skanowania kodów.
- Tłumaczeń interfejsu. Prototyp jest po polsku.
- Kolejnych spraw poza czterema głównymi. Pozostałe usługi są widoczne i prowadzą do ekranu „Poza zakresem prototypu".

## Czego unikamy

- Sukcesu, który udaje więcej, niż się stało. „Wysłane" to nie „doręczone", „zapłacone" to nie „zaksięgowane".
- Danych wstawionych bez źródła albo bez możliwości poprawy.
- Mieszania osób. Po zmianie osoby nic z poprzedniej nie może zostać na ekranie.
- Stanu, który znika po odświeżeniu strony.
- Dat, które się starzeją. Wszystkie terminy liczymy od dnia uruchomienia.
- Założeń o człowieku na podstawie wieku lub płci. Personalizacja wynika z danych i ustawień osoby.
- Godła, oficjalnych znaków, zdjęć z prototypu odniesienia i prawdziwych danych osobowych.
- Cichego przełączania czatu z modelu na gotowe odpowiedzi po błędzie.

## Rozważone podejścia techniczne

| Podejście | Plusy | Minusy |
|---|---|---|
| **Vite + React + TypeScript, zwykły CSS** (wybrane) | Typy pilnują spójności danych czterech osób i czterech spraw, komponenty powtarzają się na kilkunastu ekranach, logikę da się testować, budowanie na GitHub Pages jest standardowe | Krok budowania i kilka zależności |
| Statyczny HTML/CSS/JS bez budowania | Zero zależności | Przy czterech osobach, kilkunastu ekranach i czacie szybko robi się nieczytelny, brak typów |
| Przeróbka prototypu konkursowego (Python + czat) | Gotowe narzędzia i tryb live | Wymaga serwera i klucza, dziedziczy błędy stanu, czat zostaje osią |

Pierwsza wersja tego dokumentu wybierała statyczny HTML, bo zakres obejmował jedną sprawę. Po rozszerzeniu do całej aplikacji z czterema osobami zmieniłem decyzję.

## Architektura informacji

Dolny pasek: **Dziś**, **Dokumenty**, **Usługi**, **Kod QR** oraz osobny okrągły przycisk **Asystenta**. W prawym górnym rogu: **Skrzynka** (z licznikiem nieprzeczytanych) i **profil** (inicjały).

„Szukaj" z obecnej aplikacji łączy się z asystentem i z polem wyszukiwania w Usługach. „Więcej" przechodzi do profilu.

### Dziś

Kolejność od góry:

1. Powitanie zależne od pory dnia i osoby („Dzień dobry, Marto") oraz jedno zdanie o stanie („Jedna sprawa czeka na Ciebie" albo „Nic nie wymaga dziś Twojej decyzji").
2. **Kafel głównej sprawy** z gradientem: instytucja, tytuł, termin, pasek etapów, przycisk akcji zależny od stanu („Załatw z asystentem" albo „Dokończ z asystentem", obok „Wypełnij samodzielnie"; po wysłaniu „Sprawdź status"), link „Skąd to wiem?".
3. **Nadchodzi**: terminy bez akcji do wykonania dziś, posortowane po dacie. Dotknięcie otwiera arkusz ze szczegółami i źródłem.
4. **Toczy się bez Twojego udziału**: sprawy czekające na urząd.

Zachowanie:

- Po wysłaniu głównej sprawy kafel znika, a sprawa pojawia się na górze listy „Toczy się bez Twojego udziału" ze stanem „Czekamy na doręczenie". Powitanie zmienia się na „Nic nie wymaga dziś Twojej decyzji."
- Szkic pokazuje na kaflu „Szkic, pytanie 2 z 4" i wznawia się w tym samym miejscu.
- Każda pozycja ma arkusz „Skąd to wiem?" z listą źródeł i przyciskiem „Nie pokazuj tej podpowiedzi", który chowa pozycję do końca sesji demonstracji.

### Sprawa

- Nagłówek, linia „Sprawa: imię i nazwisko, instytucja".
- Ramka „W skrócie" prostym językiem z linkiem do źródła („Pokaż pismo" albo „Pokaż mandat").
- Oś etapów w białej karcie. Aktualny etap ma przycisk akcji.
- Termin na dole.
- Link „Historia działań" (kto, co, kiedy, w tym nieudane próby wysyłki).
- Na dole pole „Zapytaj o tę sprawę…" z obwódką AI (otwiera asystenta z kontekstem).

Ten sam ekran po wysłaniu pokazuje status („Wysłane", numer) i oś z etapem oczekiwania.

### Przebieg pytań

- Jedno pytanie na ekran, duży tytuł, najwyżej dwie duże odpowiedzi na dole.
- Pasek postępu i licznik „2 z 4". Przycisk wstecz wraca do poprzedniego pytania bez utraty odpowiedzi.
- „Zapisz i wyjdź" jest zawsze dostępne w nawigacji.
- „Dlaczego o to pytam?" otwiera krótkie wyjaśnienie. „Przeczytaj" czyta pytanie na głos, jeśli przeglądarka ma polski głos (inaczej przycisku nie ma).
- Rodzaje pytań: potwierdzenie faktów, załączniki, wybór jednej opcji, edycja tekstu, dodanie pliku (symulowane).
- Odpowiedź „nie" na pytanie potwierdzające kończy przebieg ekranem z wyjaśnieniem, co zrobić poza aplikacją. Nic nie jest wysyłane.

### Sprawdzenie, podpis, wysyłka

- Ekran sprawdzenia budowany z odpowiedzi. Każdy wiersz: etykieta ze źródłem nad wartością, „Zmień" tam, gdzie można. „Zmień" wraca do właściwego pytania, a po odpowiedzi od razu z powrotem do sprawdzenia.
- Żółta ramka „Skutek" nazywa konsekwencję i nieodwracalność.
- Potwierdzenie przez przytrzymanie przycisku przez 1,2 s, z widocznym postępem. Na klawiaturze: przytrzymanie spacji lub Entera. Puszczenie przed czasem nic nie robi.
- Stany wysyłki: wysyłanie, wysłane, wynik nieznany.
- Wynik nieznany (brak połączenia): „Nie wiemy, czy dotarło". Jedyna akcja to „Sprawdź status". Dopiero gdy status potwierdzi brak wysyłki, pojawia się „Wyślij ponownie". Ponowienie używa tego samego identyfikatora, więc w historii jest dokładnie jedna udana wysyłka.

### Dokumenty

- Stos kart jak w obecnej aplikacji. Każda karta ma pastylkę statusu. Dotknięcie karty z tyłu przesuwa ją na przód.
- Przednia karta: nazwa, status, imię i nazwisko, „Pokaż dane", „Szczegóły".
- Ekran dokumentu: karta, wiersz statusu, okrągłe skróty, lista danych w układzie „etykieta nad wartością". Dane wrażliwe (PESEL, numer dokumentu) są zamaskowane do dotknięcia „Pokaż dane".
- Sekcja „Sprawy związane z tym dokumentem" i na dole pole „Zapytaj o …" z obwódką AI (asystent z pytaniami o ten dokument).

### Usługi

- Pole wyszukiwania filtruje listę podczas pisania. Brak wyników proponuje asystenta.
- Zgrupowane listy z kolorowymi ikonami, jak w aplikacji.
- Usługi powiązane ze sprawą danej osoby otwierają tę sprawę. Reszta otwiera ekran „Poza zakresem prototypu" z jednym zdaniem o tym, co usługa robi.

### Kod QR

Dwa kafle: „Pokaż kod" (rysowany przykładowy kod, sześć cyfr i odliczanie 3 minut) i „Zeskanuj kod" (informacja, że prototyp nie używa kamery).

### Skrzynka

Lista pism danej osoby z datą i nadawcą. Pismo otwiera się w arkuszu. Pismo powiązane ze sprawą ma przycisk „Przejdź do sprawy". Otwarcie pisma zdejmuje je z licznika nieprzeczytanych.

### Asystent

- Pełnoekranowa rozmowa. U góry tryb pracy: „Przygotowane odpowiedzi" albo nazwa modelu.
- Otwarty ze sprawy lub dokumentu pokazuje pastylkę kontekstu („Pytasz o: …"), którą można zdjąć.
- Pusty stan pokazuje podpowiedzi dla danej osoby.
- Odpowiedź może mieć źródła i przyciski akcji („Otwórz sprawę", „Pokaż dokument", „Przejdź do usługi").
- Asystent prowadzi sprawę w rozmowie („Załatw z asystentem" albo słowami, np. „odpowiedz urzędowi"): mówi, co już ma z rejestrów, zadaje te same pytania co ekran kroków, jako dymki z odpowiedziami, i kończy kartą zgody z wierszami do sprawdzenia i „Zmień". Wysyła dopiero po wyraźnej zgodzie, czyli przytrzymaniu przycisku na karcie. Wysyłka trafia do historii sprawy jak każda inna, a czat i ekran sprawy pokazują ten sam stan.
- Na pytanie spoza przygotowanych odpowiada wprost, że tego w tej wersji nie obsługuje, i proponuje Usługi.
- Stopka: „Odpowiedzi sztucznej inteligencji mogą zawierać błędy. Dane w prototypie są fikcyjne."

### Profil

Arkusz z: danymi osoby, ustawieniami wyglądu (wysoki kontrast, większy tekst), wejściem do panelu demonstracji (na telefonie), „O prototypie".

### Panel demonstracji

Na komputerze po prawej stronie telefonu, wzorem strony konkursowej. Na telefonie w profilu.

- Wybór osoby (cztery karty z inicjałami, miastem i wiekiem).
- „Co sprawdzić": trzy wskazówki dla wybranej osoby.
- Sterowanie: „Zacznij tę osobę od nowa", „Symuluj brak połączenia" (przełącznik), „Urząd potwierdził odbiór" (przesuwa wysłaną sprawę o etap), wysoki kontrast, większy tekst.
- Ustawienia modelu (etap późniejszy): adres API, nazwa modelu, klucz.

## Personalizacja

Osoba zmienia: powitanie i formy gramatyczne, zestaw i kolejność dokumentów, zawartość „Dziś", skrzynkę, podpowiedzi asystenta, usługi podświetlone jako „Dla Ciebie" oraz wskazówki w panelu demonstracji. Szczegóły w [tresci-person.md](tresci-person.md).

## Stan i dane

- Stan każdej osoby jest osobny i zapisany w `localStorage`. Przełączenie osoby nie kasuje postępu pozostałych.
- Wszystkie terminy są zapisane jako liczba dni od „dziś". „Dziś" to data uruchomienia.
- Gdy `localStorage` jest niedostępny albo uszkodzony, aplikacja działa w pamięci i nie pokazuje błędu.

## Dostępność

Prawdziwe przyciski i nagłówki, widoczny fokus, obsługa klawiaturą, cele dotyku min. 44 px, fokus przenoszony do tytułu po zmianie ekranu i do arkusza po otwarciu, komunikaty stanu ogłaszane czytnikom, tryb wysokiego kontrastu, tryb większego tekstu bez ucinania akcji, brak animacji przy `prefers-reduced-motion`.

## Model na żywo (etap późniejszy)

- Dostawca zgodny z API Chat Completions OpenAI: adres bazowy, nazwa modelu, klucz. To pozwala podłączyć PLLuM albo Bielika uruchomionego u dostawcy lub lokalnie.
- Klucz wpisuje oceniający w panelu demonstracji. Trafia tylko do `localStorage` w jego przeglądarce. Nie ma go w repozytorium ani w zbudowanej stronie.
- Model dostaje fikcyjny kontekst osoby i listę dozwolonych akcji. Nie wykonuje czynności.
- Błąd modelu jest pokazany jako błąd, z przyciskiem „Spróbuj ponownie".
- Ryzyko do sprawdzenia: nie każdy dostawca pozwala na wywołania prosto z przeglądarki (CORS). Jeśli wybrany dostawca PLLuM nie pozwala, potrzebny będzie mały serwer pośredniczący.

## Do ustalenia przez zespół

1. Czy repozytorium będzie publiczne (warunek darmowego GitHub Pages), czy prototyp trafi do osobnego publicznego repozytorium.
2. Treści urzędowe w [tresci-person.md](tresci-person.md) oznaczone „do weryfikacji" trzeba sprawdzić w źródłach przed zgłoszeniem.
3. Skąd weźmiemy dostęp do PLLuM przez API (dostawca, adres, nazwa modelu).
