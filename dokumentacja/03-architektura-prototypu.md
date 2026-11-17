# Architektura i rzeczywisty zakres lokalnego prototypu

Analiza z 17.11.2026. Źródło: lokalny katalog `/Users/krystiangulas/Desktop/Projects_2025/GitHub/mobywatel_ai_redesign_kul_studenci/koncepcja_ze_strony_konkursu/mobywatel-ai`. Poniższe ścieżki i wiersze odnoszą się do tego katalogu. Analiza opiera się na kodzie, strukturach AST Pythona oraz zliczeniu plików JSON/JSONL, bez przepisywania README.

**Status dowodów: analiza statyczna z wyraźnie oznaczonym uzupełnieniem z UI.** Autor analizy kodu nie uruchamiał serwera, przeglądarki, modeli, syntezy ani rozpoznawania mowy. Nie odczytywał sekretów, wartości środowiska ani keychain. Obecność handlera lub przycisku nie jest dowodem poprawnego działania. Trzy obserwacje UI przekazane przez głównego audytora opisano osobno w punkcie 4 i powiązano z zapisanymi dowodami; dotyczą trybu scenariuszowego, nie live. Inwentarz maszynowy zawiera ścieżki, rozmiary, liczby wierszy i skróty SHA-256 kodu: [inwentarz-prototypu.json](dowody/inwentarz-prototypu.json).

## 1. Co stanowi prototyp

To aplikacja webowa bez frameworka i bundlera: HTML, CSS i współdzielone skrypty przeglądarkowe oraz serwer HTTP z biblioteki standardowej Pythona. Składa się z portfela dokumentów, rozmowy tekstowej/głosowej, kart danych i potwierdzeń, skanowania własnego znaku graficznego oraz osobnej strony wypożyczalni na komputerze. Dane rejestrów i wyniki czynności urzędowych są symulowane lokalnie. W trybie live rzeczywiste zewnętrzne połączenia dotyczą modeli i głosu, a nie wykonywania usług państwowych (`serwer/dane.py:1–7`, `serwer/akcje.py:225–240`, `serwer/server.py:86–120`).

| Warstwa / pliki | Odpowiedzialność widoczna w kodzie |
|---|---|
| `mockup/index.html:17–89` | Powłoka telefonu, nagłówek, menu, portfel, chat, voice, formularz wiadomości, arkusz spraw, szczegóły dokumentu, nakładka Face ID; kolejność ładowania skryptów. |
| `mockup/style.css` (620 wierszy) | Wygląd powłoki i wszystkich wariantów, animacje, układy mobilne, karty, voice i znak. |
| `mockup/osoby.js:3–84` | Cztery demonstracyjne portfele, kafle spraw, sugestie rozmów, wybór osoby. |
| `mockup/core.js:1–229` | Renderowanie portfela i kart rozmowy, layout, szczegóły dokumentu, animacja potwierdzenia, wątki rozmów i lista spraw. |
| `mockup/variants.js:1–133` | Pięć układów dokumentów, wybór w menu i parametrze URL. |
| `mockup/scenarios.js:1–223` | Rozmowy skryptowe, rozpoznawanie słów przez regexy, stałe wyniki scenariuszy i podłączenie przycisków. |
| `mockup/agent.js:1–200` | Klient `/api/agent`, obsługa zdarzeń modelu, tryb głosowy, nagrywanie, STT/TTS, zastąpienie routingu skryptowego. |
| `mockup/znak.js:1–142`, `mockup/znak-kod.js:1–53` | Rejestracja żetonu, skaner kamery, zgoda na przekazanie, odbiór danych; własny kod optyczny z CRC. |
| `mockup/sylwetki.js:5–76,155–171` | Lokalna baza proporcji aut, normalizacja nazw i rysowanie sylwetek SVG. Nie pobiera zdjęć pojazdów z CEPiK. |
| `mockup/komputer.html:89–142` | Strona demonstracyjnej wypożyczalni Autoplus, znak odbiorcy i wynik otrzymania danych. |
| `mockup/i18n.js:5–81` | Język URL, słownik, tłumaczenie DOM i zgłaszanie brakujących napisów. |
| `serwer/server.py:122–264` | Statyczne pliki, API agenta, języków, znaku, STT/TTS, logowanie i uruchomienie serwera. |
| `serwer/agent.py:330–460` | Bezstanowa pętla narzędzi, potwierdzenia klienta, renderowalne zdarzenia i tłumaczenie rozmowy. |
| `serwer/narzedzia.py:16–110` | Katalog 66 narzędzi i schematy argumentów dla modelu. |
| `serwer/dane.py:49–580` | Stan bazowy, 33 handlery odczytów oraz fikcyjne wyniki usług. |
| `serwer/akcje.py:17–622` | 27 par `podglad` / `wykonaj` i część reguł domenowych. |
| `serwer/persony.py:27–239` | Backendowe dane osób i kontekst osoby per wątek HTTP. |
| `serwer/wiedza.py:44–111`, `serwer/wiedza/*.jsonl` | Lokalne wyszukiwanie BM25 w zapisanych kartach usług. |
| `serwer/tlumacz.py`, `serwer/i18n/*.json`, `serwer/glosariusz/*.json` | Słowniki UI i kart, glosariusze oraz modelowe tłumaczenie wolnego tekstu. |
| `Dockerfile:1–11`, `docker-compose.yml:1–9` | Python bez `pip install`, użytkownik bez uprawnień roota; publikacja portu tylko na localhost hosta. Compose oczekuje `.env`, którego nie odczytywano. |

Inwentarz obejmuje 84 widoczne pliki w dozwolonych kategoriach źródeł, danych i zasobów. Wśród nich: 9 plików JS, 2 HTML, 1 CSS, 8 Python, 30 słowników/glosariuszy JSON, 4 JSONL i 26 plików graficznych. Pozostałe to pliki opakowania i dokumentacji. W katalogu prototypu nie znaleziono zestawu testów ani manifestu zależności JS; jest to obserwacja struktury dostarczonej paczki.

## 2. Tryby działania i przepływ żądania

### Tryb scenariuszowy

`scenarios.js` definiuje `route(t)` korzystające z normalizacji polskich znaków i uporządkowanej listy regexów. Najpierw obsługuje `pending`, czyli odpowiedź na pytanie z poprzedniego kroku, potem rozpoznaje temat; pozostały tekst prowadzi do fallbacku (`mockup/scenarios.js:182–205`). Model nie jest potrzebny. `?tryb=skrypt` powoduje, że `initAgent()` kończy się przed `/api/health` (`mockup/agent.js:185–188`). To nie wyłącza osobnych wywołań `/api/znak/*`, działających w `znak.js`.

Przyciski mikrofonu i zdjęcia w tym trybie są demonstracjami: pierwszy po 1,6 s wysyła ustaloną wypowiedź o stłuczce, drugi od razu pokazuje ustalony odczyt dowodu rejestracyjnego (`mockup/scenarios.js:219–220`).

### Tryb live

1. Klient pobiera `/api/health`. Dopiero `j.agent === true` przestawia routing na `agentSend`, otwiera rzeczywiste nagrywanie głosu i zmienia zachowanie zdjęcia (`mockup/agent.js:185–199`). Health sprawdza dostępność kluczy, nie wykonuje próbnego zapytania do modelu (`serwer/server.py:136–141`).
2. `agentSend` dopisuje tekst do `c.api`, usuwa stare przyciski i wywołuje `POST /api/agent` z `{conv, messages, stan, osoba, lang}` (`mockup/agent.js:10–35`). Cała historia i stan świata są ponownie przesyłane przez klienta.
3. Serwer ustawia kontekst persony i przekazuje dane do `agent.run`; loguje żądanie i odpowiedź (`serwer/server.py:173–185`, `serwer/agent.py:379–408`).
4. Pętla modelu wykonuje najwyżej 10 kroków. Odczyty wykonuje lokalnie, akcje zatrzymuje na karcie potwierdzenia, narzędzia interfejsu zamienia na zdarzenia. Dalsze wywołanie kończy się, gdy trzeba poczekać na człowieka (`serwer/agent.py:407–460`).
5. Serwer zwraca `{messages, stan, events, czeka}`. Klient przechowuje historię i stan, a następnie renderuje zdarzenia `text`, `card`, `qr`, `doc`, `chips`, `multi`, `qrflow`, `koniec`, `confirm` (`mockup/agent.js:21–24,40–65`). Pole `czeka` nie jest przechowywane jako osobny stan klienta; potrzebne zachowanie wynika ze zdarzeń i kontrolek.
6. Po zatwierdzeniu klient przesyła `{confirm:{id,ok}}`; po przepływie znaku również `wynik`. Backend dopisuje wynik narzędzia do historii i ponownie uruchamia model (`mockup/agent.js:36–64`, `serwer/agent.py:384–403`).

**Fallback może zmienić semantykę rozmowy.** Błąd API powoduje usunięcie ostatniego wpisu z `c.api` i wywołanie `scriptRoute(t)`. Na ekranie pojawiają się wtedy treści skryptowe, mimo wcześniej włączonego live; kod nie dodaje osobnego oznaczenia przejścia na skrypt (`mockup/agent.js:32–35`). Stan `OFF` skryptu i `c.stan` live są niezależne.

Backend oferuje OpenAI Responses API (domyślny `PROVIDER=openai`), Anthropic Messages oraz dowolne API zgodne z Chat Completions (`serwer/agent.py:78–112,132–175,211–255`). Nazwy modeli i timeouty są ustawieniami paczki, nie informacją o bieżącej ofercie dostawców. OpenAI używa `store=False`, wyłącza równoległe narzędzia i podaje klucz cache promptu per persona (`serwer/agent.py:132–169`). Historia nadal jest wysyłana dostawcy w każdym żądaniu.

### Powierzchnia API

| Metoda | Ścieżki i zastosowanie | Źródło |
|---|---|---|
| GET | `/api/health`; `/api/i18n`, `/api/i18n.js`; `/api/znak/kto` | `serwer/server.py:134–161` |
| POST | `/api/agent`; `/api/i18n/brak`; `/api/znak/beat`, `/api/znak/przekaz`; `/api/glos`; `/api/stt`; `/api/tts` | `serwer/server.py:170–248` |
| GET statyczne | `/aplikacja` → `index.html`; `/komputer` → `komputer.html`; `/v2` i podścieżki → przekierowanie 301 do `/` | `serwer/server.py:162–169` |

Plik serwera nie implementuje routingu `/de/aplikacja` czy `/fr/komputer`, chociaż klient rozpoznaje prefiksy językowe (`mockup/i18n.js:6–9`). Ich obsługa wymagałaby zewnętrznego routingu, którego ta paczka nie pokazuje. Lokalną wersję językową można wskazać przez `?lang=xx`.

## 3. Persony i widoki

Persony występują w dwóch zbiorach: `mockup/osoby.js` obsługuje portfel i teksty startowe, a `serwer/persony.py` świat rozmowy live. Nie ma wspólnego generatora ani automatycznej synchronizacji obu zestawów.

| Persona | Portfel i sprawy na ekranie startowym | Istotne różnice backendu |
|---|---|---|
| Marta, Warszawa, 35 lat | mDowód, KDR, prawo jazdy, Toyota; pismo US, OC, podatek; 3 kafle | Troje dzieci, e-dowód, PESEL niezastrzeżony, ePłatności ze wszystkimi czterema metodami. `mockup/osoby.js:4–19`; `serwer/persony.py:30–79`. |
| Jan, Kraków, 43 lata | Ten sam zestaw typów kart; dwa pojazdy; pismo VAT, OC leasingowanego Transportera, ZUS, podatek; 4 kafle | Przedsiębiorca, PESEL zastrzeżony; ZUS i podatek poza ePłatnościami; leasing; paszport dla dziecka. `mockup/osoby.js:21–39`; `serwer/persony.py:82–135`. |
| Ewa, Lublin, 57 lat | mDowód, KDR, prawo jazdy bezterminowe, Fiat; koniec ważności dowodu, badanie, podatek, emerytura; 4 kafle | Dowód bez warstwy elektronicznej; tylko BLIK; upoważnienie IKP od mamy; prognoza emerytury. `mockup/osoby.js:41–57`; `serwer/persony.py:138–185`. |
| Kacper, Gdańsk, 20 lat | mDowód, legitymacja zamiast KDR, prawo jazdy, Golf; mandat, punkty, stypendium, głosowanie; 4 kafle | Limit 20 punktów w pierwszym roku, mandat przelewem, brak KDR i nieruchomości, obwód w Elblągu. `mockup/osoby.js:59–75`; `serwer/persony.py:188–230`. |

Wybór przez `?osoba=` lub menu zapisuje `mobOsoba` w localStorage i przeładowuje stronę. Domyślna persona to Marta (`mockup/osoby.js:78–84`). Backend używa `threading.local()`, wybiera osobę na początku żądania i udostępnia ją przez leniwe widoki `_Widok` (`serwer/persony.py:232–239`, `serwer/dane.py:30–46`).

Zakres widoków i interakcji:

- **Portfel:** 4 dokumenty każdej osoby; stos, pozioma karuzela, pionowa karuzela, lista ze statusem, siatka 2×2. Wariant wybiera `?uklad=` i menu, a zmiana używa `history.replaceState` (`mockup/variants.js:1–9,28–57,117–133`).
- **Dokument:** osobny arkusz ze szczegółami, czasem, potwierdzeniem danych i skrótami do asystenta; mDowód Marty ma obraz pełnego ekranu, pozostałe widoki są składane z danych (`mockup/core.js:108–128`).
- **Prywatność karty:** początkowo ukryte pełne dane mDowodu, przycisk „Pokaż dane”; ponowne ukrycie po przejściu aplikacji w tło (`mockup/core.js:2,43–52`, `mockup/znak.js:136–140`). To maska wizualna, dane są już w obiekcie JS i DOM.
- **Rozmowa:** startowe sugestie właściwe personie, tekst, karty informacji/wyniku, ostrzeżenia, potwierdzenie/anulowanie, chipsy, wybór wielu pozycji, pokazanie dokumentu (`mockup/core.js:130–173`, `mockup/agent.js:40–58`).
- **Historia:** nowe rozmowy, lista tytułów i ostatniej odpowiedzi, godziny, nieprzeczytane wyniki; historia istnieje do odświeżenia (`mockup/core.js:175–216`).
- **Do załatwienia:** arkusz z kaflami persony i pytaniem zbiorczym; nagłówkowa skrzynka i dzwonek otwierają rozmowę, nie osobne pełne aplikacje skrzynki/powiadomień (`mockup/core.js:219–229`, `mockup/scenarios.js:215–216`).
- **Voice:** widok z mikrofonem, stanem nagrywania/przetwarzania/mówienia i przejściem do pisania; karty potwierdzeń przenoszone na scenę głosową (`mockup/agent.js:67–80`).
- **Znak:** skaner, wybór przyjmowanego zakresu, zgoda/odmowa, potwierdzenie i otrzymane dane; osobny ekran komputerowy opisano w punkcie 7.

Karty portfela bazują stale na `OS.docs`. Wynik akcji live zmienia `c.stan`, lecz `agent.js` nie aktualizuje `DOCS`, `TILES` ani nie renderuje portfela od nowa. Status odczytany przez rozmowę może zatem różnić się od statycznej karty na ekranie głównym (`mockup/core.js:34,55–60,97`, `mockup/agent.js:21–22`).

## 4. Pełny katalog scenariuszy skryptowych

W obiekcie `S` są **30 metod**, w tym etapy i funkcje pomocnicze. Nie oznacza to 30 niezależnych spraw. Poniższa tabela obejmuje wszystkie metody; routing rozpoznający tekst jest w `mockup/scenarios.js:183–205`.

| Rodzina / metody | Przebieg i warianty w kodzie | Wiersze `mockup/scenarios.js` |
|---|---|---|
| Portfel: `portfel`, `zastrzez`, `reszty`, `koniec`, `koniec2`, `cards` | Wybór dowodu, prawa jazdy, kart płatniczych, KDR; zbiorcza karta zastrzeżenia i 14-dniowej blokady dowodu; instrukcje bankowe i dla innych dokumentów; propozycja PESEL albo trwałego unieważnienia. | 5–39,57 |
| Odzyskany dokument: `uniewaznij`, `znaleziony` | Unieważnienie i automatyczny PESEL; odmowa przywrócenia unieważnionego; cofnięcie blokady i zastrzeżenia, jeśli były; informacja, że nie trzeba nic cofać. | 40–56 |
| PESEL: `pesel` | Karta zastrzeżenia i wynik; gdy dowód unieważniono, informacja o zastrzeżeniu z urzędu. Osobnego statusu PESEL po tej akcji nie zapisuje. | 58–61 |
| Nowy dowód: `renew` | Powód utrata/koniec ważności; informacja o wizycie; karta wniosku, wynik, przypomnienie. Metoda osiągalna z dalszych kroków; regex o końcu ważności sam prowadzi do `dowodWaz`. | 62–70,190 |
| Stłuczka: `stluczka`, `stl2`, `stl3` | Pytanie o rannych → 112 albo znak drugiej strony; wybór sprawcy / brak zgody; wybór lub wpisanie opisu; przycisk „Dodaj 3 zdjęcia”; oświadczenie; zgłoszenie szkody tylko dla poszkodowanej. | 71–99 |
| Używane auto: `auto`, `autoNr`, `auto2` | Wymagane numer/VIN/data, demonstracyjne zdjęcie, stała historia Golfa z cofniętym licznikiem; wyjaśnienie PCC; karta umowy i wysłanie do sprzedającego. Nie ma skryptowego formularza PCC-3. | 100–116 |
| Narodziny: `dziecko`, `dz2` | Imię Helena/Ignacy lub wpisane ręcznie; płeć wywnioskowana z końcówki „a”; zgłoszenie USC, wynik i wariant 800+ albo KDR. | 117–131 |
| Sprawy: `todo`, `letter`, `oc`, `pay` | Stała lista trzech spraw Marty; pismo US, szkic i wysłanie; OC i przypomnienie; podatek 210 zł z Apple Pay. | 132–155 |
| Podejrzana wiadomość: `sms`, `sms2`, `cert` | Wklejenie przykładu lub dowolny tekst, ale ten sam wynik dla `poczta-dostawa24.top`; pytanie o dane karty; instrukcja bankowa; karta zgłoszenia CERT i numer 8080. | 156–168 |
| Punkty: `punkty` | Stała karta 5 punktów Marty. | 169–171 |
| Dokumenty: `docShow`, `dowodWaz` | Karta dokumentu z aktualnego `DOCS` i przyciskiem przekazania danych; stała ważność dowodu 20.05.2031 i przypomnienie. | 172–177 |
| KDR: `kdr` | Ustawowe ulgi i demonstracyjni lokalni partnerzy. | 178 |
| Nieznane: `fallback` | Informacja o ograniczeniu wersji i trzy wejścia do dostępnych spraw. | 179 |

Routing oferuje pokazanie mDowodu, prawa jazdy, pojazdu i KDR, ale nie ma osobnej reguły pokazania legitymacji. Rozpoznaje ważność dowodu, zastrzeżenie PESEL, znaleziony dokument, portfel, stłuczkę, kupno auta, narodziny, podejrzaną wiadomość, punkty, pismo, OC, płatność, KDR i listę spraw. Kolejność ma znaczenie: np. ogólny regex `zastrz` wpada do portfela dopiero po regule PESEL (`mockup/scenarios.js:186–204`).

**Zależność od persony w skrypcie jest niepełna.** Portfel i startowe sugestie zmieniają osobę, lecz większość powyższych odpowiedzi nadal zawiera Martę, jej dane, 5 punktów, Toyotę i kwotę 210 zł. `docShow` korzysta z portfela wybranej osoby. W live `startTopic` jest zastępowane tak, że ignoruje przekazany callback skryptowy i kieruje pytanie do agenta (`mockup/agent.js:190–191`).

Przyczyną niezgodności kafli w trybie scenariuszowym jest wywołanie `startTopic(x.q || x.h, () => S[x.k]())` przez listę spraw (`mockup/core.js:223`). Tekst pytania może być właściwy dla persony, ale metodę wybiera pole `k`, a treści tych metod są sztywno zapisane dla Marty. Kafle Jana i Ewy kierują odpowiednio do `S.letter` i `S.renew`; kafel punktów Kacpra ma konkretnie **`k:'oc'`**, więc uruchamia `S.oc` zamiast `S.punkty` (`mockup/osoby.js:31,49,68`; `mockup/scenarios.js:65,141,149`). To oddzielny problem mapowania Kacpra, obok wspólnego problemu stałych danych scenariuszy.

**Uzupełnienie: obserwacje UI trybu scenariuszowego przekazane przez głównego audytora.** Nie są to testy działania live ani backendowych person:

| Wejście w UI | Zaobserwowany wynik | Przyczyna w kodzie i dowód |
|---|---|---|
| Jan → kafel pisma VAT | Pismo o PIT i uldze termomodernizacyjnej Marty, US Warszawa-Mokotów. | `k:'letter'` uruchamia stałe `S.letter` (`mockup/osoby.js:31`, `mockup/scenarios.js:140–145`). [Dowód 53](dowody/53-jan-vat-niezgodnosc.txt). |
| Ewa → kafel kończącego się dowodu | Karta wniosku dla Marty Kowalskiej, urząd na Mokotowie. | `k:'renew'` uruchamia stałe `S.renew` (`mockup/osoby.js:49`, `mockup/scenarios.js:62–66`). [Dowód 56](dowody/56-ewa-dowod-niezgodnosc.txt). |
| Kacper → kafel punktów karnych | OC Toyoty zamiast punktów Kacpra. | `k:'oc'` kieruje do `S.oc`, a ta metoda ma stałą Toyotę Marty (`mockup/osoby.js:68`, `mockup/scenarios.js:148–151`). [Dowód 59](dowody/59-kacper-punkty-niezgodnosc.txt). |

`initAgent()` **nie nadpisuje metod obiektu `S`**. Po pozytywnym health zastępuje `route`, `startTopic` i wybrane handlery interfejsu. Wymuszenie `?tryb=skrypt` kończy tę inicjalizację wcześniej, więc powyższe callbacki do `S[x.k]` pozostają aktywne (`mockup/agent.js:185–197`). Przy błędzie wysłania w live `agentSend` może dodatkowo wrócić do oryginalnego `scriptRoute`, nadal opartego na sztywnych scenariuszach (`mockup/agent.js:3,32–35`).

## 5. Pełny katalog narzędzi live

Z AST `serwer/narzedzia.py` wynika **66 narzędzi: 33 ODCZYTY, 27 AKCJE i 6 UI**. Każdy odczyt ma funkcję `r_*` w `dane.py`; każda akcja ma parę `podglad`/`wykonaj` rejestrowaną dekoratorem. Definicje, opisy, argumenty, wymagane pola i wiersze wszystkich handlerów są w inwentarzu JSON.

### 33 odczyty

| Narzędzia | Faktycznie obsługiwany zakres | Implementacja |
|---|---|---|
| `gdzie_zalatwic`, `karta_uslugi` | Regexowa mapa spraw poza aplikacją; lokalne wyszukanie kart usług, bez karty widocznej użytkownikowi dla `karta_uslugi`. | `serwer/dane.py:503–578` |
| `do_zalatwienia`, `moje_dane`, `moje_dokumenty`, `twoje_sprawy`, `skrzynka`, `moje_pliki` | Zbiorcze terminy, dane osoby/rodziny, dokumenty ze stanem, sprawy, lista wiadomości z kartą pierwszej, fikcyjne metadane plików. | `serwer/dane.py:64–95,141–162,474–501` |
| `status_pesel`, `sprawdz_pesel_osoby`, `sprawdz_dowod` | Status własny i historia; formaty i suma kontrolna dla innej osoby; demonstracyjna odpowiedź oparta o hash. | `serwer/dane.py:97–139` |
| `naleznosci`, `emerytura`, `terminy_zus` | Kanały płatności i stan zapłaty; tabela/prosty wzór prognozy; trzy stałe terminy. | `serwer/dane.py:169–202` |
| `moje_pojazdy`, `punkty_karne`, `historia_pojazdu`, `sprawdz_oc`, `uprawnienia_kierowcy`, `bezpieczny_autobus` | Własne auta; punkty; specjalny Golf oraz generowane inne historie; OC z hasha; stały ważny kierowca i stały autokar. | `serwer/dane.py:211–308` |
| `recepty`, `jakosc_powietrza` | Recepty z persony z kontrolą pokrewieństwa/upoważnienia w części ścieżek; stałe PM2,5/PM10 i brak ostrzeżeń. | `serwer/dane.py:329–358` |
| `szkolenia_obronne`, `poradnik`, `informacje_o_kraju` | Lokalne terminy kursów, lista plecaka/zapasów, Egipt / UE-EOG / brak danych dla reszty krajów. | `serwer/dane.py:360–400` |
| `wybory`, `firma`, `szukaj_pkd`, `ksiegi_wieczyste`, `partnerzy_kdr` | Obwód i fikcyjne najbliższe wybory; CEIDG/KRS persony; kilka kategorii regexowych PKD; księgi i cennik; lista ulg KDR lub brak uprawnienia. | `serwer/dane.py:402–437` |
| `analizuj_wiadomosc`, `bilety`, `ustaw_przypomnienie` | Lista pięciu domen i heurystyki; bilet z persony; karta sukcesu przypomnienia bez zapisu lub planowania. | `serwer/dane.py:439–472` |

Odczyty poza `ustaw_przypomnienie` dostają automatycznie parametr `pokaz_karte`. `ustaw_przypomnienie` jest semantycznie czynnością, ale umieszczono je w grupie ODCZYTY i pominięto potwierdzenie (`serwer/narzedzia.py:51,102–110`).

### 27 akcji

| Narzędzia | Symulowany skutek / warunki widoczne w kodzie | Implementacja |
|---|---|---|
| `zastrzez_dokumenty`, `zawies_dowod`, `odwies_dowod`, `cofnij_zastrzezenie_dokumentu` | Rozdzielenie zastrzeżenia bankowego, zawieszenia i unieważnienia; odmowy dla braku właściwego dokumentu, unieważnienia, braku blokady, braku e-dowodu. Mutacje list i słownika w `stan`. | `serwer/akcje.py:83–177` |
| `zastrzez_pesel`, `cofnij_zastrzezenie_pesel` | Kontrola statusu w podglądzie; zapis tekstowego statusu; czasowe cofnięcie opisane tekstem, bez zadania wykonującego powrót do zastrzeżenia. | `serwer/akcje.py:179–207` |
| `wniosek_dowod`, `wniosek_paszport` | Wybór dziecka z persony; różnice wieku i wizyty; paszport online tylko dla dziecka poniżej 12 lat; dopisanie sprawy i wygenerowanego numeru. | `serwer/akcje.py:210–264` |
| `zglos_urodzenie`, `wniosek_800plus` | Ograniczenie ojca bez drugiego rodzica w personie; dopisanie imienia do `dzieci_nowe`; wynik 800+ zależny od tego wpisu. | `serwer/akcje.py:267–305` |
| `wyslij_pismo`, `podpisz_dokument`, `zamow_odpis_kw` | Oznaczenie pierwszego pisma persony jako odpowiedzianego; nazwa rzekomo podpisanego pliku; nazwa odpisu. Nie powstaje rzeczywisty plik ani podpis. | `serwer/akcje.py:308–345` |
| `zaplac`, `umow_ewizyte_zus` | Płatność tylko pozycji ePłatności i dobór dostępnej metody; wpis do `zaplacone`; karta rezerwacji terminu bez systemu rezerwacyjnego. | `serwer/akcje.py:348–391` |
| `zglos_zbycie_pojazdu`, `umowa_kupna_pojazdu`, `oswiadczenie_kolizji`, `zglos_szkode`, `zloz_pcc3` | Wybór auta przy kilku pojazdach i odmowa leasingu w podglądzie; karty umowy/oświadczenia/szkody; obliczenie 2% PCC i odmowa do 1000 zł w podglądzie. | `serwer/akcje.py:394–463` |
| `zglos_incydent_cert`, `zgloszenie` | Karta zgłoszenia CERT albo sanepid/GIOŚ/internet; wynik i numer, bez wysyłki. | `serwer/akcje.py:466–497` |
| `zapisz_na_szkolenie`, `zglos_podroz`, `zmien_miejsce_glosowania` | Kurs po ID z fallbackiem do pierwszego; pominięcie dorosłych z rodziny w zgłoszeniu podróży; okno 44–3 dni lub wymagany adres stałego obwodu; sprawa wyborcza dopisywana do stanu. | `serwer/akcje.py:499–568` |
| `zaloz_firme`, `aktualizuj_dane_kontaktowe` | Karta CEIDG i obliczenie terminu ZUS; dwustopniowy kontakt z `kontakt_kod`, bez wysłania/weryfikacji kodu i bez trwałej zmiany danych persony. | `serwer/akcje.py:573–622` |

### 6 narzędzi interfejsu

`przekaz_dane` i `przyjmij_dane` otwierają odpowiednio skaner lub znak i czekają na wynik klienta; `zaproponuj_odpowiedzi` i `wybor_wielokrotny` pokazują przyciski i czekają; `pokaz_dokument` pokazuje dokument portfela; `zakoncz_rozmowe` kończy voice i powraca z rozmowy. Definicje: `serwer/narzedzia.py:90–100`; rozdzielenie zachowania: `serwer/agent.py:431–443`.

Opis narzędzia proponuje 2–4 odpowiedzi, ale wykonanie obcina listę do maksymalnie 6 i nie waliduje minimalnej liczby ani długości etykiet (`serwer/narzedzia.py:95–98`, `serwer/agent.py:440–443`).

## 6. Potwierdzenia, reguły i granice bezpieczeństwa

### Co jest zaimplementowane

- Dla akcji model dostaje wynik `podglad`, a użytkownik kartę z argumentami, źródłem, ostrzeżeniem i dwoma przyciskami. Kliknięcie potwierdzenia usuwa akcje z karty i uruchamia nakładkę Face ID; anulowanie wywołuje osobną gałąź (`mockup/core.js:144–161`, `serwer/agent.py:448–454`).
- Backend wykonuje akcję dopiero, gdy `confirm.id` pasuje do `tool_use` w ostatniej wiadomości historii klienta i `confirm.ok` jest prawdziwe (`serwer/agent.py:384–403`).
- Po odpowiedzi na potwierdzenie blokuje następną akcję w tej samej turze, wymagając najpierw informacji o wyniku i pytania o kolejny krok. To blokada łańcucha akcji, nie mechanizm uwierzytelnienia (`serwer/agent.py:405,444–447`).
- `napraw` uzupełnia brakujące wyniki narzędzi przy zmianie tematu; niepotwierdzona czynność jest opisana modelowi jako niewykonana (`serwer/agent.py:296–318`).
- Istnieją lokalne reguły dla wieku dziecka, e-dowodu, kanału płatności, leasingu, czasu wyborów i zakresu rodziny. Są to konkretne warunki w kodzie, poza instrukcjami promptu.
- Formatowanie tekstu modelu najpierw escapuje HTML, a potem dodaje ograniczone pogrubienie i łamanie linii (`serwer/agent.py:70–74`). Własny kod znaku ma CRC, wykrywa kolizję żetonów i wygasza nieaktywne urządzenia (`mockup/znak-kod.js:6–9`, `serwer/server.py:37–45,195–208`).

### Czego te mechanizmy nie dowodzą

**Face ID jest animacją.** Funkcja ma dwa timeouty, nie korzysta z biometrii, systemowego uwierzytelnienia ani WebAuthn (`mockup/core.js:161`). Backend bezpośrednio ufa `confirm.ok`, historii oraz stanowi przesłanym w JSON. Nie ma po stronie serwera podpisanej karty, rejestru oczekujących zatwierdzeń, powiązania karty z użytkownikiem ani weryfikacji tożsamości (`serwer/server.py:173–185`, `serwer/agent.py:384–403`). Etykieta `potwierdzono_face_id=True` jest tworzona przez backend po otrzymaniu booleanu.

**Nie zaimplementowano idempotencji transakcyjnej.** Nie ma klucza idempotencji, trwałego rejestru wykonanych call ID, blokady ponownego wykonania ani transakcji. Ponowne wysłanie tej samej historii sprzed zatwierdzenia ponownie dociera do `wykonaj`. Zbiory/listy ograniczają część duplikatów danych, np. `zaplacone` jest łączone jako zbiór, ale wnioski dopisują nową sprawę i generują kolejny numer (`serwer/akcje.py:225–240,371–378`). `_platnosc` nie odrzuca już zapłaconych pozycji (`serwer/akcje.py:348–362`).

**Walidacja jest nierówna.** Schematy JSON Schema są przekazywane modelowi; nie widać ogólnego walidatora przy dispatchu. Część wymagań jest wyłącznie w promptach/opisach. Przykładowo warunki mStłuczki (ranni, zgoda obu stron, polskie rejestracje, wcześniejsze `przyjmij_dane`) nie są sprawdzane w `oswiadczenie_kolizji`; odczytane dane drugiej strony nie są zapisywane w stanie, a akcja używa stałego `DRUGA_STRONA` (`serwer/agent.py:387–393`, `serwer/akcje.py:429–442`, `serwer/dane.py:47`). Zakup na fakturę i zwolnienie z niepełnosprawności są opisane w narzędziu PCC, ale podgląd sprawdza tylko kwotę (`serwer/narzedzia.py:76`, `serwer/akcje.py:453–463`).

Nie wszystkie warunki podglądu są ponawiane przy wykonaniu. `wniosek_paszport.wykonaj` nie odrzuca wieku od 12 lat, `zglos_zbycie_pojazdu.wykonaj` nie ponawia warunku leasingu, a `zawies_dowod.wykonaj` nie ponawia kontroli e-dowodu (`serwer/akcje.py:123–140,242–264,403–416`). To ma znaczenie, ponieważ potwierdzenie odtwarza wywołanie z historii dostarczonej przez klienta.

**Kod kontaktowy nie jest OTP.** Podgląd sprawdza jedynie, czy po usunięciu innych znaków kod ma 4–8 cyfr. Wykonanie akceptuje dowolną przekazaną wartość `kod`, usuwa `kontakt_kod` i zwraca sukces. Brak wygenerowanego kodu, porównania, limitu prób, zegara 24 godzin czy zmiany `P()['osoba']` (`serwer/akcje.py:596–622`).

**Brak produkcyjnej granicy zaufania.** W handlerach nie widać logowania, sesji użytkownika, autoryzacji persony, ochrony CSRF, rate limitu ani TLS. Domyślne nasłuchiwanie na `127.0.0.1` i lokalne mapowanie portu Compose ograniczają ekspozycję w deklarowanym uruchomieniu (`serwer/server.py:122–264`, `docker-compose.yml:5–6`). Nie należy utożsamiać tego z kontrolą dostępu.

Wybrane endpointy mają limity danych (`i18n/brak` 60 kB, `znak/przekaz` 20 kB), ale `body()` odczytuje pełny `Content-Length`, a limit jest sprawdzany dopiero później; dla `/api/agent`, STT i TTS nie ma analogicznego limitu całego żądania (`serwer/server.py:131–133,186–188,209–211,224–239`).

Teksty kart i `body` trafiają do `innerHTML` bez jednolitego escapowania (`mockup/core.js:107,137–145`). Tekst zwykłej odpowiedzi modelu jest zabezpieczony osobno, lecz wartości argumentów, np. treść pisma w karcie, nie korzystają z tej samej funkcji (`serwer/akcje.py:308–312`). To obserwacja kodu; nie przeprowadzano testu wykorzystania tej ścieżki.

## 7. Znak mObywatela i komputer

Znak jest własnym kodem optycznym: 32 pozycje pierścienia zawierają 6 bitów synchronizacji, 16-bitowy żeton i 10-bitowe CRC. Dekoder szuka czerwonego obszaru i pierścienia, koryguje obrót/pochylenie i sprawdza CRC. To rzeczywisty algorytm lokalnego dekodowania obrazu, nie standardowy QR ani podpis kryptograficzny (`mockup/znak-kod.js:1–53`). Funkcja `qrSVG` w `core.js:101–105` rysuje natomiast pseudolosowy wzór przypominający QR i nie jest tym dekoderem.

Telefon tworzy `DEV` w sessionStorage, żeton przez `Math.random()`, zmienia go co 30 s i co 1,2 s wysyła heartbeat, jeśli dokument jest widoczny. Kamera jest rzeczywiście pobierana przez `getUserMedia`, obraz zmniejszany do szerokości 480 pikseli, a dekodowanie wykonywane co około 90 ms (`mockup/znak.js:3,22–36,59–82`). Kamera nie wysyła klatek na backend; backend rozpoznaje tylko żeton znaleziony lokalnie.

Skanujący przekazuje swoje dane właścicielowi znaku. Serwer przechowuje w pamięci mapę urządzeń, skrzynki i informację o skanowaniu. Aktywny odbiorca ma heartbeat młodszy niż 15 s, poprzedni żeton jest dopuszczony przez mniej niż 60 s od rotacji, a czyszczenie usuwa wpisy po 120 s bez heartbeat (`serwer/server.py:35–46`). Usuwanie jest wywoływane przy kolejnych heartbeat, nie niezależnym zegarem.

Zakresy telefonu: tożsamość, pełnoletność, prawo jazdy, dane mStłuczki (`mockup/znak.js:14–19`). Strona komputerowa prosi o sześć pól, m.in. PESEL i prawo jazdy (`mockup/komputer.html:114–116`). Widok zgody pokazuje odbiorcę i zakres, daje odmowę i przycisk udostępnienia; potem animację Face ID i wysłanie danych (`mockup/znak.js:84–98`). Odebrane dane na telefonie mają 180-sekundowy licznik widoczności (`mockup/znak.js:117–132`).

Ograniczenia tej demonstracji:

- `kto`, `zakres`, `dane`, `dev` pochodzą od klientów; serwer nie potwierdza organizacji ani tożsamości urządzenia. `/api/znak/przekaz` sprawdza istnienie odbiorcy, lecz nie weryfikuje nadawcy, żetonu ani zgody (`serwer/server.py:195–217`).
- 16-bitowy losowy żeton i CRC nie są mechanizmem kryptograficznego uwierzytelniania.
- Błąd wysyłania danych w `pConsent` jest połykany, po czym pokazywane jest „Dane przekazane”. Klient nie sprawdza też pola `ok` z odpowiedzi API (`mockup/znak.js:92–97`). Wymaga to osobnej weryfikacji UI.
- Skryptowa stłuczka kontynuuje po rozwiązaniu Promise znaku niezależnie od `ok`; zamknięcie może więc prowadzić dalej do stałych uczestników (`mockup/scenarios.js:78–83`).
- Dane drugiej strony otrzymane w live są przekazywane modelowi jako wynik narzędzia, lecz karta oświadczenia korzysta z wpisanego w backend Piotra Nowaka i stałego auta. Skrypt pokazuje jeszcze inny model auta niż backend (`mockup/scenarios.js:80`, `serwer/dane.py:47`, `serwer/akcje.py:434`).
- Na `/komputer` rzeczywiste jest oczekiwanie/pobranie i wyświetlenie danych oraz „Zacznij od nowa”. Przycisk „Przejdź do płatności” nie ma handlera (`mockup/komputer.html:108,123–142`). Nie powstaje rezerwacja ani płatność.

## 8. Dane, trwałość, reset i logi

| Stan | Miejsce i cykl życia | Konsekwencja |
|---|---|---|
| Wybór osoby | localStorage `mobOsoba` | Przetrwa odświeżenie. Zmiana osoby przeładowuje stronę. |
| Wariant portfela | parametr `uklad` w URL | Przetrwa odświeżenie z tym URL; brak własnego zapisu w localStorage. |
| Język | URL/prefiks i zapis `mobLang` | Kod zapisuje `mobLang`, lecz go nie odczytuje przy wyborze języka; sam zapis nie przywraca ustawienia (`mockup/i18n.js:7–10`). |
| Wątki i UI | tablica `CONVS`, elementy DOM, `pending` | Nowa rozmowa i przełączanie działają w pamięci; odświeżenie usuwa historię (`mockup/core.js:175–192`). |
| Świat live | `c.stan` osobne w każdej rozmowie | Nowa rozmowa zaczyna z `stan=null`; backend odtwarza bazę. Zastrzeżenie/zapłata z jednej rozmowy nie stają się wspólnym stanem innej (`mockup/agent.js:4–5,15–21`, `serwer/agent.py:382`). |
| Świat skryptowy | globalny `OFF` | Flagi zastrzeżenia/blokady/unieważnienia są wspólne między rozmowami tej strony, resetuje je odświeżenie (`mockup/scenarios.js:2,17,43,53`). |
| Znak | sessionStorage `mobDev`; mapy serwera `ZN` | ID urządzenia do końca sesji zakładki; skrzynki i urządzenia giną po restarcie serwera / czyszczeniu nieaktywnych (`mockup/znak.js:3`, `serwer/server.py:35–46`). |
| TTS, wiedza, słowniki | pamięć procesu; JSON na dysku dla słowników | Cache TTS jest czyszczony po przekroczeniu 300 wpisów; wiedza wczytywana raz; słowniki odświeżane przez mtime (`serwer/server.py:241–245`, `serwer/wiedza.py:44–72`, `serwer/tlumacz.py:33–46`). |

Stan początkowy obejmuje `pesel`, `zastrzezone`, `uniewaznione`, `zawieszone`, `zaplacone`, `pisma_wyslane`, `dzieci_nowe`; później dochodzą `sprawy` i `kontakt_kod` (`serwer/dane.py:49–52`, `serwer/akcje.py:31–34,619`). Nie ma endpointu „reset świata” ani usuwania rozmowy; reset uzyskuje się przez nową rozmowę lub odświeżenie zależnie od rodzaju stanu.

Data świata backendu jest na stałe **18.10.2026**, podczas gdy zegar UI, `today()`, skryptowe `dPlus()` i godziny potwierdzeń korzystają z zegara systemowego (`serwer/dane.py:7`, `mockup/core.js:6–10`, `mockup/scenarios.js:3`, `serwer/akcje.py:11–12`). Terminy „za 11 dni” i bieżąca data mogą się rozchodzić. Nie ma schedulera, który po czasie unieważni zawieszony dowód, przywróci zastrzeżenie PESEL, wyśle push albo zmaterializuje decyzję.

Serwer dopisuje JSONL do `AGENT_LOG` albo `serwer/agent.log`. Log zawiera m.in. tekst użytkownika, argumenty narzędzi i potwierdzeń, tekst STT, a dla tłumaczeń fragmenty przed/po. Nie ma w kodzie rotacji ani automatycznej redakcji danych (`serwer/server.py:12,30–33,181–184,230–233`, `serwer/agent.py:340,365,399,422`). Nie odczytywano istniejących logów.

Plik `BLOKADA` jest specjalnym przełącznikiem: health deklaruje agenta/STT, wyłącza TTS, a `/api/agent` zwraca stały tekst zamiast modelu. Nie jest to logowanie ani reset (`serwer/server.py:16–24,137,175–178,226,237`).

## 9. i18n i baza wiedzy

Kod obsługuje **16 kodów języka: polski i 15 tłumaczeń**: `pl,en,de,fr,es,it,pt,nl,cs,sk,sl,hu,ro,el,sv,uk`. Każdy z 15 plików słownika ma 1988 wpisów; istnieje 15 plików glosariusza. Liczby policzono ze struktur JSON, bez oceny jakości tłumaczeń. Komentarz „15 języków” w kliencie nie obejmuje precyzyjnie całej listy (`mockup/i18n.js:1,5`, `serwer/tlumacz.py:9–15`).

UI używa słowników i szablonów z liczbami zastępowanymi przez `{0}`, `{1}`. Obserwator DOM tłumaczy także `placeholder`, `aria-label`, `title`, `alt`; brakujące napisy wysyła w paczkach i pozostawia po polsku. Backend zapisuje brakujące źródła do `_zrodla.json`, nie generuje tłumaczeń UI automatycznie (`mockup/i18n.js:13–80`, `serwer/tlumacz.py:58–88`).

Agent pracuje po polsku; w innym języku wolny tekst wejściowy/wyjściowy i przyciski mogą być tłumaczone osobnymi wywołaniami OpenAI, a pola kart korzystają ze słowników. Wejście z polskimi znakami może pominąć tłumaczenie. Bez klucza lub przy błędzie tłumacz zwraca oryginał (`serwer/agent.py:330–366`, `serwer/tlumacz.py:90–150`). Wybranie lokalnego modelu przez `PROVIDER=zgodny` nie przenosi głosu i tłumaczenia na ten sam model (`serwer/agent.py:173–175`).

Lokalne pliki wiedzy:

| Plik | Rekordy | Unikalne URL w danym pliku | Daty aktualizacji zapisane w rekordach |
|---|---:|---:|---|
| `serwer/wiedza/cards.jsonl` | 1844 | 1613 | 05.11.2014–14.10.2026 |
| `serwer/wiedza/chunks.jsonl` | 22676 | 1613 | 05.11.2014–14.10.2026 |
| `serwer/wiedza/fakty_cards.jsonl` | 17 | 17 | 18.10.2026 |
| `serwer/wiedza/fakty_chunks.jsonl` | 93 | 17 | 18.10.2026 |

Łącznie to **1861 rekordów kart i 22769 fragmentów**; liczba wariantów kart nie jest liczbą odrębnych usług. Daty są metadanymi zapisanymi w paczce, nie wynikiem weryfikacji aktualności na stronach urzędowych.

Indeks powstaje lokalnie, leniwie lub w wątku przy starcie; obejmuje `cards/chunks` i pliki z sufiksami `_cards/_chunks`. Tokenizacja obcina słowa do 6 znaków i usuwa polskie znaki. Ranking BM25 grupuje wyniki po URL, premiuje nazwę usługi, zwraca warianty i do 7 sekcji. Nie ma embeddings ani pobierania aktualizacji z sieci (`serwer/wiedza.py:13–23,44–111`, `serwer/server.py:260`). `karta_uslugi` wybiera do 2 usług, 3 wariantów i po 700 znaków sekcji; wynik trafia do modelu, nie jako karta źródłowa na ekran (`serwer/dane.py:569–578`).

Prompt nakazuje najpierw sprawdzać kartę usługi i nie obiecywać czynności niedostępnych w aplikacji. Wymuszenie tej kolejności opiera się na instrukcji modelu, nie na walidatorze przepływu (`serwer/agent.py:42–43,423–430`).

## 10. Co jest działającym mechanizmem, co symulacją, co deklaracją

| Obszar | Mechanizm zaimplementowany w kodzie | Granica demonstracji |
|---|---|---|
| Rozmowa | Klient HTTP, historia, adaptery modeli, pętla narzędzi, zdarzenia UI. | Jakość i niezawodność odpowiedzi wymagają runtime; tryb live może kosztować. |
| Rejestry | Obiekty person i funkcje generujące wyniki; miejscami formaty i warunki. | Brak połączeń PESEL/CEPiK/ZUS/IKP/UFG/CERT itp. Napis źródła na karcie nie dowodzi integracji. |
| Urzędowe akcje | Karty, proste mutacje `stan`, numery spraw i statusy. | Brak faktycznych wniosków, dostarczenia pism, PDF, podpisów, płatności, rezerwacji i zgody drugiego rodzica. |
| Zdjęcie dokumentu | Przycisk dodaje stałą informację OCR Golfa. | Brak picker/kamery/OCR dla dokumentów; aparat działa osobno w skanerze znaku (`mockup/agent.js:197`). |
| Załączniki | Nazwy plików z persony i liczba załączników w karcie. | Brak bajtów PDF i uploadu; „Dodaj 3 zdjęcia” nie wybiera zdjęć. |
| Przypomnienia | Karta wyniku. | Brak zapisu, harmonogramu i powiadomień (`serwer/dane.py:471–472`). |
| Weryfikacja dokumentu/OC | Hash, stałe przypadki i walidacja części argumentów. | Wynik może wyglądać wiarygodnie dla dowolnych danych, mimo braku rejestru (`serwer/dane.py:120–139,271–308`). |
| Głos | Rzeczywiste `getUserMedia`, MediaRecorder, Web Audio, STT/TTS HTTP, fallback syntezy przeglądarki. | Wymaga urządzenia, zgód i dostawcy; offline mikrofon jest skryptowy. |
| Znak | Rzeczywisty lokalny dekoder i wymiana JSON przez wspólny serwer. | Dane i tożsamości są demonstracyjne, zgoda biometryczna animowana, brak kryptograficznej autentyczności. |

## 11. Głos, dostępność i wydajność widoczne w źródle

W live nagrywanie korzysta z `MediaRecorder`, preferowanego formatu audio, analizy RMS i automatycznego końca po ciszy; maksymalna długość pojedynczego nagrania to około 30 s (`mockup/agent.js:134–175`). Mikrofon jest zatrzymywany przed odczytem odpowiedzi, a zakończenie rozmowy ma jawny sygnał i dodatkowy regex backendu (`mockup/agent.js:78,108–110`, `serwer/agent.py:328–345`).

Backend próbuje ElevenLabs, po błędzie robi przerwę na 900 s i przechodzi do OpenAI; STT/TTS mają osobne modele i parametry języka (`serwer/server.py:48–73,86–120`). Klient ma fallback do `speechSynthesis`, wtrącenie „Już sprawdzam.”, obcinanie końcowej ciszy i równoległe generowanie pierwszego zdania oraz reszty odpowiedzi (`mockup/agent.js:88–125`). To obserwacja implementacji, nie ocena jakości polskiej wymowy.

Pozytywne przesłanki dostępności: etykiety przycisków ikonowych, `aria-live="polite"` na rozmowie, role dialogów i `aria-modal`, etykieta inputu, `aria-expanded` dla menu/historii, Escape w kilku nakładkach, obsługa Enter/Spacji dla odsłonięcia danych, style `:focus-visible`, wariant `prefers-reduced-motion` i safe area (`mockup/index.html:22–74`, `mockup/core.js:213–229`, `mockup/znak.js:139–141`, `mockup/style.css:13,133,182`).

Ograniczenia do sprawdzenia z klawiaturą/czytnikiem:

- Brak widocznego zarządzania focusem, pułapki fokusu i przywracania go w modalach; samo `aria-modal` nie zapewnia tych zachowań (`mockup/core.js:108–128,220–226`, `mockup/znak.js:40–44`).
- `.live` ma `role=button`, ale brak `tabindex` i osobnej obsługi klawiatury; jest zagnieżdżony wewnątrz przycisku karty. `.reveal` także tworzy interaktywny element wewnątrz przycisku (`mockup/core.js:43–58`).
- Wielokrotny wybór zmienia klasę `sel`, bez `aria-pressed`/checkboxów (`mockup/core.js:155–159`).
- Szczegóły dokumentu mają dialog bez programowej nazwy w HTML; głosowe stany zmieniają tekst, lecz brak jawnej roli live/status na `vstate` (`mockup/index.html:47–54,74`).
- Reguła ograniczenia ruchu znajduje się przed późniejszymi sekcjami CSS; wymaga sprawdzenia, czy późniejsze animacje i JS smooth scroll respektują preferencję (`mockup/style.css:182`, `mockup/core.js:133`, `mockup/variants.js:35,43`). Nie oceniano kontrastu, skalowania tekstu ani zgodności WCAG.

Wydajnościowo widać mało zależności, lokalne SVG i dane, cache TTS, cache promptu oraz ładowanie wiedzy w tle. Layout przelicza się na resize i po załadowaniu fontów, pionowa karuzela używa requestAnimationFrame i pasywnego scrolla (`mockup/core.js:63–94`, `mockup/scenarios.js:222–223`, `mockup/variants.js:44`). Zewnętrzny Inter jest ładowany z Google Fonts (`mockup/index.html:11–13`).

Koszty i obciążenia do pomiaru: pełna rosnąca historia w każdym żądaniu, synchroniczne ponowienia modeli, indeks z około 65 MB JSONL, observer całego DOM dla i18n, heartbeat co 1–1,2 s oraz dekoder obrazu na głównym wątku co około 90 ms. Brak limitu liczby rozmów, paginacji historii czy wirtualizacji wiadomości (`mockup/agent.js:15`, `serwer/agent.py:87–106,139–156`, `mockup/i18n.js:69–76`, `mockup/znak.js:36,64–80`, `mockup/komputer.html:132`). Nie mierzono czasu, pamięci, kosztu API ani płynności.

## 12. Lista weryfikacji UI wynikająca z kodu

Poniższe pozycje są zadaniami weryfikacyjnymi, nie raportem zaliczenia. Część dotycząca live/głosu wymaga świadomego dopuszczenia połączeń i kosztów; analizę wizualną można rozpocząć w `?tryb=skrypt`.

1. Wszystkie 5 układów × 4 persony; mDowód ukryty/odsłonięty, po powrocie z tła i w szczegółach. Wąski ekran, krótki viewport, klawiatura mobilna, powiększenie tekstu.
2. Menu osoby i wariantu, historia, nowe rozmowy, przełączanie w czasie odpowiedzi, lista spraw, skrzynka i dzwonek; aktualność fokusu i Escape.
3. Portfel: brak dowodu w zaznaczeniu, anulowanie, zastrzeżenie/blokada, unieważnienie, odnalezienie; różnica między stanem rozmowy a kartą portfela.
4. Stłuczka: ranni, brak zgodności, użytkownik sprawcą/poszkodowanym, zamknięcie znaku przed danymi, opis własny, fikcyjne dodanie zdjęć i dalsze zgłoszenie szkody.
5. Kupno auta: brak VIN/daty, demonstracyjne zdjęcie, ostrzeżenie licznika, PCC i umowa; sprawdzenie, czy komunikaty jasno odróżniają wynik przykładu od rzeczywistego odczytu.
6. Narodziny: wybór i wpisanie imienia, anulowanie, 800+, KDR; w skrypcie także treści po zmianie osoby na Jana/Ewę/Kacpra.
7. Skryptowe pismo, OC, podatek, punkty, ważność dowodu i KDR dla każdej osoby: odnotować stałe dane Marty zamiast traktować je jako stan persony.
8. Live: Ewa bez e-dowodu, Jan z PESEL już zastrzeżonym i leasingiem, Kacper z mandatem poza ePłatnościami i zmianą stałego obwodu; odróżnić warunek promptu od twardej odmowy backendu.
9. Głos: odmowa mikrofonu, cisza, przerwanie lektora, kolejna tura po karcie, powrót do pisania, zakończenie rozmowy; zanotować faktycznego dostawcę i możliwość fallbacku.
10. Znak telefon–telefon i telefon–komputer: oba kierunki, zakresy, odmowa, rotacja, nieaktualny znak, utrata sieci przed wysłaniem, odbiorca zamknięty, 180-sekundowy timeout.
11. `/komputer`: pojawienie się danych, reset, przycisk płatności; nie interpretować wyświetlonej tożsamości jako dokonanej rezerwacji.
12. Języki: adres z `?lang=`, długie etykiety, ukraiński/grecki, napisy z liczbami, aria-label, brakujące tłumaczenie i powrót do polskiego. Sprawdzić lokalnie ścieżki z prefiksem języka.
13. Zmiana świata między rozmowami i po odświeżeniu; niezależność `OFF`, `c.stan`, statycznego portfela i listy spraw.

Nie przeprowadzano w tej analizie pentestu, audytu prawnego treści, zewnętrznej weryfikacji źródeł ani prób rzeczywistego wykonania usług. Wnioski dotyczą dokładnie dostarczonej wersji kodu.
