# Audyt UI „Sprawy na dziś”

**Werdykt.** Wszystkie sześć osób mogło przejść od „Dziś” przez sprawdzenie danych i świadome potwierdzenie do wyniku sprawy. Najważniejsza poprawka dotyczy informacji po wysłaniu: Marta i Jan dostają potwierdzenie odbioru pisma, a Ewa widzi, że jej gotowy dowód trzeba jeszcze odebrać.

## Co już działa

- Na „Dziś” główny przycisk uruchamia przewodnik konkretnej sprawy, a sąsiedni pozwala wypełnić ją samodzielnie. Źródło „Pismo” otwiera wezwanie Marty.
- Przy zapłacie mandatu widać osobno kwotę z mandatu i metodę płatności wybraną przez Kacpra. Krótkie naciśnięcie przycisku nie zatwierdza wysyłki. [Karta zgody](zrzuty/kacper-zgoda-asystent.png)
- Po zerwaniu połączenia Marta może sprawdzić status. Ponowna wysyłka staje się dostępna po sprawdzeniu, że urząd nie dostał odpowiedzi. [Wynik sprawdzenia offline](zrzuty/marta-offline.png)

## Znaleziska

Tabela opisuje stan zastany na `550bad0`. Numery P1–P4 prowadzą do wdrożonych propozycji. Dwie pozycje pozostają do decyzji zespołu.

| # | Gdzie | Problem (zmierzony) | Poprawka (wartość) | Reguła | Waga |
|---|---|---|---|---|---|
| 1 | Marta i Jan, Stan sprawy | Po samym potwierdzeniu odbioru oś oznaczała 5/5 etapów jako zakończone, łącznie z decyzją lub odpowiedzią urzędu. Jednocześnie zapowiadała oczekiwanie na doręczenie. | 4 potwierdzone etapy i 1 bieżący. Czas oczekiwania widnieje tylko przy trwającym etapie. [P1](propozycja-1-stan-sprawy/README.md) | 41, 101, 206 | 🔴 |
| 2 | Ewa, „Dziś” i Stan sprawy | Po komunikacie „Dowód gotowy do odbioru” oś pokazywała „Dowód w przygotowaniu”. Na „Dziś” sprawa wymagająca wizyty trafiała do grupy „Nie musisz nic robić”. | 1 bieżący krok „Odbiór”, widoczny w głównej karcie i na osi. [Dziś po poprawce](zrzuty/ewa-dzis-po-poprawce.png) | 3, 100, 206 | 🔴 |
| 3 | Profil, Shift+Tab z tytułu | W obu motywach 0 przejść do ostatniej akcji. Pułapka kierowała fokus do elementu SVG z atrybutem `href`. Lista pozostawała na początku. | 1 naciśnięcie przechodzi do widocznego „Wyloguj się”, obrys 3 px. Tab wraca na „Zamknij”. [P2](propozycja-2-fokus/README.md) | 229, checklista §16, WCAG 2.4.3 i 2.4.7 | 🔴 |
| 4 | Wyciągi, bezpłatne zamówienie Jana i podgląd | Przycisk „Pobierz PDF” aktualizował listę i otwierał HTML. Zdarzenia pobierania: 0. Nad stroną widniało „podpisany elektronicznie”. Stopka wzoru miała 9 px i 3,23:1. | „Zamów wyciąg”, oznaczenie „Wzór dokumentu · 1 strona” u góry. Stopka 12 px i 8,16:1. Treść 15 px, z większym tekstem 18,75 px. [P3](propozycja-3-podglad-wyciagu/README.md) | 9, 104, WCAG 1.4.3 | 🔴 |
| 5 | Sprawdzenie wieku i oś sprawy | Komunikat pozytywny w jasnym motywie miał 17,5 px i 3,95:1. Biały znak na zielonym tle w ciemnym motywie miał 2,05:1 w obu miejscach. | Komunikat 4,82:1. Znak na osi i pomiędzy zdjęciami 9,16:1 w ciemnym motywie. [P4](propozycja-4-kolory-statusu/README.md) | 14, 184, WCAG 1.4.3 i 1.4.11 | 🔴 |
| 6 | Zuzanna, wynik KRK i odpowiedź asystenta | Status zapewnia, że plik jest na e-mailu. Asystent mówi o przekazaniu pracodawcy i prawnej mocy podpisu. W scenariuszu można otworzyć 1 lokalny wzór. | W statusie i odpowiedzi AI wskazać 2 rzeczywiste miejsca podglądu, sprawę i pismo z KRK. Do decyzji Q1. [Wynik Zuzanny](zrzuty/zuzanna-po-odbiorze.png) | 41, 57, 104 | 🔴 |
| 7 | Marta, źródła na „Dziś”, 360 i 375 px | Po zawinięciu dwóch rzędów pola dotyku nakładają się na 8 px. Przy 375 px na pionowej linii x = 56 przycisk „Pismo” trafia się tylko od y = 222 do 257, łącznie 36 px. Już na y = 258 kliknięcie wybiera „3 faktury”. | Osobny cel o wysokości minimum 44 px dla każdego źródła, np. przycisk 44 px z etykietą 30 px wewnątrz. Do decyzji Q2. [Widok Marty](zrzuty/marta-dzis-jasny.png) | 6, 103, checklista §3 | 🟠 |

## Top 3

1. **Status i następny krok.** Jedna reguła prezentacji naprawia trzy scenariusze. Dla Ewy zmienia także to, która sprawa zajmuje główne miejsce na „Dziś”. [Porównanie osi](propozycja-1-stan-sprawy/podglad.html)
2. **Klawiatura w arkuszach.** Poprawka wspólnego komponentu pozwala w jednym kroku dotrzeć na koniec długiego profilu i zobaczyć aktualny fokus. [Podgląd obsługiwany klawiaturą](propozycja-2-fokus/podglad.html)
3. **Czytelny wzór wyciągu.** Użytkownik widzi skutek akcji przed zamówieniem i charakter dokumentu przed przeczytaniem jego treści. [Porównanie zamówienia i wyniku](propozycja-3-podglad-wyciagu/podglad.html)

## Zakres i dowody

Audyt wykonano 27 listopada 2026 w Brave z silnikiem Chromium, na serwerze tego worktree na porcie 5181. Każda osoba przeszła interfejsem kolejne pytania, sprawdzenie, przytrzymanie, symulację Face ID, wysłanie oraz zmianę statusu w panelu. Zrzuty poniżej dokumentują stan zastany.

| Osoba | Przebieg i wynik po wysłaniu |
|---|---|
| Marta | Odmowa na pierwszym pytaniu i powrót, wybór faktur, szkic odpowiedzi, „Zmień” na sprawdzeniu. Próba offline, sprawdzenie bez sieci, ponowienie po odzyskaniu połączenia i potwierdzenie odbioru. [Sprawdzenie](zrzuty/marta-sprawdzenie.png) · [Odbiór](zrzuty/marta-po-odbiorze.png) |
| Jan | Wybór kwoty VAT, załączniki i wyjaśnienie. Po wysłaniu odczyt numeru nadania i potwierdzenie odbioru. [Odbiór](zrzuty/jan-po-odbiorze.png) |
| Ewa | Potwierdzenie danych, przykładowe zdjęcie, wybór urzędu, wysłanie i przejście do gotowego dowodu. [Stan przed poprawką](zrzuty/ewa-po-odbiorze.png) |
| Kacper | Mandat i wybór BLIK, zapłata i zaksięgowanie. Osobno przewodnik w czacie do karty zgody. [Zaksięgowanie](zrzuty/kacper-po-odbiorze.png) |
| Zuzanna | Cel, postać elektroniczna, metoda płatności, wydanie i otwarcie zaświadczenia KRK. [Wynik i przycisk podglądu](zrzuty/zuzanna-po-odbiorze.png) |
| Bartosz (`bartek`) | Orzeczenie, zdjęcie, wybór rodzica, wysłanie i nadanie numeru PKK. [Wynik z numerem](zrzuty/bartek-po-odbiorze.png) |

**Dokumenty i usługi.** Otworzyłam szczegóły mDowodu, mPrawa jazdy, pojazdu, Karty Dużej Rodziny oraz legitymacji. Sprawdziłam kopiowanie numeru, kod dokumentu, historię pojazdu, zniżki rodziny, wyszukiwanie bez wyników oraz wyciąg z ZUS. W płatnym wariancie przytrzymanie „Zapłać 17 zł i zamów” otworzyło wzór zaświadczenia o zameldowaniu. W Skrzynce otworzyłam puste Archiwum, przesunęłam pismo w lewo, cofnęłam zmianę i otworzyłam wezwanie. [Historia pojazdu](zrzuty/marta-historia-pojazdu.png) · [Zniżki](zrzuty/marta-znizki.png) · [Pusta lista usług](zrzuty/jan-uslugi-puste.png)

**Asystent i profil.** Przetestowałam odpowiedź na pytanie spoza scenariusza, rozróżnienie wypowiedzi osoby i AI oraz widok głosowy po odmowie dostępu do mikrofonu. W profilu otworzyłam dane kontaktowe, zameldowanie, paszport, język, hasło, urządzenia, historię aktywności, powiadomienia, pomoc, potwierdzenie wylogowania i „O aplikacji”. W kasie sprawdziłam osobę dorosłą i niepełnoletnią, a także niezgodność twarzy, ponowienie i anulowanie. [Wiek Marty](zrzuty/marta-wiek.png) · [Wiek Bartosza](zrzuty/bartek-wiek.png) · [O aplikacji](zrzuty/marta-o-aplikacji.png)

**Rozmiary, stany i ruch.** Sprawdziłam 360 × 812, 375 × 812 i desktop 1366 × 965 z panelem. Każdą propozycję porównałam przy 375 px w obu motywach i dwóch ustawieniach tekstu. Zoom przeglądarki 200% zwęził obszar układu z 1164 do 582 CSS px. Na „Dziś” szerokość treści i obszaru przewijania wyniosła wtedy 582 px. Przełączenie zakładki miało animację 200 ms, a przy ograniczonym ruchu przeglądarka zwróciła `animation-name: none`. Przy terminach +1 i −2 podmieniłam wyłącznie dane sprawy w pamięci izolowanej karty. Widok wyrenderował odpowiednio „Jutro” i „Po terminie”, z datą obok. [Desktop](zrzuty/marta-desktop.png) · [Zoom 200%](zrzuty/marta-zoom-200.png) · [Wysoki kontrast](zrzuty/jan-uslugi-wysoki-kontrast.png) · [Po terminie](zrzuty/jan-po-terminie-proba.png)

**Pomiary dostępności.** Uruchomiłam `probe.js` w kontekście strony, odczytałam computed styles, rzeczywiste prostokąty elementów i trafienia `elementFromPoint`. W drzewie dostępności dla „Dziś”, Dokumentów, menu dokumentu, Usług, Skrzynki, asystenta i pytania znalazłam 99 wystąpień przycisków. Wszystkie miały dostępną nazwę. Kontrast policzyłam z luminancji par sRGB. Przykładowo pomocniczy tekst na tle „Dziś” ma 4,52:1 w jasnym motywie i 8,01:1 w ciemnym. Cel 44 × 44 px jest kryterium projektu. W WCAG 2.1 rozmiar ten występuje w 2.5.5 na poziomie AAA. Przy ocenie AA sprawdzałam m.in. kontrast tekstu i znaków, nazwę, kolejność fokusu, widoczność obrysu i obsługę klawiatury.

## Inwentarz komponentów

Próba obejmuje 11 widoków przy 375 px w jasnym motywie, m.in. główne zakładki, pytanie, szkic, sprawdzenie, profil, zgodę w czacie, wyciąg i stan sprawy. Kombinacja oznacza unikalny zestaw wysokości, promienia, wypełnienia i koloru tekstu. Zawinięcie napisu lub dodatkowy wiersz zwiększa liczbę kombinacji, nawet jeśli komponent ma jedną definicję. [Surowe pomiary z nazwami ekranów i klasami](pomiary-komponentow.csv)

| Rodzina w próbie | Wystąpienia | Kombinacje | Interpretacja według reguł 181–188 i 206 |
|---|---:|---:|---|
| Przyciski akcji `.n-btn` | 8 | 4 | Wspólny tekst 17,5 px. Główne wypełnienie, obrys, tło pomocnicze i gradient akcji AI odpowiadają różnym rolom. |
| Karty i grupy, w tym dokument i dymek odpowiedzi | 29 | 25 | Wysokość zależy głównie od treści. Karta sprawy 24 px, karta dokumentu 20 px i strona wzoru 4 px mają rozpoznawalne kształty. |
| Pigułki, etykiety i wiersz statusu | 9 | 6 | Etykieta „Do odpowiedzi” ma 24,6 px, źródło 30 px, akcja w wierszu 32 px, a „Zmień” 44 px. Zbadanie trafień zamiast samej wysokości ujawniło problem zawiniętych źródeł. |
| Widoczne nagłówki h1–h3 | 27 | 13 | W próbie występuje 6 rozmiarów pisma. „Dziś” ma 30,3 px, nagłówek pytania 27 px, sekcja ekranu 20 px, sekcja profilu 15 px. |

**Porównanie z komponentami mObywatela.** Na iOS duży przycisk referencyjny ma minimum 48 pt i systemowy krój półgruby, mały 32 pt. Duży używa koloru motywu `primary900`, a destrukcyjny `red100`. W prototypie główna akcja ma 52 CSS px i wagę 650, a czerwony akcent i gradient oznaczają także zwykłe czynności i asystenta. Android ma m.in. `SingleCard` z minimum 80 dp i osobne role typograficzne dla małego i dużego przycisku. Wiersze prototypu mają minimum 56 px i rosną z treścią, np. przypomnienie OC Marty osiąga 100 px. iOS łączy tekst statusu z kropką 8 pt lub ikoną 16 pt. Prototyp również łączy tekst ze znakiem, lecz ma własne kolory i skalę. Zachowałabym systemowy krój i strukturę wierszy. [Przyciski iOS](../../materialy_zrodlowe/fajfer-mObywatel/iOS/Sources/Components/Buttons/PrimaryButtonStyle.swift) · [Wymiary iOS](../../materialy_zrodlowe/fajfer-mObywatel/iOS/Sources/Tokens/Spacings.swift) · [Odznaki iOS](../../materialy_zrodlowe/fajfer-mObywatel/iOS/Sources/Components/StatusBadge/StatusBadge.swift) · [Wiersz Android](../../materialy_zrodlowe/fajfer-mObywatel/Android/singlecard/SingleCard.kt) · [Przyciski Android](../../materialy_zrodlowe/fajfer-mObywatel/Android/button/Button.kt)

## Do decyzji zespołu

❓ **Q1 – Jak opisać przekazanie zaświadczenia Zuzanny?**

A) Pozostawić opowieść o przyszłej usłudze i oznaczyć e-mail oraz weryfikację jako symulowane przy wyniku i w czacie.

B) W obu miejscach napisać „Wzór zaświadczenia znajdziesz w sprawie i w piśmie z KRK”.

➡️ **B.** Uczestnik pokazu może otworzyć oba miejsca i obejrzeć dokument. Taką samą treść warto przyjąć dla wprowadzenia i potwierdzenia zamówienia.

❓ **Q2 – Ile miejsca oddać źródłom na „Dziś”?**

A) Zachować wszystkie źródła na karcie. Każde dostaje własny cel minimum 44 px, a barwna etykieta wewnątrz pozostaje wysoka na 30 px.

B) Pokazać jeden przycisk „Źródła (3)” o wysokości 44 px, który otwiera istniejący arkusz.

➡️ **A.** Marta nadal może jednym dotknięciem zajrzeć do konkretnego pisma. Przy dwóch rzędach trzeba ponownie sprawdzić widoczność przycisku asystenta na 360 px.

## Czego nie sprawdziłam

Nie używałam fizycznego telefonu, Safari na iOS, TalkBacka ani VoiceOvera. Sprawdziłam nazwy w drzewie dostępności Chromium i wysyłałam zdarzenia klawiaturowe do przeglądarki. Odczyt przez syntezator wymaga osobnego testu. Głos sprawdziłam w interfejsie bez mikrofonu. Poprawny przebieg mowy obejmują testy z symulatorem. Aparat, biometria systemowa, skan fizycznego kodu, podpis urzędowy, dostarczenie e-maila i rzeczywiste płatności pozostają poza pomiarem. Obie wersje językowe poza polską obejmują testy projektu, bez pełnego przejścia w przeglądarce. Test 200% dotyczył „Dziś” i profilu. Wynik dotyczy wskazanych scenariuszy i nie jest pełną oceną zgodności WCAG.

## Weryfikacja zmian

Po każdej propozycji uruchomiłam `npm run test -- --run` i `npm run build`. Pierwsza seria zakończyła się wynikiem 500/500, a po dodaniu testu regresji arkusza każda kolejna 501/501 w 53 plikach. Wszystkie buildy zakończyły się poprawnie. Vite sygnalizuje przekroczenie progu 500 kB przez główny pakiet JavaScript. Każdy podgląd wygenerowano skryptem `preview.py` z dołączonego pliku `SPEC.json`, a następnie spolszczono etykiety narzędzia. Sprawdziłam przełączanie motywu, powtórkę podglądów, klawiaturę w przykładzie profilu i otwarcie przykładowego wyciągu.
