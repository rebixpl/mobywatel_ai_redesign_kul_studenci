# Treści prototypu: osoby, sprawy, pisma, asystent

Źródło prawdy dla danych w `src/domain/`. Wszystko jest fikcyjne. Imiona i ogólne sytuacje czterech osób są takie jak w prototypie odniesienia, żeby jury mogło porównać te same osoby w obu prototypach. Dane, daty i teksty są nasze.

## Zasady

- **Daty względne.** `D` to dzień uruchomienia. `D+6` to sześć dni później, `D-1` wczoraj. W interfejsie: „pon. 23.11", „zostało 6 dni", „jutro", „dziś", „wczoraj", „7 dni temu".
- **Miesiące względne.** `M-3` to nazwa miesiąca sprzed trzech miesięcy (np. „sierpień").
- **Formy gramatyczne.** Zapis `wysłałam|wysłałem` oznacza wariant żeński i męski.
- **Źródło przy danych.** Każda wartość na ekranie sprawdzenia ma źródło z listy: „z mDowodu", „z pisma", „z mandatu", „z Twoich plików", „szkic asystenta", „Twój wybór", „z rejestru pojazdów".
- **Do weryfikacji.** Zdania oznaczone `[W]` opisują prawdziwe procedury i trzeba je sprawdzić w gov.pl przed zgłoszeniem (patrz [../dokumentacja/09-weryfikacja-tresci-uslug.md](../dokumentacja/09-weryfikacja-tresci-uslug.md)). Do czasu weryfikacji nie zaostrzać sformułowań.
- **Zdjęcia.** Osoby i ich bliscy z KDR mają wygenerowane portrety fikcyjnych osób (`prototyp/src/assets/osoby/`); kto nie ma zdjęcia, ma inicjały.
- **Numery.** PESEL i numery dokumentów mają fikcyjne wartości i są maskowane (`••••••• 7765`).

## Osoby

### Marta Kowalska (`marta`)

- Wołacz: Marto. Płeć: K. Warszawa, 35 lat. Opis: „mama trójki dzieci". Inicjały: MK.
- Adres: ul. Kwiatowa 12, Warszawa.
- Dokumenty (w tej kolejności, pierwszy na przodzie stosu):
  1. **mDowód** – ważny do 20.05.2031. Pola: imię, nazwisko, PESEL `91071427765` (wrażliwe), data urodzenia 14.07.1991, seria i numer `MCAA 10432` (wrażliwe).
  2. **mPrawo jazdy** – kat. B, ważne do 30.06.2035, punkty karne: 5.
  3. **Karta Dużej Rodziny** – ważna bezterminowo, numer `0000000 00001 01 001`. „Moi bliscy” (każdy wiersz otwiera kartę tej osoby z jej numerem `0000000 00001 0X 001` i fikcyjnym PESEL-em): Tomasz Kowalski (mąż, bezterminowo), Zofia (córka, do `{D+2900:num}`), Antoni (syn, do `{D+4000:num}`), Helena (córka, do `{D+6500:num}`). Imiona poza Heleną są wymyślone na potrzeby tej listy.
  4. **Pojazd** – Toyota Corolla 1.8 Hybrid, WX 4521K, srebrna. OC: Warta, do `D+12`. Badanie do 12.04.2027. Status karty: ostrzeżenie „OC do {D+12}".
- Główna sprawa: `marta-us` (odpowiedź na pismo).
- Nadchodzi:
  - „Kończy się OC Toyoty Corolli" – `D+12`. Szczegół: „Polisa w Warcie. Zwykle przedłuża się sama, jeśli jej nie wypowiesz." `[W]` Źródła: rejestr pojazdów (UFG), dokument „Pojazd".
  - „Podatek od nieruchomości, IV rata" – 210 zł, `D+20`. Źródła: decyzja Urzędu m.st. Warszawy w Skrzynce.
- Toczy się bez udziału:
  - „800+ dla Heleny" – „ZUS rozpatruje", wysłane `D-7`.
- Skrzynka: pismo `marta-us-wezwanie` (nieprzeczytane, `D-1`), „Decyzja podatkowa 2026" (przeczytane, `D-200`).
- Wskazówki w panelu: „Dokończ sprawę z Urzędu Skarbowego i zobacz, co aplikacja robi z fakturą na inną osobę." / „Włącz brak połączenia i spróbuj wysłać." / „Otwórz pojazd w Dokumentach i sprawdź, skąd aplikacja wie o OC."
- Podpowiedzi asystenta: „Co to za pismo z Urzędu Skarbowego?", „Co będzie, jeśli nie odpowiem w terminie?", „Kiedy kończy się OC?", „Ile mam punktów karnych?".

### Jan Wiśniewski (`jan`)

- Wołacz: Janie. Płeć: M. Kraków, 43 lata. Opis: „własna firma, troje dzieci". Inicjały: JW.
- Adres: ul. Wielicka 28 m. 15, Kraków. Firma: „Jan Wiśniewski Usługi Transportowe".
- Dokumenty:
  1. **mDowód** – ważny do 20.05.2030. PESEL `83051203455`, ur. 12.05.1983, nr `MCBB 20871`.
  2. **mPrawo jazdy** – kat. B, C, ważne do 30.09.2033, punkty: 0.
  3. **Pojazdy** – Skoda Octavia Combi, KR 7G210 (OC: PZU, do 02.03.2027) oraz VW Transporter, KR 2M884, w leasingu (OC: Allianz, do `D+16`). Status: ostrzeżenie „OC Transportera do {D+16}".
  4. **Karta Dużej Rodziny** – bezterminowo, numer `0000000 00002 01 001`. „Moi bliscy” (jak u Marty, numery `0000000 00002 0X 001`): Anna Wiśniewska (żona, bezterminowo), Igor (syn, do `{D+2200:num}`), Maja (córka, do `{D+3300:num}`), Jakub (syn, do `{D+4700:num}`). Imiona poza Igorem są wymyślone na potrzeby tej listy.
- Główna sprawa: `jan-vat` (odpowiedź na pismo).
- Nadchodzi:
  - „Składki ZUS za {M-1}" – 1 926,76 zł, `D+3`.
  - „Kończy się OC Transportera" – `D+16`. Szczegół: „Auto jest w leasingu. Ubezpieczenie uzgodnij z leasingodawcą."
- Toczy się bez udziału:
  - „Paszport dla Igora" – „Urząd przygotowuje dokument", wniosek z `D-12`.
- Skrzynka: `jan-vat-wezwanie` (nieprzeczytane, `D-2`).
- Wskazówki: „Odpowiedz urzędowi w sprawie VAT. Wybierz »Nie wiem, muszę sprawdzić« i zobacz, co się stanie." / „Zapisz szkic, odśwież stronę i wróć." / „Zapytaj asystenta o składki ZUS."
- Podpowiedzi asystenta: „Czego chce ode mnie Urząd Skarbowy?", „Ile mam do zapłaty w ZUS?", „Kiedy kończy się OC Transportera?", „Zgubiłem portfel".

### Ewa Nowak (`ewa`)

- Wołacz: Ewo. Płeć: K. Lublin, 57 lat. Opis: „nauczycielka, opiekuje się mamą". Inicjały: EN.
- Adres: ul. Narutowicza 18 m. 3, Lublin.
- Dokumenty:
  1. **mDowód** – dowód osobisty ważny do `D+18`. Status: alarm „Dowód traci ważność {D+18}". PESEL `69020312845`, ur. 03.02.1969, nr `MCCC 55219`.
  2. **mPrawo jazdy** – kat. B, bezterminowe, punkty: 0.
  3. **Pojazd** – Fiat Panda 1.2, LU 5521P, czerwony. OC: Link4, do 14.06.2027. Badanie techniczne do `D+21`. Status: ostrzeżenie „Badanie do {D+21}".
- Główna sprawa: `ewa-dowod` (wniosek).
- Nadchodzi:
  - „Badanie techniczne Fiata Pandy" – `D+21`.
- Toczy się bez udziału:
  - „Upoważnienie do recept mamy" – „Aktywne w Internetowym Koncie Pacjenta", od `D-40`.
- Skrzynka: „Informacja z ZUS o emeryturze" (nieprzeczytane, `D-3`): „Wiek emerytalny osiągniesz 03.02.2029."
- Wskazówki: „Złóż wniosek o nowy dowód. Na pytaniu o dane wybierz »Coś się zmieniło«." / „Włącz większy tekst w profilu i przejdź sprawę jeszcze raz." / „Po wysłaniu zobacz, co aplikacja mówi o wizycie w urzędzie."
- Podpowiedzi asystenta: „Mój dowód traci ważność, co mam zrobić?", „Czy muszę iść do urzędu?", „Kiedy mam badanie techniczne?", „Dostałam dziwnego SMS-a".

### Kacper Zieliński (`kacper`)

- Wołacz: Kacprze. Płeć: M. Gdańsk, 20 lat. Opis: „student, prawo jazdy od stycznia". Inicjały: KZ.
- Adres: ul. Grunwaldzka 102 m. 7, Gdańsk.
- Dokumenty:
  1. **mLegitymacja studencka** – Politechnika Gdańska, nr albumu 198442, ważna do 31.03.2027.
  2. **mDowód** – ważny do 02.04.2034. PESEL `06232141719`, ur. 21.03.2006, nr `MCDD 22041`.
  3. **mPrawo jazdy** – kat. B, okres próbny do 14.01.2028, punkty: 3. Status: ostrzeżenie „3 z 20 punktów".
  4. **Pojazd** – Volkswagen Golf IV 1.4, GD 8K113, czarny. OC: Ergo Hestia, do 01.02.2027.
- Główna sprawa: `kacper-mandat` (płatność).
- Nadchodzi:
  - „Punkty karne: 3 z 20" – bez terminu. Szczegół: „W okresie próbnym limit to 20 punktów." `[W]`
- Toczy się bez udziału:
  - „Stypendium rektora" – „Przyznane, 1 100 zł miesięcznie", decyzja z `D-9`.
- Skrzynka: „Decyzja o stypendium rektora" (nieprzeczytane, `D-9`).
- Wskazówki: „Zapłać mandat i zobacz różnicę między »zapłacone« a »zaksięgowane«." / „Na pierwszym pytaniu wybierz »Nie zgadzam się«." / „Pokaż legitymację bez rozmowy z asystentem."
- Podpowiedzi asystenta: „Ile mam punktów karnych?", „Jak zapłacić mandat?", „Do kiedy ważna jest legitymacja?", „Zgubiłem portfel".

### Zuzanna Wójcik (`zuzanna`)

- Wołacz: Zuzanno. Płeć: K. Poznań, 24 lata. Opis: „po pedagogice, za tydzień zaczyna pracę w przedszkolu". Inicjały: ZW. Portret wygenerowany, fikcyjny.
- Adres: ul. Głogowska 51 m. 12, Poznań.
- Dokumenty:
  1. **mDowód** – ważny do 19.07.2031. PESEL `02261403846`, ur. 14.06.2002, nr `MCEE 31877`.
  2. **mPrawo jazdy** – kat. B od 05.09.2020, ważne do 05.09.2035.
  Zaświadczenie o niekaralności nie jest dokumentem w Dokumentach: to plik PDF w zakończonej sprawie („Pokaż zaświadczenie (PDF)") i załącznik w piśmie z KRK. Ekran „Kopia PDF" pokazuje stronę „Informacja o osobie z Krajowego Rejestru Karnego" (dane osoby z mDowodu, cel wybrany we wniosku, treść „Osoba o podanych danych nie figuruje w kartotece karnej", data wydania, kod QR, znak „WZÓR" i dopisek, że to wzór w prototypie). Przy papierowym zaświadczeniu pliku nie ma, a tekst mówi, gdzie czeka (sąd) albo że poszło listem poleconym.
- Główna sprawa: `zuzanna-krk` (wniosek z opłatą 20 zł).
- Toczy się bez udziału: „Ulga dla młodych w PIT" – „Do 26. urodzin nie zapłacisz podatku od pensji".
- Skrzynka: „Dokumenty przed rozpoczęciem pracy" od Przedszkola nr 54 w Poznaniu (`D-1`, prosi o zaświadczenie z KRK przed `D+7`, art. 21 ustawy o przeciwdziałaniu zagrożeniom przestępczością na tle seksualnym). Po wydaniu: „Zaświadczenie o niekaralności jest gotowe" od Krajowego Rejestru Karnego.
- Wskazówki: „Złóż wniosek o zaświadczenie o niekaralności i zapłać 20 zł." / „Po wysłaniu pokaż w panelu, że zaświadczenie jest gotowe." / „Otwórz gotową sprawę albo pismo z KRK i pokaż zaświadczenie w PDF."
- Podpowiedzi asystenta: „Potrzebuję zaświadczenia o niekaralności", „Czy muszę iść do sądu po zaświadczenie?", „Ile kosztuje zaświadczenie o niekaralności?".

### Bartosz Mazur (`bartek`)

- Wołacz: Bartoszu. Płeć: M. Wrocław, 17 lat. Opis: „uczeń liceum, jeździ skuterem, zapisuje się na kurs prawa jazdy". Inicjały: BM. Portret wygenerowany, fikcyjny.
- Adres: ul. Legnicka 33 m. 4, Wrocław.
- Dokumenty:
  1. **mDowód** – ważny do 20.04.2031. PESEL `09241204574`, ur. 12.04.2009, nr `MCFF 40218`. Na karcie kafelek „Niepełnoletni, 18 lat skończy 12.04.2027".
  2. **mPrawo jazdy** – kat. AM (motorower) od 03.07.2024, bezterminowo.
- Główna sprawa: `bartek-pkk` (wniosek o profil kandydata na kierowcę).
- Toczy się bez udziału: „Ubezpieczenie zdrowotne" – „Zgłosiła Cię mama, jako członka rodziny".
- Skrzynka: pusta.
- Scenariusz kasy samoobsługowej: kod QR z mDowodu, kasa (panel) skanuje, telefon sprawdza twarz; tożsamość się zgadza, ale kasa dostaje „niepełnoletni" i wstrzymuje sprzedaż napoju 18+. Ten sam pokaz u Kacpra kończy się „pełnoletni". Przełącznik „Twarz się nie zgadza" bez aparatu pokazuje w „Teraz" zdjęcie innej osoby (Ewy, u Ewy Jana).
- Wskazówki: „Pokaż kod QR z mDowodu i w panelu wybierz »Kasa skanuje kod«. Telefon sam sprawdzi twarz." / „Bartosz ma 17 lat, więc kasa nie sprzeda napoju 18+. Ten sam pokaz u Kacpra kończy się zakupem." / „Złóż wniosek o profil kandydata na kierowcę ze zgodą mamy."
- Podpowiedzi asystenta: „Chcę zrobić prawo jazdy", „Jak potwierdzić wiek przy kasie?", „Do kiedy jest ważny mój dowód?".

## Sprawy główne

Wspólne dla wszystkich: po potwierdzeniu status „wysłane", numer w formacie `{prefiks}-{rok}-{4 cyfry}`, notatka „Teraz nie musisz nic robić. Dam znać, gdy …".

### `marta-us` – odpowiedź na wezwanie Urzędu Skarbowego

- Rodzaj: odpowiedź na pismo. Instytucja: Urząd Skarbowy Warszawa-Mokotów. Termin: `D+6`. Sygnatura: DKP.4120.118.{rok}.
- Tytuł: „Urząd prosi o 3 faktury do ulgi w PIT-37".
- W skrócie: „Urząd chce zobaczyć faktury za docieplenie domu, które odliczyłaś w zeznaniu za 2025 rok." Źródło: pismo `marta-us-wezwanie`.
- Źródła („Skąd to wiem?"): „Pismo z e-Doręczeń, odebrane {D-1}", „Zeznanie PIT-37 za 2025 rok", „3 faktury w Twoich plikach".
- Etapy osi: Pismo odebrane → Odpowiedź przygotowana → Podpisane i wysłane → Doręczenie („czekamy, zwykle do 2 dni") → Decyzja urzędu.
- Pytania:
  1. **Potwierdzenie.** „Czy to pismo dotyczy Ciebie i tej ulgi?" Fakty: Adresat – Marta Kowalska; Nadawca – Urząd Skarbowy Warszawa-Mokotów; Sprawa – ulga termomodernizacyjna, PIT-37 za 2025; Urząd prosi o – faktury za docieplenie domu. Tak: „Tak, to moja sprawa". Nie: „Nie, to pomyłka". Wyjście przy „nie": tytuł „Nie odpowiadaj przez aplikację", treść „Jeśli pismo trafiło do Ciebie przez pomyłkę, skontaktuj się z urzędem, który je wysłał. Niczego nie wysłałam." Dlaczego pytam: „Zanim cokolwiek przygotuję, chcę mieć pewność, że to Twoja sprawa."
  2. **Załączniki z decyzją.** „Jedna faktura jest na Jana Kowalskiego. Dołączyć ją?" Pozycje: „Docieplenie ścian" (marzec 2025, 18 400 zł), „Wymiana okien" (kwiecień 2025, 14 200 zł), „Docieplenie dachu" (maj 2025, 8 700 zł, oznaczona: „na Jana Kowalskiego"). Tak: „Tak, dołącz wszystkie 3". Nie: „Nie, wyślij tylko 2". Link: „Pokaż tę fakturę". Dlaczego pytam: „Faktura jest wystawiona na inną osobę niż Ty. Urząd może ją potraktować inaczej, więc nie decyduję za Ciebie."
  3. **Tekst.** „Czy treść odpowiedzi jest w porządku?" Szkic: „W odpowiedzi na wezwanie z dnia {D-5} przekazuję faktury dokumentujące wydatki na termomodernizację domu przy ul. Kwiatowej 12 w Warszawie, ujęte w zeznaniu PIT-37 za 2025 r." Limit 600 znaków. Przyciski: „Zostaw tę treść", „Popraw treść". Dlaczego pytam: „To Ty podpisujesz odpowiedź, więc treść musi być Twoja."
- Sprawdzenie: Kto wysyła (z mDowodu), Do kogo (z pisma z {D-5}), Treść (szkic asystenta albo „Twoja treść", zmiana → pytanie 3), Załączniki („3 faktury, 41 300 zł" albo „2 faktury, 32 600 zł", z Twoich plików, zmiana → pytanie 2).
- Skutek: „Urząd dostanie odpowiedź przez e-Doręczenia. Wysłanego pisma nie da się cofnąć."
- Potwierdzenie: przycisk „Podpisz i wyślij do urzędu", przytrzymanie „Przytrzymaj, żeby podpisać", dopisek „Symulacja. Podpis nie jest prawdziwy."
- Po wysłaniu: „Wysłane", „Numer nadania ED-{rok}-{4 cyfry}", notatka „… gdy urząd potwierdzi odbiór."
- Pismo `marta-us-wezwanie`: nadawca „Urząd Skarbowy Warszawa-Mokotów", temat „Wezwanie do przedłożenia dokumentów", data pisma `D-5`, odebrane `D-1`. Treść (3 akapity): wezwanie do przedłożenia faktur dokumentujących wydatki odliczone w ramach ulgi termomodernizacyjnej w PIT-37 za 2025 r.; termin 7 dni od odebrania; odpowiedź można złożyć przez e-Doręczenia.

### `jan-vat` – wyjaśnienia w sprawie VAT

- Rodzaj: odpowiedź na pismo. Instytucja: Urząd Skarbowy Kraków-Podgórze. Termin: `D+5`.
- Tytuł: „Urząd pyta o jedną fakturę w VAT za {M-3}".
- W skrócie: „W Twoim pliku JPK za {M-3} jedna faktura zakupu ma inną kwotę niż u sprzedawcy. Urząd prosi o wyjaśnienie." Źródło: pismo `jan-vat-wezwanie`.
- Źródła: „Pismo z e-Doręczeń, odebrane {D-2}", „Plik JPK_V7M za {M-3}", „Faktura FV 114/08 w Twoich plikach".
- Etapy: Pismo odebrane → Wyjaśnienie przygotowane → Podpisane i wysłane → Doręczenie → Odpowiedź urzędu.
- Pytania:
  1. **Potwierdzenie.** „Czy to pismo dotyczy Twojej firmy?" Fakty: Firma – Jan Wiśniewski Usługi Transportowe; Nadawca – US Kraków-Podgórze; Okres – {M-3}; Faktura – FV 114/08, u Ciebie 1 230,00 zł, u sprzedawcy 1 320,00 zł. Tak: „Tak, to moja firma". Nie: „Nie, to pomyłka". Wyjście jak u Marty (forma męska: „Niczego nie wysłałem" → asystent mówi o sobie w formie neutralnej: „Nic nie zostało wysłane.").
  2. **Wybór.** „Która kwota jest prawidłowa?" Opcje: „1 320,00 zł – jak u sprzedawcy" (dopisek „pomyłka w moim pliku"), „1 230,00 zł – jak w moim pliku" (dopisek „sprzedawca ma błąd"), „Nie wiem, muszę sprawdzić". Trzecia opcja zapisuje szkic i wraca do sprawy z komunikatem „Szkic zapisany. Wróć, gdy sprawdzisz fakturę." Dlaczego pytam: „Od tej odpowiedzi zależy treść wyjaśnienia. Nie zgaduję kwot."
  3. **Załączniki bez decyzji.** „Co dołączyć do wyjaśnienia?" Pozycje (obie domyślnie zaznaczone, można odznaczyć): „Faktura FV 114/08" (PDF, 1 strona), „Potwierdzenie przelewu" ({M-3}, 1 320,00 zł). Przycisk: „Dalej". Bez żadnego załącznika przycisk brzmi „Dalej bez załączników".
  4. **Tekst.** „Czy treść wyjaśnienia jest w porządku?" Szkic zależy od pytania 2. Dla 1 320: „Wyjaśniam, że prawidłowa kwota faktury FV 114/08 to 1 320,00 zł. W pliku JPK_V7M za {M-3} wpisałem kwotę omyłkowo. Złożę korektę pliku." Dla 1 230: „Wyjaśniam, że kwota faktury FV 114/08 w moich dokumentach to 1 230,00 zł. Załączam fakturę i potwierdzenie przelewu."
- Sprawdzenie: Kto wysyła (z mDowodu, z nazwą firmy), Do kogo (z pisma), Prawidłowa kwota (Twój wybór, zmiana → 2), Treść (zmiana → 4), Załączniki (zmiana → 3).
- Skutek, potwierdzenie i wynik jak w `marta-us`.
- Pismo `jan-vat-wezwanie`: temat „Wezwanie do złożenia wyjaśnień", data `D-6`, odebrane `D-2`.

### `ewa-dowod` – wniosek o nowy dowód osobisty

- Rodzaj: wniosek. Instytucja: Urząd Miasta Lublin. Termin: `D+18` (dzień utraty ważności).
- Tytuł: „Twój dowód traci ważność {D+18}".
- W skrócie: „Dowód osobisty przestaje być ważny za 18 dni. Wniosek o nowy możesz złożyć tutaj. Potem trzeba raz przyjść do urzędu, żeby złożyć odciski palców i podpis." `[W]` Źródło: dane mDowodu.
- Źródła: „Data ważności w Twoim dowodzie", „Rejestr Dowodów Osobistych".
- Etapy: Wniosek przygotowany → Podpisany i wysłany → Wizyta w urzędzie („do 30 dni od wysłania" `[W]`) → Dowód gotowy → Odbiór.
- Pytania:
  1. **Potwierdzenie.** „Czy Twoje dane są aktualne?" Fakty: Imię i nazwisko – Ewa Nowak; Adres – ul. Narutowicza 18 m. 3, Lublin; Dowód – ważny do {D+18}. Tak: „Tak, są aktualne". Nie: „Coś się zmieniło". Wyjście: tytuł „Najpierw trzeba zaktualizować dane", treść „Zmianę nazwiska lub innych danych zgłasza się przed złożeniem wniosku. Tego kroku prototyp nie pokazuje. Wniosek nie został wysłany."
  2. **Plik.** „Dodaj zdjęcie do dowodu" Opis: „Zdjęcie musi być aktualne, zrobione w ciągu ostatnich 6 miesięcy." `[W]` Przyciski: „Dodaj zdjęcie" (symulacja: wstawia „zdjecie-do-dowodu.jpg" z podglądem w postaci inicjałów i dopiskiem „Przykładowy plik"), po dodaniu „Dalej" i „Usuń". Dlaczego pytam: „Zdjęcie trafia na nowy dowód."
  3. **Wybór.** „W którym urzędzie złożysz odciski palców i odbierzesz dowód?" Opcje (dopisek „adresy przykładowe"): „Biuro Obsługi Mieszkańców, ul. Wieniawska 14", „Biuro Obsługi Mieszkańców, ul. Filaretów 44", „Biuro Obsługi Mieszkańców, ul. Kleeberga 12a". Przycisk: „Wybierz ten urząd".
- Sprawdzenie: Kto składa (z mDowodu), Adres (z mDowodu), Zdjęcie (z Twoich plików, zmiana → 2), Urząd (Twój wybór, zmiana → 3).
- Skutek: „Urząd dostanie Twój wniosek. Dotychczasowy dowód pozostaje ważny do {D+18}."
- Potwierdzenie: „Podpisz i wyślij wniosek".
- Po wysłaniu: „Wniosek wysłany", „Numer wniosku DO-{rok}-{4 cyfry}". Aktualny etap: „Wizyta w urzędzie". Notatka: „Teraz Twoja kolej: przyjdź do wybranego urzędu w ciągu 30 dni. Weź dotychczasowy dowód." `[W]` Przyciski: „Wróć do Dziś", „Pokaż, co wysłałam".
- Uwaga dla budujących: to jedyna sprawa, w której po wysłaniu następny krok należy do osoby. Na „Dziś" sprawa zostaje w kaflu głównym ze stanem „Wizyta w urzędzie do {D+30}" i przyciskiem „Zobacz szczegóły".

### `kacper-mandat` – zapłata mandatu

- Rodzaj: płatność. Instytucja: Komenda Miejska Policji w Gdańsku. Termin: `D+5`.
- Tytuł: „Mandat 200 zł do zapłaty".
- W skrócie: „Dostałeś mandat za przekroczenie prędkości o 18 km/h. Do zapłaty jest 200 zł. Dopisano 3 punkty karne." Źródło: mandat.
- Źródła: „Mandat z {D-2} w ewidencji kierowców", „Twoje mPrawo jazdy".
- Etapy: Mandat wystawiony → Zapłacony → Zaksięgowanie („zwykle do 3 dni roboczych") → Zamknięty.
- Pytania:
  1. **Potwierdzenie.** „Czy to Twój mandat?" Fakty: Kierowca – Kacper Zieliński; Kiedy – {D-2}, 16:20; Gdzie – Gdańsk, al. Grunwaldzka; Za co – prędkość o 18 km/h za duża; Kwota – 200 zł; Punkty – 3. Tak: „Tak, mój". Nie: „Nie zgadzam się". Wyjście: tytuł „Tego nie załatwisz w prototypie", treść „Jeśli nie zgadzasz się z mandatem, sprawę rozpatruje sąd. Prototyp nie pokazuje tej ścieżki. Nic nie zostało zapłacone." `[W]`
  2. **Wybór.** „Jak chcesz zapłacić?" Opcje: „BLIK", „Karta zapisana w telefonie", „Przelew z banku". Przycisk: „Wybierz". Dopisek pod listą: „Symulacja. Żadne pieniądze nie zostaną pobrane."
- Sprawdzenie: Kto płaci (z mDowodu), Komu (z mandatu: Komenda Miejska Policji w Gdańsku), Kwota 200,00 zł (z mandatu), Tytuł „Mandat seria CD nr 1184220" (z mandatu), Sposób płatności (Twój wybór, zmiana → 2).
- Skutek: „Z Twojego konta zejdzie 200,00 zł. Zapłaty mandatu nie da się cofnąć."
- Potwierdzenie: „Zapłać 200,00 zł", przytrzymanie „Przytrzymaj, żeby zapłacić".
- Po wysłaniu: „Zapłacone", „Numer płatności MP-{rok}-{4 cyfry}". Aktualny etap: „Zaksięgowanie". Notatka: „… gdy płatność zostanie zaksięgowana."

### `zuzanna-krk` – zaświadczenie o niekaralności

- Dziś: e-KRK z profilem zaufanym, 20 zł, plik XML (gov.pl). Wzór z Diia (витяг про несудимість): dane z rejestrów, sprawdzenie automatyczne, wynik w aplikacji z kodem QR i na e-mail.
- Rodzaj: wniosek. Instytucja: Krajowy Rejestr Karny. Termin: `D+7` (pierwszy dzień pracy).
- Tytuł: „Przedszkole prosi o zaświadczenie o niekaralności".
- Etapy: Wniosek przygotowany → Opłacony i wysłany → Sprawdzanie w rejestrze („zwykle tego samego dnia") → Zaświadczenie gotowe.
- Ekran powitalny przed pytaniami (jak w Diia): „Witaj, Zuzanno", co trzeba podać (cel, dane osobowe z mDowodu i PESEL, kontakt, forma, odbiór), czas („zwykle tego samego dnia, czasem dłużej") i ceny: elektroniczne 20 zł, papierowe 30 zł. Przycisk „Rozpocznij"; sprawa zaczyna się dopiero po nim.
- Pytania: 1. Potwierdzenie danych (imię i nazwisko, nazwisko rodowe, urodzona, imiona rodziców, PESEL; „Coś się nie zgadza" kończy w urzędzie gminy). 2. Cel (10 celów jak w formularzu KRK i w Diia: praca z dziećmi, zatrudnienie, służba publiczna, licencja, broń, przetarg, adopcja, obywatelstwo, wiza, inny). 3. Forma: elektroniczne (20 zł) / papierowe z odbiorem w sądzie (30 zł) / papierowe pocztą (30 zł). 4. Płatność: BLIK / karta / przelew.
- Skutek i przycisk z kwotą zależną od formy: „Z Twojego konta zejdzie {kwota}…", „Zapłać {kwota} i wyślij". Papierowe zaświadczenie nie trafia do Dokumentów ani do Skrzynki.
- Menu „⋯" w przebiegu każdej sprawy: Pytania i odpowiedzi (asystent o tę sprawę), Pomoc, Oceń usługę (1–5 gwiazdek).
- Po etapie „Zaświadczenie gotowe": przycisk „Pokaż zaświadczenie (PDF)" w sprawie i pismo z KRK z załącznikiem PDF w Skrzynce (tylko przy formie elektronicznej).

### `bartek-pkk` – profil kandydata na kierowcę

- Rodzaj: wniosek, bezpłatny. Instytucja: Urząd Miejski Wrocławia. Termin: `D+21` (zapis do szkoły jazdy).
- Etapy: Wniosek przygotowany → Podpisany i wysłany → Nadanie numeru profilu („zwykle do 2 dni roboczych") → Profil gotowy.
- Wynik: sam numer PKK (20 cyfr, `2026 0264 1512 7834 0519`) z przyciskiem kopiowania. Profil to wpis w systemie kierowców, bez papieru ani PDF; szkoła jazdy sprawdza go po numerze.
- Pytania: 1. Potwierdzenie danych (kategoria B). 2. Orzeczenie lekarskie (plik PDF: przycisk „Dodaj plik", ikona dokumentu zamiast twarzy). 3. Zdjęcie (plik). 4. Zgoda rodzica (mama albo tata potwierdzi w swoim mObywatelu), bo Bartosz ma 17 lat.

## Usługi

- **Wyciągi** (Sprawy urzędowe): gotowe PDF i zamawianie wyciągów z rejestrów. Dostępność z danych osoby: wszyscy zameldowanie i akt urodzenia; dorośli niezaleganie w podatkach; z dochodem zaświadczenie o dochodach (wszyscy oprócz Bartosza); małżeństwo: Marta, Jan; księga wieczysta: Marta (dom przy Kwiatowej 12, hipoteka); firma (CEIDG, ZUS): Jan. Gotowe przed pokazem: Marta zaświadczenie o dochodach (40 dni temu), Jan wyciąg z CEIDG i ZUS (9 dni temu). Asystent: „Pokaż moje wyciągi”, „Potrzebuję zaświadczenia o zameldowaniu” (reguła `extract`).

Kolejność grup i pozycji. `→ sprawa` otwiera sprawę, gdy należy do wybranej osoby, w przeciwnym razie ekran „Poza zakresem prototypu".

- **Dla Ciebie** (tylko pozycje powiązane ze sprawami i terminami wybranej osoby, budowane z danych).
- **Ochrona danych:** Zastrzeż PESEL, Zastrzeż dokument, Bezpiecznie w sieci, Sprawdź dowód, Sprawdź PESEL.
- **Sprawy urzędowe:** Dowód osobisty (→ `ewa-dowod`), Paszport, Rodzina (lista jak w mObywatelu: Zgłoś urodzenie dziecka, Paszport dla dziecka, Karta Dużej Rodziny, gdy osoba ją ma), Odpowiedz na pismo (→ `marta-us`, `jan-vat`), Księgi wieczyste.
- **Kierowcy:** Punkty karne, Mandaty (→ `kacper-mandat`), Sprawdź OC, mStłuczka.
- **Zdrowie:** Recepty, mojeIKP, Zagrożenia zdrowia publicznego.
- **Bezpieczeństwo:** Poradnik bezpieczeństwa, Szkolenia obronne.

Każda pozycja ma jedno zdanie opisu na ekranie „Poza zakresem prototypu" (np. Zastrzeż PESEL: „Blokuje użycie Twojego numeru PESEL, na przykład przy zaciąganiu kredytu.").

## Asystent: przygotowane odpowiedzi

Dopasowanie po słowach kluczowych po zamianie na małe litery i usunięciu polskich znaków. Kolejność ma znaczenie: pierwsza pasująca reguła wygrywa. Reguły z kontekstem sprawy mają pierwszeństwo.

| Reguła | Słowa kluczowe (dowolne z) | Odpowiedź | Źródła | Akcje |
|---|---|---|---|---|
| `service` | kontekst usługi (z ekranu usługi spoza pokazu) + „zalatw", „uslug", „co moge" | Nazwa i opis usługi, że w pokazie jej nie da się otworzyć, i która sprawa działa | — | „Otwórz sprawę" |
| `case-what` | „co to za", „co jest w", „czego chce", „o co chodzi" + (kontekst sprawy albo „pism", „urzad", „mandat", „dowod traci") | Skrót sprawy głównej osoby („W skrócie") i termin | źródła sprawy | „Otwórz sprawę" |
| `case-ignore` | „jesli nie", „nie odpowiem", „nie zaplace", „co bedzie" | „Termin mija {D+n}. Nie wiem, co urząd zrobi po terminie w Twojej sprawie, więc nie będę zgadywać. Najbezpieczniej odpowiedzieć przed terminem." | źródła sprawy | „Otwórz sprawę" |
| `case-how` | „jak zaplacic", „co mam zrobic", „jak odpowiedziec", „zlozyc wniosek" | „Przeprowadzę Cię przez to w kilku pytaniach. Na końcu wszystko sprawdzisz przed wysłaniem." | – | „Otwórz sprawę" |
| `lost` | „zgubi", „portfel", „ukradl" (przed regułami dokumentów, żeby „zgubię legitymację" nie dostało daty ważności) | „Najpierw warto zastrzec dokument i PESEL. W prototypie te usługi są tylko pokazane." | – | „Przejdź do usługi: Zastrzeż dokument" |
| `points` | „punkt" | Liczba punktów z mPrawa jazdy. Dla Kacpra dodatkowo limit 20 w okresie próbnym. | mPrawo jazdy | „Pokaż dokument" |
| `oc` | „oc", „ubezpiecz" | Data końca OC pojazdu (każdego, jeśli jest kilka) | rejestr pojazdów | „Pokaż dokument" |
| `inspection` | „badanie", „przeglad" | Data badania technicznego | rejestr pojazdów | „Pokaż dokument" |
| `id-valid` | „dowod" + („wazn", „kiedy") | Data ważności dowodu | mDowód | „Pokaż dokument" |
| `student` | „legitymacj" | Tylko Kacper: ważność legitymacji. Inne osoby: „Nie widzę legitymacji studenckiej w Twoich dokumentach." | mLegitymacja | „Pokaż dokument" |
| `kdr-extend` | (kontekst KDR albo „karta duzej", „kdr") + „przedluz" | „Karta dziecka jest ważna do 18. urodzin. Jeśli dziecko dalej się uczy, kartę można przedłużyć do 25. roku życia: w urzędzie gminy albo przez Emp@tię składasz wniosek z zaświadczeniem ze szkoły lub uczelni." i karta dziecka, która kończy się najwcześniej. `[W]` | Ustawa o Karcie Dużej Rodziny | „Pokaż dokument" |
| `kdr-discounts` | (kontekst KDR albo nazwa karty) + „znizk", „ulg" | Ulgi z ustawy: kolej 37%/49% dla rodziców, paszport 75%/50%, bezpłatny wstęp do parków narodowych; zniżki partnerów w „Znajdź zniżki" i Emp@tii. `[W]` | Tańsze wakacje z Kartą Dużej Rodziny (Strona gov.pl) | „Znajdź zniżki" (karta z arkuszem zniżek) |
| `kdr-valid` | (kontekst KDR albo nazwa karty) + „wazn", „kiedy" | Ważność karty osoby i lista kart bliskich z datami | Karta Dużej Rodziny | „Pokaż dokument" |
| `zus` | „zus", „skladk" | Tylko Jan: kwota i termin składek. Inne osoby: brak dopasowania | termin z Dziś | – |
| `sms` | „sms", „oszust", „dziwn" | „Nie klikaj linków z wiadomości. Podejrzany SMS możesz zgłosić w usłudze Bezpiecznie w sieci." | – | „Przejdź do usługi: Bezpiecznie w sieci" |
| `hello` | „czesc", „dzien dobry", „pomoz", „w czym" | Lista czterech podpowiedzi osoby | – | – |
| `krk` | („niekaraln", „rejestr karn", „krk" albo „zaswiadczen" + sąd lub pracodawca) + pytanie („ile", „czy", „jak", „sad", „pokaz"…) | Bez sądu, 20 zł elektroniczne (PDF w aplikacji i na e-mail) albo 30 zł papierowe, dane z mDowodu i PESEL; przy wydanym zaświadczeniu i pytaniu o pokazanie: PDF w sprawie i w piśmie z KRK | Krajowy Rejestr Karny | „Otwórz sprawę" |
| `age` | „pelnolet", „potwierdzic wiek", „samoobslug", „energetyk", „alkohol" | Kod QR z mDowodu, kasa skanuje, telefon sprawdza twarz, kasa dostaje tylko odpowiedź 18+ | mDowód | „Pokaż kod QR" |
| `fallback` | (reszta) | „Na to pytanie nie mam przygotowanej odpowiedzi w tej wersji. Zobacz Usługi albo zapytaj o swoją sprawę, dokumenty lub terminy." | – | „Otwórz Usługi" |

## Teksty wspólne

- Powitanie: 5:00–17:59 „Dzień dobry, {wołacz}", 18:00–4:59 „Dobry wieczór, {wołacz}".
- Stan pod powitaniem: „Jedna sprawa czeka na Ciebie." / „Nic nie wymaga dziś Twojej decyzji."
- Kafel, przycisk: nowa „Zacznij", szkic „Dokończ sprawę", wynik nieznany „Sprawdź status".
- Kafel, szkic: „Szkic, pytanie {n} z {m}".
- Wysyłanie: „Wysyłam…".
- Wynik nieznany: tytuł „Nie wiemy, czy dotarło", treść „Połączenie zostało przerwane w trakcie wysyłania. Zanim spróbujesz ponownie, sprawdzę, czy urząd już to ma.", przycisk „Sprawdź status". Po sprawdzeniu bez połączenia: „Nadal brak połączenia. Spróbuj za chwilę." Po sprawdzeniu z połączeniem: „Urząd tego nie ma. Możesz wysłać ponownie." i przycisk „Wyślij ponownie".
- Zapis szkicu: „Szkic zapisany. Wrócisz do tego samego pytania."
- Poza zakresem: tytuł „Poza zakresem prototypu", treść „Ten prototyp pokazuje jedną sprawę dla każdej osoby. {opis usługi}", przycisk „Wróć".
- Stopka czatu: „Odpowiedzi sztucznej inteligencji mogą zawierać błędy. Dane w prototypie są fikcyjne."
- O prototypie: „Niezależna koncepcja konkursowa zespołu studentów KUL. To nie jest aplikacja mObywatel ani usługa administracji publicznej. Osoby, pisma i numery są fikcyjne. Nic nie jest wysyłane do urzędów."
