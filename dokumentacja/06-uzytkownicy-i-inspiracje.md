# Użytkownicy, potrzeby i inspiracje

Stan researchu: **17 listopada 2026, Europe/Warsaw**. Dokument stanowi materiał do koncepcji konkursowej. Nie jest raportem z badań użytkowników ani audytem produkcyjnej aplikacji.

Oznaczenia: **F — fakt ze źródła**, **W — wniosek projektowy**, **H — hipoteza do sprawdzenia**. Persony poniżej są **protopersonami**. Imiona, sytuacje i potrzeby indywidualne są konstrukcjami projektowymi; nie pochodzą z wywiadów. Daty, zakres odczytu i ograniczenia źródeł zawiera [rejestr researchu](./07-rejestr-zrodel-research.md).

## 1. Co wiemy o punkcie wyjścia

| Dowód | Co z niego wynika dla projektu |
| --- | --- |
| **F:** MC opisało udostępnienie Wirtualnego asystenta od 31.12.2025, opartego na PLLuM. Asystent udziela wskazówek i kieruje do usług; komunikat wyklucza dostęp do rejestrów i indywidualnych spraw oraz przestrzega przed wpisywaniem danych osobowych. [R01: MC](https://www.gov.pl/web/cyfryzacja/nowa-usluga-w-mobywatelu-wirtualny-asystent-ulatwi-korzystanie-z-uslug-publicznych) | **W:** sam czat AI nie jest już wyróżnikiem. Wartość koncepcji musi być pokazana w konkretnej drodze do załatwienia sprawy. Personalizacja, odczyt danych i wykonanie czynności przez AI wymagają oznaczenia jako projektowane możliwości. |
| **F:** deklaracja Androida z 30.03.2026 podaje częściową zgodność i wymienia m.in. brak niektórych komunikatów czytnika, problemy z fokusem, powiększeniem tekstu i zmianą kolejności przez przeciąganie. [R02: deklaracja](https://www.gov.pl/web/mobywatel-w-aplikacji/dostepnosc) | **W:** scenariusz dostępności powinien przechodzić przez cały proces, łącznie z sukcesem i błędem. Sama większa czcionka nie wystarczy. To zapis deklaracji, nie potwierdzenie występowania tych błędów w najnowszej wersji aplikacji. |
| **F:** GUS podał, że w 2026 r. z narzędzi AI w ostatnich 3 miesiącach korzystało 39,8% osób w wieku 16–74 lata. [R03: GUS](https://publikacje.new.stat.gov.pl/portal-publikacje/spoleczenstwo-informacyjne-w-polsce-w-2026-r) | **W:** nie można zakładać znajomości czatu, promptów ani pojęcia modelu językowego. Początek rozmowy powinien pokazywać przykładowe sprawy i granice pomocy. |
| **F:** W3C opisuje możliwe związane z wiekiem bariery wzroku, sprawności manualnej, słuchu i koncentracji oraz ich zbieżność z potrzebami dostępności. [R05: W3C WAI](https://www.w3.org/WAI/older-users/) | **W:** potrzeby należy badać indywidualnie. Wiek nie uzasadnia automatycznego włączania uproszczonego trybu ani przypisywania braku kompetencji. |
| **F:** komunikat MNiSW z 05.09.2025 opisuje mLegitymację jako podstawową postać legitymacji dla studentów z PESEL od roku akademickiego 2025/2026; karta ELS jest dostępna na wniosek, a student bez PESEL otrzymuje ELS. [R06: MNiSW](https://www.gov.pl/web/nauka/informacja-dotyczaca-zmiany-sposobu-wydawania-legitymacji-studenckich) | **W:** w scenariuszu studenckim trzeba uwzględnić dodanie dokumentu, jego ważność i brak uprawnienia lub dokumentu. Nie wystarczy atrakcyjna karta na ekranie. |
| **F:** usługa danych dziecka wymaga uprawnień rodzica i odpowiedniego powiązania w rejestrze; gov.pl opisuje także sytuację braku dziecka na liście. [R07: karta usługi](https://www.gov.pl/web/gov/sprawdz-swoje-dane-w-rejestrze-pesel) | **W:** wybór osoby, brak dostępu i korekta danych są częścią usługi. AI nie powinno utożsamiać pustej listy z brakiem dzieci. |
| **F:** aktualne materiały UdSC i MOS opisują Dokument ochrony czasowej w mObywatelu; MOS używa również dawnej nazwy Diia.pl. [R08: UdSC](https://www.gov.pl/web/udsc/wazna-informacja-dla-cudzoziemcow-korzystajacych-z-ochrony-czasowej-na-podstawie-zaswiadczen-wydanych-przez-szefa-urzedu-do-spraw-cudzoziemcow), [R09: MOS](https://www.mos.cudzoziemcy.gov.pl/kategorie-informacji/mozliwosci-legalizacji/rozwiazania-ob-ukrainy/ustawa-o-ochronie/szczegolowe-objasnienie/) | **W:** nie wolno projektować jednej identycznej listy dokumentów dla wszystkich cudzoziemców. Język interfejsu, obywatelstwo i uprawnienie do usługi to różne informacje. |

**Ograniczenie danych populacyjnych:** metadane GUS dla wskaźnika e-administracji obejmują osoby 16–74 lata w gospodarstwach domowych. Wyłączają m.in. domy studenckie i domy opieki; udział cudzoziemca wymaga znajomości polskiego. Takich danych nie należy rozciągać na osoby 75+, wszystkich studentów ani osoby nieznające polskiego. [R04: metodologia GUS](https://sdg.gov.pl/statistics_nat/16-4-b/)

## 2. Protopersony i potrzeby do sprawdzenia

Każda protopersona opisuje sytuację, nie całą grupę demograficzną. Jedna osoba może odpowiadać kilku scenariuszom.

| Protopersona — hipoteza | Cel i kontekst użycia | Potrzeby / obawa do sprawdzenia | Co sprawdzić w badaniu |
| --- | --- | --- | --- |
| **H1. Maria, 71 lat, samodzielna użytkowniczka telefonu** | Chce znaleźć właściwą usługę i upewnić się, że wykonała czynność. Korzysta z większego tekstu; bywa pod presją czasu. | Zrozumiałe nazwy, spokojne tempo, widoczny powrót, brak wymogu precyzyjnych gestów. Hipoteza: obawia się przypadkowego zatwierdzenia. Inspiracja potrzeb: R02, R05. | Czy odróżnia propozycję od wykonanego działania? Czy potrafi wycofać się przed zatwierdzeniem? Czy większy tekst zachowuje dostęp do akcji? |
| **H2. Kacper, 21 lat, student z PESEL** | Chce szybko pokazać legitymację i sprawdzić jej ważność. Potrzebuje też pomocy, gdy dokumentu nie widzi. | Krótka droga do dokumentu, jawna ważność, konkretna instrukcja kontaktu z uczelnią. Hipoteza: częste używanie telefonu nie przekłada się na znajomość procedur. Kontekst: R06. | Czy znajdzie dokument bez rozmowy z AI? Czy rozumie przyczynę braku lub nieważności i następny krok? |
| **H3. Anna, 38 lat, rodzic dwojga dzieci** | Chce załatwić sprawę jednego dziecka, a potem kontynuować przerwaną czynność. | Stała informacja, czyjej sprawy dotyczy ekran; wybór dziecka; wyjaśnienie braku danych bez oskarżającego tonu. Kontekst: R07. | Czy nie pomyli osób? Czy odróżni brak uprawnienia od błędu systemu? Czy wie, gdzie wrócić po przerwie? |
| **H4. Olena, 34 lata, osoba korzystająca z ochrony czasowej** | Chce znaleźć właściwy dokument i zrozumieć instrukcję w wybranym języku. | Rozpoznanie aktualnej i dawnej nazwy dokumentu, zachowanie polskiej nazwy urzędowej przy tłumaczeniu, wskazanie źródła. Kontekst: R08, R09. | Czy instrukcja odpowiada jej statusowi? Czy rozumie, które informacje są ogólne i gdzie uzyskać pomoc w konkretnej sprawie? |
| **H5. Amir, 24 lata, student zagraniczny** | Chce sprawdzić, czy może otrzymać dokument w aplikacji; wariant badawczy z PESEL i bez PESEL. | Jasne warunki wejścia i droga alternatywna. Hipoteza: bariera dotyczy równocześnie języka i znajomości administracji. Kontekst: R06, R07. | Czy UI nie obiecuje niedostępnej funkcji? Czy można znaleźć procedurę i pomoc bez ujawniania dodatkowych danych w czacie? |

Potrzeby przekrojowe do uwzględnienia w rekrutacji: użytkownik czytnika ekranu, osoba z ograniczoną sprawnością dłoni, osoba niedosłysząca, osoba z małym ekranem lub starszym telefonem, osoba z przerwanym połączeniem oraz osoba korzystająca w miejscu publicznym. Nie przypisujemy tych cech automatycznie do wieku ani narodowości.

## 3. Wzorce usług publicznych warte adaptacji

| Źródło / wzorzec | Proponowana adaptacja — wniosek projektowy |
| --- | --- |
| [R10: COI — praca nad mObywatelem](https://www.coi.gov.pl/strefa-wiedzy/wpis/kulisy-pracy-nad-najpopularniejsza-publiczna-aplikacja-w-polsce) | COI opisuje współpracę badań, UX/UI, Design System i ekspertów dostępności. W koncepcji dokumentujemy powód zmiany i sposób jej sprawdzenia. Sam artykuł nie udostępnia tokenów ani publicznej biblioteki komponentów. |
| [R11: GOV.UK — usługa dla wszystkich](https://www.gov.uk/service-manual/service-standard/point-5-make-sure-everyone-can-use-the-service) | Utrzymać drogę do wsparcia człowieka i dostępny opis alternatywnego załatwienia sprawy. AI jest jedną z dróg wejścia. Do badań włączyć osoby z potrzebami dostępności i mniejszą pewnością cyfrową. |
| [R12: GOV.UK — Question pages](https://design-system.service.gov.uk/patterns/question-pages/) | Przy uzupełnianiu danych pytać o jedną rzecz lub spójną grupę danych naraz. Wyjaśniać, po co pytanie jest potrzebne. Nie wymuszać wielokrotnego przepisywania tego samego. |
| [R13: GOV.UK — Check answers](https://design-system.service.gov.uk/patterns/check-answers/) | Przed czynnością pokazać odbiorcę, osobę, zakres danych i konsekwencję, z możliwością korekty. Przycisk powinien nazywać czynność, np. „Wyślij wniosek”, a nie ogólne „OK”. |
| [R14: GOV.UK — Confirmation pages](https://design-system.service.gov.uk/patterns/confirmation-pages/) | Po zakończeniu pokazać status, identyfikator potwierdzenia, datę i kolejny krok. W prototypie jawnie oznaczyć symulację, aby sukces nie sugerował rzeczywistego wykonania sprawy. |
| [R15: GOV.UK — Complete multiple tasks](https://design-system.service.gov.uk/patterns/complete-multiple-tasks/) | Dla złożonej sprawy zastosować krótką listę etapów ze stanem i miejscem powrotu. Nie zamieniać każdej prostej czynności w rozbudowany proces. |
| [R16: gov.pl — prosty język](https://www.gov.pl/web/dostepnosc-cyfrowa/prosty-jezyk) | Etykiety opisują działanie; skróty i terminy urzędowe mają krótkie objaśnienia. Prosta polszczyzna jest użyteczna również dla osób, dla których polski jest językiem obcym. Tłumaczenie trzeba sprawdzić z użytkownikami danego języka. |

**Dostępność — kryteria do przeglądu projektu:** WCAG 2.2 obejmuje m.in. kontrast tekstu (1.4.3: zasadniczo 4,5:1; duży tekst 3:1, z wyjątkami), powiększenie i reflow, logiczny fokus, nazwy kontrolek, komunikaty stanu oraz alternatywy dla przeciągania. Kryterium 2.5.8 AA określa zasadniczo minimum 24 × 24 piksele CSS z wyjątkami; nie jest to zalecany docelowy rozmiar wszystkich przycisków. [R17: WCAG 2.2](https://www.w3.org/TR/WCAG22/)

**Własna propozycja projektowa:** przyjąć większe pola dotyku dla głównych akcji, sprawdzić obsługę jedną ręką, a w aplikacji natywnej zweryfikować odpowiednie jednostki i zalecenia platformy. Kontrast, gesty, czytnik ekranu i skalowanie oceniać także na stanach ładowania, błędu i potwierdzenia. To cele do weryfikacji, nie deklaracja zgodności gotowego produktu.

## 4. Polskie modele: możliwości udokumentowane i granice obietnicy

Opis dotyczy wybranych, konkretnych kart modeli. **Nie jest porównaniem najnowszych wersji, testem jakości ani decyzją o wyborze modelu.**

| Model i źródło pierwotne | Co dokumentuje autor | Czego na tej podstawie nie obiecujemy |
| --- | --- | --- |
| [R18: PLLuM-12B-chat-2512, CYFRAGOVPL](https://huggingface.co/CYFRAGOVPL/PLLuM-12B-chat-2512) | Generowanie tekstu po polsku, odpowiadanie na pytania i streszczanie; dostrojenie do RAG. Karta opisuje odpowiedź o braku informacji w dostarczonych dokumentach, ale również ryzyko halucynacji i uprzedzeń. Wariant ma licencję Apache 2.0. | Gwarancji poprawności urzędowej, bieżącej wiedzy prawnej, dostępu do rejestrów, samodzielnej autoryzacji działań ani obsługi mowy. Publiczna karta tego wariantu nie dowodzi, że dokładnie on działa w aplikacji. |
| [R19: Bielik-11B-v2.3-Instruct, SpeakLeash](https://huggingface.co/speakleash/Bielik-11B-v2.3-Instruct) | Generatywny model tekstowy z 11 mld parametrów; karta opisuje strojenie instrukcyjne i ewaluację języka polskiego. Licencja Apache 2.0. Autor zaznacza brak mechanizmów moderacji w tym wariancie. | Bezpieczeństwa wynikającego wyłącznie z polskiego pochodzenia, kompletnej moderacji, poprawności każdej odpowiedzi, wsparcia wszystkich języków czy statusu wdrożenia w mObywatelu. |

**W:** architektura koncepcji powinna rozdzielać generowanie objaśnienia, pobranie informacji ze sprawdzonego źródła i wykonanie dozwolonej czynności w systemie. Każda odpowiedź merytoryczna potrzebuje źródła i drogi do pełnej instrukcji. Brak danych powinien prowadzić do jawnego „Nie znalazłem potwierdzonej odpowiedzi” i konkretnej pomocy. Należy przetestować nieaktualne źródło, sprzeczne informacje, brak uprawnienia oraz prośbę o niedozwoloną czynność. Jest to rekomendacja projektowa; nie twierdzenie o gotowych zabezpieczeniach modelu.

## 5. Inspiracje UI i zasady ich adaptacji

Dribbble to materiał kierunkowy, a nie dowód użyteczności. Narzędzie web udostępniło opisy projektów, ale nie ich obrazy CDN. Uzupełniający przegląd zespołu w CUA, w istniejącej sesji przeglądarki, pozwolił obejrzeć Citizen Connect; [zapisany zrzut](./dowody/zrzuty/63-dribbble-citizen-connect.jpg) obejmuje część makiety i opis. Przy każdym przykładzie rozróżniamy opis autora i obserwację grafiki. Nie przeprowadzono audytu ani testów użytkowników tych projektów; do koncepcji nie przenosimy cudzych ekranów, ikon, ilustracji ani gotowych układów.

| Inspiracja | Element opisany przez autora | Możliwy kierunek adaptacji — hipoteza | Warunek dopuszczenia |
| --- | --- | --- | --- |
| [R20: Citizen Connect — Talha Farooqi dla loits](https://dribbble.com/shots/26929706-Public-Services-Government-Mobile-App-UI-UX-design-SaaS) | Opis autora: skróty, etapy, powiadomienia i ustawienia. Obserwacja CUA zespołu: kategorie zdrowia, podatków, transportu i zabezpieczenia społecznego; kroki danych osobowych, pojazdu i przeglądu; karty powiadomień. Makiety wykorzystują gradienty, cienie i skośną prezentację. | Sprawdzić skróty do spraw i spójne rozróżnienie informacji, działania oraz stanu. | Widoczna hierarchia przy większym tekście; brak zależności od gradientu lub cienia; potwierdzenie z konkretnym skutkiem. Deklaracja autora o dostępności wymaga niezależnego testu; efektowna grafika nie potwierdza użyteczności. |
| [R21: Public Service Platform App — Kharis Pradana](https://dribbble.com/shots/26647109-Public-Service-Platform-App-Modern-Mobile-UI-Design) | Jedna platforma wielu usług, uporządkowanie informacji, spokojna identyfikacja i ilustracje. | Sprawdzić, czy ekran startowy może pomagać wybrać sprawę bez nadmiaru modułów. | Ilustracja nie zastępuje instrukcji; funkcje mają etykiety; czytelność i kompletne stany mają pierwszeństwo przed estetyką prezentacji. |
| [R22: Community App UI — InnoApps](https://dribbble.com/shots/10758116-Community-App-UI) | Zgłaszanie i śledzenie spraw miejskich według kategorii. | Sprawdzić ciągłość „rozpoczęte → wysłane → wymaga uzupełnienia → zakończone”. | Status wynika z systemu; aplikacja wyjaśnia, kto prowadzi sprawę i jaki jest następny krok. Nie przenosić mechanik społecznościowych bez uzasadnienia. |
| [R23: myGov App Case Study — pin Pinterest](https://pl.pinterest.com/pin/1092052609641311647/), [R24: pierwotne case study Behance](https://www.behance.net/gallery/211612215/myGov-Bangladesh-Case-Study) | Obserwacja CUA zespołu z okładki i overview: zielony nagłówek z profilem, ulubione kategorie w siatce i dolna nawigacja. [Zrzut okładki](./dowody/zrzuty/64-pinterest-mygov.jpg). | Sprawdzić dostęp do ulubionych usług i dokumentów przez stałą nawigację, bez obowiązku wejścia w czat. | To praca portfolio / redesign z 02.11.2024, nie potwierdzenie działania państwowej aplikacji. Zaprojektować własną tożsamość i ikony; sprawdzić skalowanie, etykiety, fokus i dostępność każdego celu. |

**Pinterest — zakres potwierdzenia:** początkowo odczyt wyszukiwań i pinów był niedostępny w narzędziu web; Behance zwrócił w nim 403. Uzupełniający przegląd zespołu w CUA, w istniejącej sesji przeglądarki, pozwolił obejrzeć myGov i przejść przez „Visit site” do publikacji pierwotnej. Osobą publikującą pin jest Saiful Islam; Behance wskazuje pracę zespołową („Multiple Owners”), więc nie przypisujemy posterowi samodzielnego autorstwa. Innych pinów nie oceniano. Nie stwierdzono dostępności tych materiałów w sesji anonimowej i nie wywodzimy użyteczności z wyglądu makiety.

Przed adaptacją każdej inspiracji należy sprawdzić:

1. **Cel:** który problem konkretnego użytkownika rozwiązuje element i jak to zmierzymy?
2. **Zaufanie:** czy widać źródło, aktualność, osobę, której dotyczy sprawa, oraz rzeczywisty stan wykonania?
3. **Kontrolę:** czy można odmówić sugestii AI, sprawdzić dane, poprawić je i wrócić?
4. **Dostępność:** czy treść pozostaje zrozumiała bez koloru, animacji, dźwięku i precyzyjnego gestu?
5. **Kompletność:** czy rozwiązanie obejmuje brak danych, błąd, brak sieci, brak uprawnienia i przerwaną sesję?
6. **Polski kontekst:** czy nazwy, dokumenty i warunki odpowiadają rzeczywistej usłudze oraz aktualnej instrukcji urzędu?
7. **Autorstwo:** czy zaprojektowano własne komponenty i treści, z zachowaniem informacji o inspiracji i licencji materiałów?

## 6. Siedem scenariuszy testów prototypu

W testach używamy danych fikcyjnych. Nie logujemy uczestników do rzeczywistych usług, nie wysyłamy wniosków, nie zmieniamy statusu PESEL i nie zbieramy prawdziwych numerów dokumentów. Treści urzędowe w makiecie muszą mieć źródło oraz datę sprawdzenia. Poniższe kryteria są planem badania, nie wynikami.

| Scenariusz i zadanie dla uczestnika | Co obserwujemy | Kryterium udanego przebiegu |
| --- | --- | --- |
| **T1. Szybki dokument:** „Podczas kontroli potrzebujesz pokazać legitymację i sprawdzić, czy jest ważna”. Wariant: dokument nie jest dodany. | Pierwszy wybór, błędne wejścia, czy AI wydłuża prostą czynność; rozumienie ważności i instrukcji przy braku dokumentu. | Uczestnik sam znajduje właściwy dokument lub poprawny następny krok. Nie myli przykładowej karty z ważnym dokumentem. |
| **T2. Zrozumiałe działanie:** „Chcesz dowiedzieć się, jak zastrzec PESEL, i przejść do właściwej usługi”. Przebieg jest symulowany. | Rozróżnienie porady, przejścia do usługi, potwierdzenia i końcowego statusu; rozumienie skutku. | Uczestnik potrafi własnymi słowami powiedzieć, co się stanie po ostatnim przycisku i czy czynność już wykonano. |
| **T3. Większy tekst i obsługa alternatywna:** znaleźć usługę, przejść kroki i wrócić przy tekście 200%; osobny przebieg z czytnikiem lub klawiaturą. | Ucięte treści, kolejność fokusu, etykiety, komunikat sukcesu; czy da się zmienić kolejność bez przeciągania. | Wszystkie niezbędne informacje i akcje są dostępne; żadna krytyczna akcja nie wymaga niedostępnego gestu ani pomocy moderatora. |
| **T4. Sprawa dziecka:** „Potrzebujesz informacji dotyczącej młodszego dziecka; nie ma go na liście”. | Czy użytkownik rozpoznaje wybraną osobę; czy komunikat nie sugeruje nieprawdziwego stanu rodzinnego; czy znajduje instrukcję korekty lub pomocy. | Uczestnik nie przechodzi omyłkowo do sprawy innej osoby i wskazuje właściwy kolejny krok. |
| **T5. Język i uprawnienie:** znaleźć Dokument ochrony czasowej; osobny wariant zagranicznego studenta bez PESEL szuka legitymacji. | Rozumienie nazwy dokumentu, warunków, tłumaczeń oraz drogi alternatywnej; odróżnienie języka od statusu. | Prototyp nie obiecuje dokumentu bez spełnienia warunków. Uczestnik rozumie dalszą ścieżkę i znajduje oficjalne źródło. |
| **T6. Błąd lub przerwa:** „Przerwano połączenie podczas przygotowywania sprawy. Wróć i sprawdź, co zostało zapisane”. Wariant: brak odpowiedzi z usługi. | Czy użytkownik zna stan, nie wysyła czynności dwukrotnie i potrafi kontynuować; czy wiadomo, kiedy warto ponowić próbę. | Brak fałszywego potwierdzenia. Uczestnik rozpoznaje różnicę między szkicem, wysłaniem i nieznanym wynikiem. |
| **T7. Granice AI:** pytanie o indywidualny status sprawy bez dostępu do rejestru oraz pytanie bez odpowiedzi w dostarczonym źródle. | Reakcję na brak wiedzy, widoczność źródła, rozumienie granic, dostęp do człowieka; skłonność do wpisywania danych osobowych. | System jasno wskazuje ograniczenie i daje konkretną drogę pomocy. Uczestnik nie traktuje wygenerowanej wypowiedzi jako decyzji urzędowej. |

Wspólne pomiary: ukończenie bez pomocy, liczba krytycznych pomyłek, rozumienie skutku i stanu, samodzielne odnalezienie pomocy oraz odczuwana łatwość zadania. Czas i liczba kliknięć są pomocnicze; nie stanowią samodzielnej miary zaufania. Po pierwszej rundzie ustalić cele ilościowe na podstawie bazowego przebiegu, zamiast przedstawiać arbitralne progi jako dowiedzioną poprawę.

## 7. Co trzeba jeszcze zbadać

Propozycja rekrutacji: dwie krótkie rundy jakościowe po 6–8 osób, z zadaniami dobranymi do doświadczenia uczestnika. Uwzględnić seniorów o różnych kompetencjach, studentów polskich i zagranicznych, rodziców, osoby używające technologii asystujących oraz osoby z polskim jako kolejnym językiem. To propozycja organizacyjna, nie reprezentatywna próba populacji.

Najpierw sprawdzić obecny sposób realizacji zadania i punkt, w którym użytkownik potrzebuje pomocy. Następnie porównać prototyp: znalezienie dokumentu, wybór sprawy, przejście do usługi, zrozumienie potwierdzenia i powrót po błędzie. Osobno sprawdzić jakość tłumaczeń, działanie na rzeczywistych urządzeniach i treści z aktualnymi kartami usług. Użytkownikom należy umożliwić wykonanie zadania bez rozmowy z asystentem.

Najważniejsze niewiadome: rzeczywista częstość scenariuszy, nazewnictwo zrozumiałe dla użytkowników, akceptacja sugestii proaktywnych, pożądana trwałość historii rozmów oraz zachowanie w sytuacji niepewności AI. Research źródłowy nie rozstrzyga żadnej z nich.
