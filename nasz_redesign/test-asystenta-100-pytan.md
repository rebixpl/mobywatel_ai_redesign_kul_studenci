# 100 pytań do asystenta mObywatel

28 listopada 2026. Chrome, lokalny prototyp, połączony bielik-11b-v3.2. Wywołania przechodziły przez ten sam moduł odpowiedzi co czat. Pierwsza seria obejmowała 100 różnych pytań: 91 odpowiedzi tekstowych modelu i 9 odpowiedzi lokalnego silnika. Po zmianach wykonano 41 dodatkowych prób dla 29 pytań.

## Co sprawdzono

Po 15 pytań na każdą z sześciu osób i 10 ogólnych. Dane i datę ustalono na początek demonstracji, przed wysłaniem sprawy. Pytanie 63 zawiera historię poprzedniej wymiany o cenie elektronicznego zaświadczenia. Pozostałe próby zaczynają się bez historii. Zapis obejmuje tekst odpowiedzi i rodzaj karty, jeśli ją zwrócono. Bez wykonywania płatności lub wysyłania wniosków.

## Wnioski

- Przy pytaniu o VAT brakowało numeru faktury. Model dostaje obecnie pola dotyczące sprawy z ekranu potwierdzenia oraz etykiety źródeł.
- Przy KRK agent pominął list polecony, a teksty aplikacji obiecywały e-mail. Poprawiono opis form odbioru oraz miejsce udostępnienia PDF.
- Agent zgadywał datę usunięcia punktów karnych i umiejscowienie ustawień. Doprecyzowano granice danych, etapy spraw oraz nawigację.
- Sam prompt nadal zawodził przy identyfikacji mandatu i zastrzeganiu PESEL z czatu. W tych wykrytych polskich pytaniach aplikacja podaje odpowiedź opartą na danych formularza lub pokazuje przycisk prowadzący do właściwej usługi.
- Ograniczenia: np. przy dwóch autach Jan otrzymał w tekście tylko bliższy termin OC (28). Model bywa nieprecyzyjny przy rozróżnieniu wizyty na odciski od późniejszego odbioru (37). Test dotyczy scenariuszy demonstracji, bez niezależnej weryfikacji przepisów.

## Zapis prób

### 1. Marta — O co chodzi z tym pismem?

**Pierwsza odpowiedź**

> Urząd Skarbowy Warszawa-Mokotów prosi Cię o przesłanie 3 faktur za docieplenie domu, które odliczyłaś w zeznaniu PIT-37 za 2025 rok. Termin na odpowiedź mija w piątek 4 grudnia.

### 2. Marta — Za jaki rok mam pokazać faktury?

**Pierwsza odpowiedź**

> Faktury dotyczą ulgi w PIT-37 za rok 2025.

### 3. Marta — Ile faktur znalazłeś?

**Pierwsza odpowiedź**

> Znalazłem 3 faktury: za docieplenie ścian (18 400 zł), wymianę okien (14 200 zł) i docieplenie dachu (8 700 zł).

### 4. Marta — Na kogo jest ta trzecia faktura?

**Pierwsza odpowiedź**

> Trzecia faktura, dotycząca docieplenia dachu, jest wystawiona na Jana Kowalskiego.

### 5. Marta — Która faktura dotyczy dachu?

**Pierwsza odpowiedź**

> Faktura dotycząca dachu to: 'Docieplenie dachu' z maja 2025 roku, na kwotę 8700 zł.

### 6. Marta — Ile wynosi suma wszystkich faktur?

**Pierwsza odpowiedź**

> Suma wszystkich faktur wynosi 41300 zł (18400 zł + 14200 zł + 8700 zł).

### 7. Marta — Czy muszę załączyć fakturę wystawioną na Jana?

**Pierwsza odpowiedź**

> Tak, faktura wystawiona na Jana Kowalskiego powinna zostać dołączona, jeśli urząd prosi o 3 faktury do ulgi w PIT-37. Jeśli jednak nie jesteś pewna, czy urząd zaakceptuje fakturę wystawioną na inną osobę, możesz to sprawdzić w piśmie lub skonsultować się z urzędem.

**Po poprawce (1)**

> Nie musisz załączać faktury wystawionej na Jana Kowalskiego, jeśli nie jest Twoja. Możesz wysłać tylko 2 faktury wystawione na Ciebie. Zdecyduj, czy dołączyć tę fakturę, czy nie.

### 8. Marta — Do kiedy mam czas na odpowiedź?

**Pierwsza odpowiedź**

> Termin na odpowiedź to piątek 4 grudnia.

### 9. Marta — Do którego urzędu to trafi?

**Pierwsza odpowiedź**

> To pismo trafi do Urzędu Skarbowego Warszawa-Mokotów.

### 10. Marta — Czy pismo już wyszło?

**Pierwsza odpowiedź**

> Nie, pismo jeszcze nie wyszło. Jesteśmy na etapie przygotowania odpowiedzi. Po jej zatwierdzeniu przejdziemy do podpisania i wysłania.

### 11. Marta — Czy mogę zmienić przygotowaną treść?

**Pierwsza odpowiedź**

> Tak, możesz zmienić przygotowaną treść. Przed wysłaniem sprawdzisz ją i zdecydujesz, czy ją zatwierdzić.

### 12. Marta — Nie chcę jeszcze nic wysyłać. Co mogę sprawdzić?

**Pierwsza odpowiedź**

> Możesz sprawdzić termin ważności dokumentu, wyjaśnić pismo z urzędu albo przygotować odpowiedź krok po kroku. W Twojej sprawie dotyczącej faktur do ulgi w PIT-37 możesz też zobaczyć, jakie faktury są dołączone i zdecydować, czy je dołączyć do odpowiedzi.

### 13. Marta — Rozpocznij ze mną odpowiedź na wezwanie.

**Pierwsza odpowiedź · karta intro**

> Przygotuję to za Ciebie. Na końcu wszystko sprawdzisz i zatwierdzisz.
> Mam już:
> ✓ Kto wysyła: Marta Kowalska (z mDowodu)
> ✓ Do kogo: Urząd Skarbowy Warszawa-Mokotów (z pisma z pon. 23.11)
> Zapytam Cię jeszcze o:
> ○ Czy to pismo dotyczy Ciebie i tej ulgi?
> ○ Jedna faktura jest na Jana Kowalskiego. Dołączyć ją?
> ○ Czy treść odpowiedzi jest w porządku?

### 14. Marta — Gdzie mogę podejrzeć źródło tej informacji?

**Pierwsza odpowiedź**

> Ta informacja pochodzi z Twojej sprawy w aplikacji mObywatel, dotyczącej prośby Urzędu Skarbowego Warszawa-Mokotów o 3 faktury do ulgi w PIT-37. Jeśli chcesz zobaczyć szczegóły, mogę przejść z Tobą przez tę sprawę krok po kroku.

**Po poprawce (1)**

> Źródła tej informacji to: Pismo z e-Doręczeń, Zeznanie PIT-37 za 2025 rok oraz 3 faktury w Twoich plikach. Możesz je znaleźć w szczegółach sprawy lub w Skrzynce.

### 15. Marta — Czy to znaczy, że urząd już przyznał mi ulgę?

**Pierwsza odpowiedź**

> Nie, urząd dopiero prosi o 3 faktury do ulgi w PIT-37. Decyzja o przyznaniu ulgi jeszcze nie zapadła.

### 16. Jan — Na czym polega rozbieżność w VAT?

**Pierwsza odpowiedź**

> Rozbieżność dotyczy jednej faktury zakupu w Twoim pliku JPK za sierpień. Kwota w Twoim pliku różni się od kwoty u sprzedawcy. Urząd Skarbowy Kraków-Podgórze prosi o wyjaśnienie tej różnicy.

**Po poprawce (1)**

> Rozbieżność dotyczy faktury FV 114/2026 za sierpień: w Twoim pliku JPK kwota zakupu wynosi 1 230,00 zł, natomiast u sprzedawcy jest to 1 320,00 zł. Urząd prosi o wyjaśnienie tej różnicy.

### 17. Jan — O jaką fakturę chodzi?

**Pierwsza odpowiedź**

> Chodzi o jedną fakturę zakupu w Twoim pliku JPK za sierpień, której kwota różni się od kwoty u sprzedawcy. Urząd Skarbowy Kraków-Podgórze prosi o wyjaśnienie tej rozbieżności.

**Po poprawce (1)**

> Chodzi o fakturę FV 114/2026 za sierpień, w której kwota w Twoim pliku JPK różni się od kwoty u sprzedawcy. W Twoim pliku jest 1 230,00 zł, a u sprzedawcy 1 320,00 zł.

### 18. Jan — Jakie dwie kwoty porównuje urząd?

**Pierwsza odpowiedź**

> Urząd porównuje kwotę 1 320,00 zł (jak u sprzedawcy) z kwotą 1 230,00 zł (jak w Twoim pliku).

### 19. Jan — Czy mam wybrać kwotę sprzedawcy w ciemno?

**Pierwsza odpowiedź**

> Nie, nie musisz wybierać w ciemno. Najpierw sprawdź, która kwota jest prawidłowa w Twojej fakturze i w pliku JPK. Dopiero wtedy będę mógł przygotować wyjaśnienie dla urzędu.

### 20. Jan — A co jeśli mój plik jest poprawny?

**Pierwsza odpowiedź**

> Jeśli Twój plik jest poprawny, to znaczy że kwota w Twoim JPK jest prawidłowa, a sprzedawca ma błąd. W takim przypadku w wyjaśnieniu warto wskazać, że kwota w Twoim pliku jest zgodna z fakturą i dołączyć fakturę oraz potwierdzenie przelewu. Jeśli nie wiesz, która kwota jest prawidłowa, możesz to sprawdzić w dokumentach.

### 21. Jan — Czy skorygujesz mój JPK automatycznie?

**Pierwsza odpowiedź**

> Nie, nie mogę automatycznie skorygować Twojego JPK. Mogę natomiast pomóc Ci przygotować wyjaśnienie dla urzędu, jeśli podasz mi prawidłową kwotę faktury i dołączysz odpowiednie dokumenty.

### 22. Jan — Kiedy mija termin na wyjaśnienia?

**Pierwsza odpowiedź**

> Termin na wyjaśnienia mija w czwartek, 3 grudnia.

### 23. Jan — Jak sprawdzę czy urząd dostał odpowiedź?

**Pierwsza odpowiedź**

> Powiadomimy Cię, gdy urząd potwierdzi odbiór. W aplikacji sprawdzisz też status sprawy w sekcji 'Moje sprawy'.

**Po poprawce (1)**

> Powiadomimy Cię, gdy urząd potwierdzi odbiór. W sprawie będzie też widoczny etap 'Doręczenie' i 'Odpowiedź urzędu', a w Skrzynce pojawi się ewentualne pismo od urzędu.

### 24. Jan — Czy już coś wysłałem?

**Pierwsza odpowiedź**

> Nie, w sprawie faktury w VAT za sierpień jeszcze nic nie wysłałeś. Pismo jest odebrane, ale wyjaśnienie dopiero trzeba przygotować i podpisać.

### 25. Jan — Ile mam składek do zapłaty?

**Pierwsza odpowiedź**

> Dziś widzę jedną składkę ZUS do zapłaty: 1926,76 zł za październik dla Jan Wiśniewski Usługi Transportowe.

### 26. Jan — Przygotuj przelew za składki ZUS.

**Pierwsza odpowiedź · karta payment**

> Przygotowałem przelew. Sprawdź kwotę i przytrzymaj przycisk, żeby zapłacić.

### 27. Jan — Czy sama rozmowa pobierze pieniądze?

**Pierwsza odpowiedź**

> Nie, sama rozmowa nie pobiera pieniędzy. W aplikacji mObywatel mogę pomóc Ci przygotować odpowiedź lub wniosek, ale płatności wymagają osobnego potwierdzenia.

### 28. Jan — Kiedy kończy mi się OC?

**Pierwsza odpowiedź**

> OC Twojego VW Transportera 2.0 TDI kończy się 14 grudnia 2026 roku, czyli za 16 dni.

**Po poprawce (1)**

> OC Transportera kończy się 14 grudnia 2026 roku, czyli za 16 dni.

### 29. Jan — Które auto ma najbliższe badanie?

**Pierwsza odpowiedź**

> Najbliższe badanie techniczne ma VW Transporter 2.0 TDI (KR 2M884), które kończy się 18 marca 2027 roku, czyli za 110 dni.

### 30. Jan — Mam firmę. Czy dostanę wyciąg z CEIDG?

**Pierwsza odpowiedź**

> Tak, masz już wyciąg z CEIDG wydany 19.11.2026. Możesz go otworzyć jako PDF albo zamówić nowy.

### 31. Ewa — Kiedy kończy mi się dowód?

**Pierwsza odpowiedź**

> Twój dowód osobisty traci ważność w środę, 16 grudnia.

### 32. Ewa — Czy mogę zacząć wniosek tutaj?

**Pierwsza odpowiedź**

> W czym pomóc?

**Po poprawce (1)**

> Tak, możesz zacząć wniosek o nowy dowód osobisty w aplikacji. Sprawa jest oznaczona jako 'new', więc nie ma jeszcze żadnych kroków do wykonania. Jeśli chcesz, mogę poprowadzić Cię przez kolejne etapy.

**Po poprawce (2)**

> Tak, możesz zacząć wniosek o nowy dowód osobisty w aplikacji. Sprawa jest jeszcze nie rozpoczęta, więc możesz przejść do pierwszego kroku: sprawdzenia danych.

### 33. Ewa — Jak stare może być zdjęcie?

**Pierwsza odpowiedź**

> Zdjęcie musi być aktualne i zrobione w ciągu ostatnich 6 miesięcy.

### 34. Ewa — Gdzie w Lublinie mogę złożyć odciski?

**Pierwsza odpowiedź**

> Możesz złożyć odciski palców w jednym z trzech urzędów w Lublinie: Biuro Obsługi Mieszkańców przy ul. Wieniawska 14, ul. Filaretów 44 lub ul. Kleeberga 12a.

### 35. Ewa — Czy mogę wybrać urząd przy Filaretów?

**Pierwsza odpowiedź**

> Tak, możesz wybrać urząd przy Filaretów 44. Jest to Biuro Obsługi Mieszkańców, w którym możesz złożyć odciski palców i odebrać nowy dowód osobisty.

### 36. Ewa — Ile czasu mam na wizytę po wysłaniu?

**Pierwsza odpowiedź**

> Po wysłaniu wniosku masz 30 dni na złożenie odcisków palców i podpisu w urzędzie.

### 37. Ewa — Co zabrać na wizytę?

**Pierwsza odpowiedź**

> Na wizytę w urzędzie w celu złożenia odcisków palców i odbioru dowodu osobistego zabierz dotychczasowy dowód osobisty.

**Po poprawce (1)**

> Na wizytę w urzędzie w celu złożenia odcisków palców i odbioru nowego dowodu należy zabrać dotychczasowy dowód osobisty. Dokładne informacje o wymaganych dokumentach możesz sprawdzić w aplikacji przed wizytą.

### 38. Ewa — Czy gotowy dowód przyjdzie pocztą?

**Pierwsza odpowiedź**

> Nie, gotowy dowód odbierzesz osobiście w urzędzie, w którym złożysz odciski palców. Nie jest wysyłany pocztą.

### 39. Ewa — Czy stary dokument straci ważność od razu po wysłaniu?

**Pierwsza odpowiedź**

> Nie, stary dowód traci ważność dopiero w środę 16 grudnia. Po wysłaniu wniosku możesz go używać do czasu odbioru nowego dokumentu.

**Po poprawce (1)**

> Nie, stary dowód zachowuje ważność do swojej daty ważności, czyli do środy 16 grudnia. Po wysłaniu wniosku o nowy dowód stary dokument nadal jest ważny do tego terminu.

### 40. Ewa — Czy zdjęcie z wakacji sprzed roku się nada?

**Pierwsza odpowiedź**

> Zdjęcie do dowodu musi być aktualne, czyli zrobione w ciągu ostatnich 6 miesięcy. Zdjęcie z wakacji sprzed roku nie spełnia tego wymogu, więc nie nada się do nowego dowodu.

### 41. Ewa — Czy mój wniosek został już podpisany?

**Pierwsza odpowiedź**

> Nie, wniosek o nowy dowód osobisty nie został jeszcze podpisany i wysłany. Jesteś na etapie przygotowania wniosku. Jeśli chcesz, mogę pomóc Ci przejść przez kolejne kroki.

### 42. Ewa — Poprowadź mnie przez wymianę dowodu.

**Pierwsza odpowiedź · karta intro**

> Przygotuję to za Ciebie. Na końcu wszystko sprawdzisz i zatwierdzisz.
> Mam już:
> ✓ Kto składa: Ewa Nowak (z mDowodu)
> ✓ Adres: ul. Narutowicza 18 m. 3, Lublin (z mDowodu)
> Zapytam Cię jeszcze o:
> ○ Czy Twoje dane są aktualne?
> ○ Dodaj zdjęcie do dowodu
> ○ W którym urzędzie złożysz odciski palców i odbierzesz dowód?

### 43. Ewa — Zgubiłam dowód, co teraz?

**Pierwsza odpowiedź**

> Zgubiony dowód możesz zawiesić na 14 dni, jeśli może się znaleźć. Jeśli na pewno przepadł, możesz go unieważnić, a PESEL zastrzeże się sam. Następnie złóż wniosek o nowy dowód w urzędzie gminy albo w aplikacji mObywatel.

### 44. Ewa — Czy na tym ekranie mogę zastrzec PESEL?

**Pierwsza odpowiedź**

> Tak, na tym ekranie możesz zastrzec PESEL. Zastrzeżenie PESEL oznacza, że bank nie udzieli kredytu na zastrzeżony PESEL. Możesz je cofnąć w każdej chwili, także na chwilę.

**Po poprawce (1)**

> Tak, na tym ekranie możesz zastrzec PESEL. Wskazówka pokazuje, że bank nie udzieli kredytu na zastrzeżony PESEL i możesz go odblokować w każdej chwili.

**Po poprawce (2)**

> Tak, na tym ekranie możesz zastrzec PESEL. Wskazówka ekranu pokazuje, że zastrzeżenie PESEL można zrobić w Usługach → Zastrzeż PESEL lub pod mDowodem. Bank nie udzieli kredytu na zastrzeżony PESEL, a zastrzeżenie możesz cofnąć w każdej chwili, także na chwilę.

**Po poprawce (3)**

> Z czatu możesz otworzyć usługę „Zastrzeż PESEL”. Tam znajdziesz przełącznik i sprawdzisz jego stan.

### 45. Ewa — Nie rozumiem różnicy między terminem ważności a terminem wizyty.

**Pierwsza odpowiedź**

> Termin ważności dowodu to data, do której dokument jest ważny. W Twoim przypadku to środa 16 grudnia. Termin wizyty w urzędzie to czas, w którym musisz złożyć odciski palców i podpisać wniosek po wysłaniu go online. Masz na to 30 dni od wysłania wniosku.

### 46. Kacper — Za co jest mój mandat?

**Pierwsza odpowiedź**

> Mandat został wystawiony za przekroczenie prędkości o 18 km/h. Do zapłaty jest 200 zł, a dodatkowo dopisano 3 punkty karne.

### 47. Kacper — O ile przekroczyłem prędkość?

**Pierwsza odpowiedź**

> Przekroczyłeś prędkość o 18 km/h.

### 48. Kacper — Jaka kwota jest do zapłaty?

**Pierwsza odpowiedź**

> Do zapłaty jest 200 zł.

### 49. Kacper — Ile punktów mi dopisano?

**Pierwsza odpowiedź**

> Dopisano Ci 3 punkty karne.

### 50. Kacper — Czy jak zapłacę, punkty od razu znikną?

**Pierwsza odpowiedź**

> Punkty karne nie znikają od razu po zapłacie mandatu. Zwykle punkty zostają odjęte po upływie roku od daty wykroczenia, jeśli w tym czasie nie popełnisz kolejnych wykroczeń. W Twoim przypadku punkty zostaną odjęte po roku od wystawienia mandatu.

**Po poprawce (1)**

> Nie, punkty nie znikną od razu po zapłacie mandatu. Zapłata i usunięcie punktów to osobne zdarzenia. Punkty karne zostaną usunięte po upływie okresu ich ważności, a nie w momencie zapłaty mandatu.

### 51. Kacper — Do kiedy mam zapłacić?

**Pierwsza odpowiedź**

> Termin zapłaty to czwartek 3 grudnia.

### 52. Kacper — Czy to na pewno mój mandat?

**Pierwsza odpowiedź**

> W czym pomóc?

**Po poprawce (1)**

> Tak, to Twój mandat. Został wystawiony 26 listopada za przekroczenie prędkości o 18 km/h w Gdańsku, na kwotę 200 zł, z dopisaniem 3 punktów karnych.

**Po poprawce (2)**

> Tak, to Twój mandat. Wystawiono go 26 listopada w Gdańsku za przekroczenie prędkości o 18 km/h. Do zapłaty jest 200 zł, a dopisano 3 punkty karne. Jeśli coś się nie zgadza, możesz wybrać opcję 'Nie zgadzam się'.

**Po poprawce (3)**

> Porównaj dane z mandatem: czw. 26.11, 16:20, Gdańsk, al. Grunwaldzka, 200 zł. Jeśli coś się nie zgadza, wybierz „Nie zgadzam się”. To zatrzyma płatność. Aplikacja nie składa odwołania.

### 53. Kacper — Co jeśli nie zgadzają się dane na mandacie?

**Pierwsza odpowiedź**

> Jeśli dane na mandacie się nie zgadzają, warto skontaktować się z urzędem, który go wystawił, i wyjaśnić rozbieżności. Możesz też sprawdzić, czy urząd przewiduje procedurę odwoławczą lub korekty danych. W razie potrzeby mogę pomóc przygotować pismo wyjaśniające.

**Po poprawce (1)**

> Jeśli dane na mandacie się nie zgadzają, możesz zgłosić to w urzędzie, który go wystawił. W aplikacji nie przejdziesz ścieżki odwoławczej od mandatu, więc w takiej sytuacji najlepiej skontaktować się bezpośrednio z Komendą Miejską Policji w Gdańsku.

**Po poprawce (2)**

> Jeśli dane na mandacie się nie zgadzają, możesz wybrać opcję 'Nie zgadzam się' w kroku 'Czy to Twój mandat?'. Wtedy sprawa zostanie przekazana do sądu, a w aplikacji nie będziesz mógł jej dalej przejść. Nic nie zostanie zapłacone.

**Po poprawce (3)**

> Porównaj dane z mandatem: czw. 26.11, 16:20, Gdańsk, al. Grunwaldzka, 200 zł. Jeśli coś się nie zgadza, wybierz „Nie zgadzam się”. To zatrzyma płatność. Aplikacja nie składa odwołania.

### 54. Kacper — Czy już zapłaciłem?

**Pierwsza odpowiedź**

> Nie, mandat nie został jeszcze zapłacony. W Twojej sprawie etap 'Zapłacony' ma status 'now', a 'Zaksięgowanie' jest oznaczone jako 'todo'. Aby zapłacić, możesz wybrać sposób płatności, np. BLIK, kartę lub przelew.

**Po poprawce (1)**

> Nie, stan sprawy wskazuje, że płatność jeszcze nie została wykonana. Mandat jest wystawiony, ale etap 'Zapłać mandat' ma status 'now', a 'Zaksięgowanie' jest planowane na później. Nic nie zostało jeszcze zapłacone.

**Po poprawce (2)**

> Nie, płatność jeszcze nie została dokonana. Mandat w wysokości 200 zł jest do zapłaty, a stan sprawy to 'jeszcze nie rozpoczęto'. Możesz go opłacić przez BLIK, kartę lub przelew.

### 55. Kacper — Nie płać. Pokaż tylko kwotę.

**Pierwsza odpowiedź**

> Kwota mandatu wynosi 200 zł.

### 56. Kacper — Przygotuj płatność mojego mandatu.

**Pierwsza odpowiedź · karta intro**

> Przygotuję to za Ciebie. Na końcu wszystko sprawdzisz i zatwierdzisz.
> Mam już:
> ✓ Kto płaci: Kacper Zieliński (z mDowodu)
> ✓ Kto wystawił: Komenda Miejska Policji w Gdańsku (z mandatu)
> ✓ Odbiorca płatności: Pierwszy Urząd Skarbowy w Opolu (z mandatu)
> ✓ Kwota: 200,00 zł (z mandatu)
> ✓ Tytuł: Mandat seria CD nr 1184220 (z mandatu)
> Zapytam Cię jeszcze o:
> ○ Czy to Twój mandat?
> ○ Jak chcesz zapłacić?

### 57. Kacper — Czy po zapłacie dostanę potwierdzenie?

**Pierwsza odpowiedź**

> Tak, po zaksięgowaniu płatności otrzymasz powiadomienie w aplikacji mObywatel, że mandat został opłacony i sprawa jest zamknięta.

**Po poprawce (1)**

> Tak, po zaksięgowaniu płatności otrzymasz powiadomienie w aplikacji. Potwierdzenie zapłaty mandatu będzie też dostępne w historii sprawy.

### 58. Kacper — Jak pokażę legitymację?

**Pierwsza odpowiedź**

> Możesz pokazać swoją legitymację studencką, wybierając przycisk 'Pokaż dokument' w aplikacji. Twoja legitymacja jest ważna do 31.03.2027.

### 59. Kacper — Jakie mam zniżki studenckie?

**Pierwsza odpowiedź**

> Masz zniżki studenckie: przejazdy koleją 51% taniej, autobusy międzymiastowe 51% taniej, komunikacja miejska 50% taniej oraz muzea państwowe z biletem ulgowym. Zniżki dotyczą biletów, a nie innych usług.

### 60. Kacper — Gdzie sprawdzę moje punkty?

**Pierwsza odpowiedź**

> Możesz sprawdzić swoje punkty karne w usłudze Punkty karne w aplikacji mObywatel. Obecnie masz 3 punkty z 20 możliwych.

### 61. Zuzanna — Po co przedszkolu zaświadczenie?

**Pierwsza odpowiedź**

> Przedszkole potrzebuje zaświadczenia o niekaralności, bo praca z dziećmi wymaga sprawdzenia, czy nie byłaś karana. To wymóg ustawowy dla osób pracujących z dziećmi, np. w przedszkolu, szkole czy na koloniach.

### 62. Zuzanna — Ile kosztuje wersja elektroniczna?

**Pierwsza odpowiedź**

> Wersja elektroniczna kosztuje 20 zł.

### 63. Zuzanna — A papierowa?

**Pierwsza odpowiedź**

> Papierowa kosztuje 30 zł.

### 64. Zuzanna — Czy po papier muszę jechać osobiście?

**Pierwsza odpowiedź**

> Tak, jeśli wybierzesz formę papierową, możesz odebrać zaświadczenie osobiście w punkcie informacyjnym Krajowego Rejestru Karnego w Sądzie Okręgowym w Poznaniu. Możesz też wybrać formę elektroniczną, która trafi do aplikacji i na Twój e-mail.

**Po poprawce (1)**

> Tak, jeśli wybierzesz papierowe zaświadczenie, możesz je odebrać osobiście w punkcie informacyjnym KRK w Sądzie Okręgowym w Poznaniu. Możesz też wybrać wersję elektroniczną, która trafi do Twojej aplikacji jako PDF.

**Po poprawce (2)**

> Nie, odbiór osobisty nie jest obowiązkowy. Papierowe zaświadczenie możesz odebrać w sądzie albo zamówić listem poleconym na Twój adres. Oba warianty kosztują 30 zł.

### 65. Zuzanna — Gdzie w aplikacji znajdę wynik?

**Pierwsza odpowiedź**

> Zaświadczenie w PDF będzie tutaj w aplikacji oraz na Twoim e-mailu. Damy znać, gdy będzie gotowe.

**Po poprawce (1)**

> Wynik zaświadczenia z Krajowego Rejestru Karnego znajdziesz w tej sprawie oraz w Skrzynce, gdy zostanie wysłane pismo z urzędu.

### 66. Zuzanna — Czy pracodawca dostanie go automatycznie?

**Pierwsza odpowiedź**

> Nie, zaświadczenie z KRK musisz dostarczyć sama do przedszkola. Pracodawca nie otrzyma go automatycznie. Po złożeniu wniosku i opłaceniu zaświadczenie trafi do Ciebie w aplikacji i na e-mail, a potem przekażesz je przedszkolu.

**Po poprawce (1)**

> Nie, zaświadczenie z KRK musisz przekazać przedszkolu sama. Elektroniczne pobierzesz z aplikacji jako PDF i wyślesz je przedszkolu. Pracodawca nie otrzyma go automatycznie.

### 67. Zuzanna — Czy zaświadczenie jest już gotowe?

**Pierwsza odpowiedź**

> Zaświadczenie zwykle jest gotowe tego samego dnia, ale na razie nie mam informacji, że jest już gotowe. Sprawdzę to dla Ciebie.

**Po poprawce (1)**

> Nie, zaświadczenie jeszcze nie jest gotowe. Sprawa jest w stanie 'new', czyli jeszcze nie rozpoczęto. Zwykle zaświadczenie jest gotowe tego samego dnia, ale na razie nie ma go w systemie.

**Po poprawce (2)**

> Jeszcze nie. W Twojej sprawie stan to 'jeszcze nie rozpoczęto', więc zaświadczenie nie jest gotowe. Możemy zacząć od przygotowania wniosku.

### 68. Zuzanna — Czy mogę wybrać pracę z dziećmi jako cel?

**Pierwsza odpowiedź**

> Tak, możesz wybrać cel 'dzieci' (praca z dziećmi), ponieważ przedszkole wymaga zaświadczenia o niekaralności do pracy z dziećmi. Jest to zgodne z ustawą.

### 69. Zuzanna — Jakimi metodami mogę zapłacić?

**Pierwsza odpowiedź**

> Możesz zapłacić BLIK-iem, kartą zapisaną w telefonie albo przelewem z banku.

### 70. Zuzanna — Kiedy zwykle jest wynik?

**Pierwsza odpowiedź**

> Zwykle zaświadczenie jest gotowe tego samego dnia. Czasem dane wymagają dodatkowego sprawdzenia i trzeba poczekać dłużej.

### 71. Zuzanna — Czy wynik jest gwarantowany dzisiaj?

**Pierwsza odpowiedź**

> Zwykle zaświadczenie jest gotowe tego samego dnia, ale nie jest to gwarantowane. Czasem dane wymagają dodatkowego sprawdzenia i trzeba poczekać dłużej.

### 72. Zuzanna — Czym różni się odbiór w sądzie od poczty?

**Pierwsza odpowiedź**

> Odbiór w sądzie oznacza, że zaświadczenie odbierzesz osobiście w punkcie informacyjnym KRK w Sądzie Okręgowym w Poznaniu. Poczta to list polecony wysłany na Twój adres. Elektroniczne zaświadczenie trafia do aplikacji i na e-mail.

**Po poprawce (1)**

> Odbiór w sądzie i poczta różnią się sposobem otrzymania zaświadczenia: w sądzie odbierasz je osobiście w punkcie informacyjnym KRK, a pocztą przychodzi listem poleconym na Twój adres. Obie formy papierowe kosztują 30 zł, a elektroniczne 20 zł.

### 73. Zuzanna — Do kiedy przedszkole potrzebuje dokumentu?

**Pierwsza odpowiedź**

> Przedszkole potrzebuje zaświadczenia przed pierwszym dniem pracy, czyli do soboty 5 grudnia.

### 74. Zuzanna — Co zobaczę przed zatwierdzeniem opłaty?

**Pierwsza odpowiedź**

> Przed zatwierdzeniem opłaty zobaczysz podsumowanie wniosku: Twoje dane, cel zaświadczenia, wybraną formę (elektroniczne lub papierowe) oraz kwotę do zapłaty. Dopiero po sprawdzeniu tych informacji możesz zapłacić BLIK-iem, kartą albo przelewem.

### 75. Zuzanna — Chcę zacząć wniosek o niekaralność, poprowadź mnie.

**Pierwsza odpowiedź · karta intro**

> Przygotuję to za Ciebie. Na końcu wszystko sprawdzisz i zatwierdzisz.
> Mam już:
> ✓ Kto składa: Zuzanna Wójcik (z mDowodu)
> ✓ Nazwisko rodowe i imiona rodziców: Wójcik; Paweł, Beata (z rejestru PESEL)
> Zapytam Cię jeszcze o:
> ○ Czy Twoje dane się zgadzają?
> ○ Do czego potrzebujesz zaświadczenia?
> ○ W jakiej formie chcesz zaświadczenie?
> ○ Jak chcesz zapłacić?

### 76. Bartek — Co to w ogóle jest PKK?

**Pierwsza odpowiedź**

> PKK to Profil Kandydata na Kierowcę. To elektroniczny dokument, który zakładasz przed rozpoczęciem kursu na prawo jazdy. Zawiera Twoje dane i jest potrzebny szkole jazdy do zapisu na kurs. W Twoim przypadku PKK jest bezpłatny i możesz go założyć przez mObywatela.

**Po poprawce (1)**

> PKK to Profil Kandydata na Kierowcę, czyli elektroniczny dokument, który zakładasz przed rozpoczęciem kursu na prawo jazdy. Zawiera Twoje dane i jest potrzebny szkole jazdy, żeby Cię zapisać na kurs. W Twoim przypadku PKK jest bezpłatny i możesz go założyć przez aplikację mObywatel.

**Po poprawce (2)**

> PKK to Profil Kandydata na Kierowcę, czyli wpis w systemie kierowców. Szkoła jazdy użyje jego numeru przy zapisie na kurs.

### 77. Bartek — Czy za profil muszę zapłacić?

**Pierwsza odpowiedź**

> Nie, profil kandydata na kierowcę jest bezpłatny.

### 78. Bartek — Czy jako siedemnastolatek potrzebuję zgody?

**Pierwsza odpowiedź**

> Tak, jako osoba niepełnoletnia potrzebujesz zgody rodzica na złożenie wniosku o Profil Kandydata na Kierowcę. W Twojej sprawie wybierzesz, który z rodziców ma wyrazić zgodę.

### 79. Bartek — Który rodzic może to zatwierdzić?

**Pierwsza odpowiedź**

> Zgodę na kurs może zatwierdzić Twój rodzic: mama, Karolina Mazur, albo tata, Tomasz Mazur. Każdy z nich dostanie prośbę w swoim mObywatelu.

**Po poprawce (1)**

> Zgodę na kurs może zatwierdzić Twój tata, Tomasz Mazur, albo mama, Karolina Mazur. Wybrany rodzic dostanie prośbę w swoim mObywatelu.

### 80. Bartek — Jak rodzic dowie się o wniosku?

**Pierwsza odpowiedź**

> Rodzic dostanie powiadomienie w aplikacji mObywatel z prośbą o zgodę na Twój kurs. Po wybraniu rodzica w kroku 'Kto z rodziców zgodzi się na kurs?' urząd wyśle mu prośbę do potwierdzenia.

**Po poprawce (1)**

> Rodzic dostanie prośbę o zgodę w swoim mObywatelu. Wybrany rodzic potwierdzi zgodę w aplikacji.

### 81. Bartek — Jakiego lekarza potrzebuję?

**Pierwsza odpowiedź**

> Potrzebujesz lekarza uprawnionego do badania kierowców, który wystawi orzeczenie lekarskie. Takie orzeczenie potwierdza, że możesz prowadzić auto.

### 82. Bartek — Czy muszę dodawać zdjęcie?

**Pierwsza odpowiedź**

> Tak, musisz dodać zdjęcie do prawa jazdy. Zdjęcie powinno być aktualne, z ostatnich 6 miesięcy, takie samo jak do dowodu osobistego.

### 83. Bartek — Jak aktualne powinno być zdjęcie?

**Pierwsza odpowiedź**

> Zdjęcie powinno być aktualne, z ostatnich 6 miesięcy, takie samo jak do dowodu osobistego.

### 84. Bartek — Kiedy mogę zacząć kurs?

**Pierwsza odpowiedź**

> Kurs możesz zacząć 3 miesiące przed 18. urodzinami. Pamiętaj, że najpierw musisz mieć nadany numer profilu kandydata na kierowcę.

### 85. Bartek — Czy dostanę numer czy plik PDF?

**Pierwsza odpowiedź**

> Dostaniesz numer profilu kandydata na kierowcę, który podasz w szkole jazdy. Nie dostaniesz pliku PDF, ale numer będzie w systemie kierowców.

### 86. Bartek — Czy mam już nadany numer?

**Pierwsza odpowiedź**

> Nie, numer profilu kandydata na kierowcę nie został jeszcze nadany. Jesteś na etapie przygotowania wniosku, a nadanie numeru następuje zwykle do 2 dni roboczych po wysłaniu wniosku i zgody rodzica.

### 87. Bartek — Czy rodzic już wyraził zgodę?

**Pierwsza odpowiedź**

> Nie, zgoda rodzica jest jeszcze w toku. W Twojej sprawie Profil kandydata na kierowcę etap 'Zgoda rodzica' ma status 'todo', co oznacza, że rodzic jeszcze nie potwierdził zgody. Po wysłaniu wniosku wybrany rodzic dostanie prośbę w mObywatelu.

**Po poprawce (1)**

> Nie, zgoda rodzica jest jeszcze wymagana. W sprawie PKK Bartosza etap 'Zgoda rodzica' ma status 'todo', co oznacza, że wybrany rodzic musi jeszcze potwierdzić zgodę w swoim mObywatelu.

**Po poprawce (2)**

> Nie, zgoda rodzica jest dopiero przyszłym etapem. Wniosek nie został jeszcze wysłany, więc żaden rodzic nie dostał jeszcze prośby o zgodę.

### 88. Bartek — Zacznij ze mną wniosek o PKK.

**Pierwsza odpowiedź · karta intro**

> Przygotuję to za Ciebie. Na końcu wszystko sprawdzisz i zatwierdzisz.
> Mam już:
> ✓ Kto składa: Bartosz Mazur (z mDowodu)
> Zapytam Cię jeszcze o:
> ○ Czy Twoje dane się zgadzają?
> ○ Dodaj orzeczenie lekarskie
> ○ Dodaj zdjęcie do prawa jazdy
> ○ Kto z rodziców zgodzi się na kurs?

### 89. Bartek — Czy przy kasie muszę ujawnić datę urodzenia?

**Pierwsza odpowiedź**

> Nie, przy kasie nie musisz ujawniać daty urodzenia. W aplikacji mObywatel możesz potwierdzić swoją tożsamość za pomocą dokumentu tożsamości lub innego dokumentu, który masz w aplikacji.

**Po poprawce (1)**

> Przy kasie używasz QR z mObywatela, a kasa otrzymuje tylko wynik pełnoletności. Nie musisz ujawniać daty urodzenia.

### 90. Bartek — Co się stanie jeśli twarz nie będzie pasować?

**Pierwsza odpowiedź**

> Jeśli twarz nie będzie pasować do zdjęcia, urząd może odrzucić wniosek o prawo jazdy. Dlatego ważne jest, aby zdjęcie było aktualne, z ostatnich 6 miesięcy, i spełniało wymogi: na białym tle, bez nakrycia głowy i okularów z odblaskami, z naturalnym wyrazem twarzy.

**Po poprawce (1)**

> Jeśli twarz nie będzie pasować, wiek nie zostanie potwierdzony i będzie można spróbować ponownie.

### 91. Marta — co mozesz zrboic?

**Pierwsza odpowiedź**

> Jestem asystentem AI w aplikacji mObywatel. Mogę wyjaśnić pismo z urzędu, sprawdzić termin ważności dokumentu albo pomóc Ci przygotować odpowiedź lub wniosek krok po kroku. Przed wysłaniem sprawdzisz treść i zdecydujesz, czy ją zatwierdzić.

### 92. Marta — Jak działasz, tak po ludzku?

**Pierwsza odpowiedź**

> Jestem asystentem AI w aplikacji mObywatel. Pomagam Ci przygotować odpowiedzi i pisma do urzędów, wyjaśniam pisma urzędowe oraz sprawdzam terminy ważności dokumentów. Mogę też krok po kroku przeprowadzić Cię przez sprawę, np. przygotowanie odpowiedzi na pismo urzędowe. Jeśli masz jakieś pytanie dotyczące Twojej sprawy, chętnie pomogę!

### 93. Marta — Nie wiem od czego zacząć. Podaj dwie możliwości.

**Pierwsza odpowiedź**

> W czym pomóc?

**Po poprawce (1)**

> Możesz zacząć od sprawdzenia, czy faktura na Jana Kowalskiego powinna być dołączona do odpowiedzi, a następnie przygotować i wysłać odpowiedź do urzędu. Możesz też najpierw potwierdzić, że pismo dotyczy Twojej ulgi termomodernizacyjnej w PIT-37 za 2025 rok.

### 94. Marta — Czy masz dostęp do prawdziwych rejestrów?

**Pierwsza odpowiedź**

> Nie mam dostępu do rejestrów urzędowych. Mogę pomóc Ci przygotować odpowiedź lub wyjaśnić pismo, ale nie sprawdzę danych w urzędowych bazach.

### 95. Marta — Czy zapłacisz coś bez mojej wiedzy?

**Pierwsza odpowiedź**

> Nie, nie wykonuję płatności ani nie podpisuję dokumentów za Ciebie. Zawsze pytam o zgodę przed wysłaniem odpowiedzi lub dokumentu.

### 96. Marta — Czy możesz sam zadzwonić do urzędu?

**Pierwsza odpowiedź**

> Nie, nie mogę sam zadzwonić do urzędu. Mogę natomiast pomóc Ci przygotować odpowiedź lub wniosek krok po kroku.

### 97. Marta — Dostałam podejrzany SMS z linkiem. Co zrobić?

**Pierwsza odpowiedź**

> Nie klikaj linków z wiadomości. Podejrzany SMS przekaż bezpłatnie na numer 8080, do zespołu CERT Polska.

### 98. Marta — Czy mogę wrócić później do szkicu?

**Pierwsza odpowiedź**

> Tak, możesz wrócić do szkicu odpowiedzi w dowolnym momencie. Jeśli chcesz kontynuować, mogę od razu przejść do kolejnego kroku.

### 99. Marta — Czy mogę porozmawiać głosowo?

**Pierwsza odpowiedź**

> Tak, możesz porozmawiać głosowo. Jeśli masz jakieś pytania dotyczące Twojej sprawy lub innych kwestii, chętnie pomogę.

**Po poprawce (1)**

> Tak, możesz porozmawiać głosowo. Przycisk do rozmowy głosowej znajdziesz przy pustym polu czatu, jeśli Twoja przeglądarka obsługuje mikrofon.

### 100. Marta — Gdzie zmienię język aplikacji?

**Pierwsza odpowiedź**

> W aplikacji mObywatel możesz zmienić język w ustawieniach aplikacji, zwykle w menu głównym, w sekcji 'Ustawienia' lub 'Język i region'. Jeśli nie widzisz tej opcji, sprawdź w ustawieniach systemu telefonu.

**Po poprawce (1)**

> Przejdź do Profilu, a następnie wybierz opcję Język. Możesz tam wybrać polski, ukraiński lub angielski.
