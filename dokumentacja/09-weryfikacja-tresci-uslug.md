# Weryfikacja treści czterech usług

**Data sprawdzenia: 2026-11-17, Europe/Warsaw.** Zakres: zgodność komunikatów i modelu potwierdzenia w lokalnym prototypie z publicznymi opisami usług. To przegląd copy i logiki demonstracji, nie porada prawna ani pełna analiza obowiązujących przepisów. Nie zmieniano implementacji i nie wykonywano rzeczywistych czynności urzędowych.

## Wynik przeglądu

| Obszar | Ocena treści prototypu | Priorytet korekty |
| --- | --- | --- |
| Portfel / dowód | Funkcje istnieją, ale komunikat łączy odrębne operacje i ich skutki; nie sprawdza rodzaju dokumentu ani kontekstu utraty. | Wysoki |
| mStłuczka | Warunki i pieczęć mają oparcie w źródłach. Stan „potwierdzone” nie ma w demonstracji dowodu potwierdzenia drugiej strony; anulowanie wymiany nie zatrzymuje scenariusza. | Wysoki |
| PCC przy zakupie auta | Rachunek 2% × 62 000 zł jest poprawny. Przedstawienie go jako ustalonej należności bez kwalifikacji transakcji jest przedwczesne; reguła „firma na fakturę” zbyt uproszczona. | Wysoki |
| Punkty Kacpra | Stała odpowiedź 5/24 jest sprzeczna z profilem demonstracyjnym 3/20 i informacją o pierwszym prawie jazdy od stycznia 2026. | Wysoki |

## 1. Zastrzeżenie SDZ, zawieszenie e-dowodu, unieważnienie i PESEL

**Obserwacja kodu:** [scenarios.js:15](../koncepcja_ze_strony_konkursu/mobywatel-ai/mockup/scenarios.js#L15) proponuje jednocześnie zastrzeżenie w bankach i blokadę na 14 dni; linia 16 dodaje zapewnienie o natychmiastowej widoczności dla banków i operatorów. Linie 41–42 oraz 59 wiążą automatyczne zastrzeżenie PESEL z samym unieważnieniem dokumentu.

**Źródła:** gov.pl opisuje zawieszenie ważności **e-dowodu**, czyli dokumentu z warstwą elektroniczną, na maksymalnie 14 dni kalendarzowych. To rozwiązanie na sytuację spodziewanego odnalezienia; brak cofnięcia zawieszenia prowadzi do trwałego unieważnienia. [MSWiA — zawieszenie, aktualizacja 31.12.2025](https://www.gov.pl/web/gov/zglos-zawieszenie-lub-cofnij-zawieszenie-swojego-e-dowodu)

ZBP potwierdza możliwość zastrzegania dokumentu w SDZ przez mObywatela oraz cofnięcia zastrzeżenia wykonanego tym kanałem. Powiadomienie dotyczy podmiotów korzystających z SDZ. Źródło nie daje uniwersalnej gwarancji, że każdy bank i operator zobaczy status natychmiast. [ZBP, 06.02.2026](https://www.zbp.pl/aktualnosci/wydarzenia/zastrzez-dokument-w-aplikacji-mobywatel)

Gov.pl opisuje zastrzeżenie PESEL z urzędu przy zgłoszeniu utraty dowodu lub podejrzenia nieuprawnionego wykorzystania danych osoby pełnoletniej. Przy zawieszeniu dowodu zastrzeżenie PESEL jest odrębną możliwością. [MSWiA — informacje o dowodzie, aktualizacja 16.02.2026](https://www.gov.pl/web/gov/dowod-osobisty-informacje)

**Wniosek dla copy:** pokazać osobno „Zastrzeż dokument w SDZ”, „Zawieś ważność e-dowodu” i „Zgłoś utratę dokumentu”, z odrębnym skutkiem oraz wynikiem każdej operacji. Wspólna karta podsumowania może być projektem koncepcji, ale nie dowodzi wspólnej, atomowej transakcji. Przed propozycją zawieszenia ustalić, czy to e-dowód i czy użytkownik spodziewa się odnalezienia. Zamiast zapewnienia o wszystkich operatorach użyć komunikatu o przekazaniu zastrzeżenia do SDZ. Automatyczny PESEL w ścieżce zgłoszenia utraty pełnoletniego ma podstawę w opisie usługi; zdanie „bo dowód został unieważniony” jest szersze niż potwierdzony warunek i wymaga doprecyzowania.

## 2. mStłuczka: warunki, wymiana danych i potwierdzenie

**Obserwacja kodu:** [scenarios.js:77](../koncepcja_ze_strony_konkursu/mobywatel-ai/mockup/scenarios.js#L77) wymienia aplikację obu stron, polską rejestrację i zgodę co do sprawcy; wcześniejszy krok pyta o rannych. W linii 78 callback `.then(...)` nie sprawdza wyniku `przyjmijFlow`. Tymczasem [znak.js:41](../koncepcja_ze_strony_konkursu/mobywatel-ai/mockup/znak.js#L41) zamyka okno wynikiem `ok:false`, a linia 116 rozwiązuje obietnicę tym wynikiem. Mimo anulowania scenariusz przechodzi do stałych danych Piotra Nowaka. Linie 89–90 pokazują potwierdzenie obu stron po jednej lokalnej akcji.

**Źródła:** MC opisuje zgodę uczestników co do ról, aplikację obu stron, polską rejestrację i zdarzenie bez rannych, w którym uszkodzone zostały tylko pojazdy. Opisuje też PDF podpisany kwalifikowanym certyfikatem ministra właściwego ds. informatyzacji, służącym potwierdzeniu autentyczności i integralności dokumentu. Oświadczenie i zgłoszenie szkody są odrębnymi funkcjami. [MC — opis mStłuczki; data publikacji niewidoczna w odczytanej stronie](https://www.gov.pl/web/cyfryzacja/mstluczka-koniec-papierowych-formalnosci-po-kolizji-drogowej-dla-uzytkownikow-aplikacji-mobywatel)

Policja wskazuje dwa pojazdy, wymianę QR lub kodem oraz **odrębne potwierdzenie prawdziwości i zgodności danych przez każdą stronę po wymianie**. [KPP Nowy Tomyśl, 28.11.2025](https://nowy-tomysl.policja.gov.pl/w15/aktualnosci/271068,Bez-papieru-bez-nerwow-stluczke-zglosisz-telefonem.html)

**Wniosek dla copy i demonstracji:** zachować informację o pieczęci jako opis rzeczywistej usługi, ale w makiecie oznaczyć wynik jako symulację. Rozdzielić stany „czekam na dane”, „dane odebrane”, „potwierdzone przez Ciebie”, „czekam na drugiego uczestnika” i dopiero „oświadczenie potwierdzone”. Anulowanie nie może ujawniać komunikatu o odebraniu danych. Warunki kwalifikacji powinny uwzględniać dwa pojazdy oraz zakres szkód; pytanie wyłącznie o rannych nie sprawdza całego opisanego zakresu. Nie potwierdzono, aby zamknięcie wymiany lub jedna zgoda lokalna mogły zastąpić potwierdzenie drugiej osoby.

## 3. PCC: stawka, podstawa i kwalifikacja transakcji

**Obserwacja kodu:** [scenarios.js:113](../koncepcja_ze_strony_konkursu/mobywatel-ai/mockup/scenarios.js#L113) podaje 1 240 zł przy wartości 62 000 zł, termin 14 dni i wyłączenie przy zakupie od firmy na fakturę. Scenariusz wcześniej nie ustala rodzaju sprzedaży, traktowania VAT, wartości rynkowej ani ewentualnego zwolnienia. Nie należy więc streszczać tej obserwacji jako błędu samej stawki lub arytmetyki.

**Źródła:** MF wskazuje stawkę 2% dla sprzedaży rzeczy ruchomych. [Stawki PCC, publikacja i aktualizacja 15.12.2025](https://podatki.gov.pl/podatki-osobiste/pcc/stawki-i-limity) Podstawą przy sprzedaży jest wartość rynkowa. Wyłączenia zależą m.in. od opodatkowania lub zwolnienia z VAT **z tytułu danej czynności**, a nie od samego wystawienia dokumentu nazwanego fakturą. [Informacje podstawowe PCC, publikacja i aktualizacja 15.12.2025](https://podatki.gov.pl/podatki-osobiste/pcc/informacje-podstawowe) MF wymienia również zwolnienia, w tym dla sprzedaży rzeczy ruchomych przy podstawie nieprzekraczającej 1 000 zł. [Ulgi i zwolnienia PCC, publikacja i aktualizacja 15.12.2025](https://podatki.gov.pl/podatki-osobiste/pcc/ulgi-i-zwolnienia)

**Wniosek dla copy:** przed wynikiem ustalić fakty potrzebne do kwalifikacji transakcji, a nie tylko kategorię sprzedawcy. Przykład można zachować w formie warunkowej: „Jeśli ta transakcja podlega PCC według stawki 2%, a wartość rynkowa wynosi 62 000 zł, obliczenie daje 1 240 zł”. Kwota i wartość powinny mieć jawne pochodzenie oraz możliwość korekty. Nie przedstawiać „zakupu prywatnego” jako reguły bez wyjątków, a „firmy na fakturę” jako uniwersalnego testu. Przegląd nie rozstrzyga zobowiązania podatkowego konkretnego kupującego ani kompletności wszystkich zwolnień.

## 4. Punkty karne: Kacper 3/20 a odpowiedź 5/24

**Obserwacja kodu:** [osoby.js:63](../koncepcja_ze_strony_konkursu/mobywatel-ai/mockup/osoby.js#L63) podaje dla Kacpra pierwsze prawo jazdy wydane 14.01.2026, 3 punkty i limit 20 w pierwszym roku. [scenarios.js:170](../koncepcja_ze_strony_konkursu/mobywatel-ai/mockup/scenarios.js#L170) dla każdego użytkownika zwraca jednak 5 punktów, limit 24 i stałą datę usunięcia 12.05.2027.

**Źródło:** gov.pl rozróżnia przekroczenie 24 punktów przy prawie jazdy posiadanym ponad rok oraz przekroczenie 20 punktów przy pierwszym prawie jazdy posiadanym krócej niż rok. Opis usuwania punktów zależy od rodzaju rozstrzygnięcia; w wskazanych przypadkach mandatu istotna jest data zapłaty, a nie sama data wykroczenia. [Sprawdź swoje punkty karne, aktualizacja 23.07.2026](https://www.gov.pl/web/gov/sprawdz-swoje-punkty-karne)

**Wniosek dla copy:** na datę demonstracji w 2026 r. odpowiedź dla tak zdefiniowanej persony powinna być spójna z jej 3 punktami i pierwszym rokiem uprawnień. Nie dopisywać, że skutki następują już przy dokładnie 20 punktach: źródło mówi o **przekroczeniu**. Termin usunięcia musi wynikać z odpowiednich danych, a nie ze stałej daty wydarzenia. Gdy tych danych brak, UI powinno ujawnić brak potwierdzenia terminu. To zarówno problem zgodności copy, jak i spójności danych demonstracyjnych; nie dowód błędu ewidencji CEPiK.

## Minimalny zakres korekty przed prezentacją

1. Nazwać i potwierdzać oddzielnie skutki SDZ, zawieszenia e-dowodu i zgłoszenia utraty; doprecyzować warunki automatycznego PESEL.
2. Zatrzymać mStłuczkę po anulowaniu i pokazać rzeczywiste oczekiwanie na drugą stronę albo jawny tryb symulacji.
3. Obliczenie PCC pokazać jako przykład warunkowy do czasu zebrania niezbędnych informacji.
4. Odpowiedź o punktach oprzeć na wybranej personie; nie wyznaczać terminu usunięcia bez danych, od których zależy.

Źródła służą do oceny komunikatów. Nie potwierdzają, że lokalny prototyp ma integrację z którymkolwiek z wymienionych systemów lub że widoczny w nim sukces jest rzeczywistą transakcją.
