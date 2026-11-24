# Przejście lokalnego prototypu

Badanie: **17.11.2026, około 18:48–19:07, Europe/Warsaw**. Źródło: dostarczony katalog `koncepcja_ze_strony_konkursu/mobywatel-ai/`. Nie zastępowano go nowszą paczką z internetu i nie zakładano zgodności bajtowej z aktualną wersją hostowaną.

## Środowisko i metoda

- Serwer Python 3.9 z paczki, adres `127.0.0.1:8790`; przeglądarka IAB obsługiwana przez CUA.
- Uruchomienie z wrappera wyłączającego `server.k` i `agent.klucz`. Nie czytano pęku kluczy i nie wykonywano płatnych wywołań modeli. [Skrypt odtworzenia](skrypty/uruchom_audyt.py).
- Ręcznie kierowany przegląd UI: odczyt dostępności/DOM, klikanie rzeczywistych przycisków, wpisywanie fikcyjnych pytań, zrzuty kluczowych stanów. Nie wywoływano funkcji produktu przez konsolę ani nie zmieniano jego stanu przez JavaScript.
- Rozmowy działały w **trybie scenariuszowym**. Akcje, podpisy, płatności, pisma i zgłoszenia były lokalnymi symulacjami. Nie wykonano czynności w urzędzie, banku, ZUS ani CERT.
- Po przeglądzie wykonano [11 sprawdzeń HTTP](dowody/runtime-http.json): dwa serwery z tymi samymi plikami statycznymi, health z `agent/stt/tts=false`, słownik angielski oraz kontrolowane odmowy 503 endpointów modelu i głosu. To sprawdzenie konfiguracji audytu, nie test modelu.
- Zachowano pełne snapshoty DOM. Część zawiera także elementy przesunięte poza ekran przez CSS; nie należy traktować każdego węzła snapshotu jako widocznego przycisku. Zrzut pokazuje stan wizualny.
- Próba ustawienia viewportu 390×844 nie zmieniła odczytanych wymiarów DOM 693×921. Nie zaliczono jej jako testu tego breakpointu; ustawienie zresetowano. [Zapis ograniczenia](dowody/viewport.json). Nie wykonano walidacji na fizycznym telefonie.

## Ekrany i nawigacja

| Obszar | Faktycznie sprawdzony zakres | Dowody |
|---|---|---|
| Dokumenty | Stos, lista ze statusem, karuzela pozioma, karuzela pionowa, siatka 2×2 | 02–03, 48–50, 68 |
| Menu demonstracji | Zmiana układu i przełączenie wszystkich czterech osób | 51–59 oraz URL snapshotów |
| Szczegóły | mDowód i dane dowodu, KDR, prawo jazdy, pojazd, legitymacja Kacpra | 04, 60, 69–71 |
| Przypomnienia | Arkusze spraw Marty, Jana, Ewy i Kacpra; lista zbiorcza w czacie | 05, 52, 55, 58, 72 |
| Czat | Sugestie startowe, wpisywanie, nowa rozmowa, odpowiedzi, karty, wybór wielu dokumentów, potwierdzenie i anulowanie | 06–47, 73–78 |
| Historia | Lista rozmów, powrót do wcześniejszej, odświeżenie i ponowne otwarcie historii | 65–66 |
| Znak / komputer | Ekran przyjmowania danych, anulowanie, strona wypożyczalni i oczekiwanie na skan | 14–16, 62 |

Numery odnoszą się do nazw plików w [galerii](dowody/galeria.md). Dwa początkowe zrzuty mają częściowo przyciętą dekoracyjną ramkę telefonu; późniejszy zrzut 68 pokazuje cały stos. Nie jest to dowód braku dostępu do treści na telefonie.

## Przebiegi spraw

| Scenariusz | Kolejne kroki i wynik obserwacji | Dowody |
|---|---|---|
| Pismo z urzędu | Lista spraw → wyjaśnienie → szkic odpowiedzi z trzema fakturami → karta odbiorcy/podpisu → potwierdzenie → „Pismo doręczone”. Nie ma wyboru rzeczywistych plików ani edytora szkicu. | [06](dowody/06-pismo-potwierdzenie.txt), [07](dowody/07-pismo-wynik.txt) |
| Utrata portfela | Wybór dowodu i kart → zbiorcza blokada/SDZ → wynik → informacja, że karty zastrzega bank → osobne PESEL → wynik. | [08](dowody/08-portfel-potwierdzenie.txt)–[11](dowody/11-pesel-wynik.txt) |
| Znalezienie portfela | Nowa rozmowa z zachowanym stanem bieżącej sesji → karta cofnięcia SDZ/blokady → potwierdzenie → dowód odblokowany. | [34](dowody/34-znaleziony-portfel.txt), [35](dowody/35-znaleziony-wynik.txt) |
| Unieważnienie i nowy dowód | Ponowna utrata → blokada → trwałe unieważnienie z ostrzeżeniem → nowy wniosek → potwierdzenie → numer i wizyta → przypomnienie. | [44](dowody/44-uniewaznienie-potwierdzenie.txt)–[47](dowody/47-nowy-dowod-wynik.txt) |
| Stłuczka z rannymi | Pytanie o rannych → Tak → instrukcja 112; nie wybierano połączenia telefonicznego. | [12](dowody/12-stluczka-start.txt), [13](dowody/13-stluczka-ranni.txt) |
| Stłuczka bez rannych | Nie → znak do wymiany → **X / zamknięcie** → mimo tego pojawiają się fikcyjne dane obu stron → drugi kierowca jako sprawca → cofanie z parkingu → „Dodaj 3 zdjęcia” bez plików → potwierdzenie oświadczenia → zgłoszenie szkody. | [14](dowody/14-stluczka-kolejny-krok.txt)–[20](dowody/20-stluczka-wynik.txt) |
| Kupno auta / historia / PCC | Wariant zdjęcia oraz wariant samego numeru → prośba o VIN/datę → stały OCR → historia Golfa i ostrzeżenie przebiegu → wyjaśnienie PCC. | [21](dowody/21-auto-start.txt)–[23](dowody/23-auto-pcc.txt), [73](dowody/73-auto-numer.txt) |
| Kupno auta / umowa | Historia → przygotowanie umowy ze stałą ceną → karta podpisów → wysłanie do sprzedającego. Kończy się oczekiwaniem na jego podpis, nie pełną rejestracją samochodu. | [74](dowody/74-auto-umowa-krok.txt), [75](dowody/75-auto-umowa-wynik.txt) |
| Urodzenie / 800+ | Wybór Heleny → karta USC → wysłanie → 800+ → karta → wysłanie do ZUS. | [24](dowody/24-dziecko-start.txt)–[27](dowody/27-dziecko-800plus.txt) |
| Urodzenie / KDR | Osobny przebieg z Ignacym → USC → KDR → potwierdzenie → wniosek wysłany do gminy. | [76](dowody/76-dziecko-kdr.txt), [77](dowody/77-dziecko-kdr-wynik.txt) |
| Podejrzany SMS | Przykładowy SMS → stała ocena → wariant ujawnienia danych karty → instrukcja bankowa → anulowanie, poprawny komunikat o niewysłaniu. Drugi przebieg: tylko odczyt → potwierdzenie zgłoszenia → wynik CERT. | [28](dowody/28-sms-start.txt)–[31](dowody/31-sms-anulowanie.txt), [78](dowody/78-sms-zgloszenie.txt) |
| Punkty | Pytanie tekstowe Marty → 5 punktów, limit 24, data usunięcia. | [36](dowody/36-punkty.txt) |
| OC | Data końca 29.10.2026 → przypomnienie 25.10 → system przyjmuje datę będącą w przeszłości względem badania. | [37](dowody/37-oc.txt), [38](dowody/38-oc-przypomnienie.txt) |
| Podatek | Karta 210 zł / Apple Pay / termin 16.11 → potwierdzenie → numer wyniku; bez rzeczywistego portfela płatniczego. | [39](dowody/39-podatek-potwierdzenie.txt), [40](dowody/40-podatek-wynik.txt) |
| KDR / ważność dokumentu | Wyjaśnienie ulg → przykładowi partnerzy; osobne pytanie o ważność dowodu i propozycja przypomnienia. | [41](dowody/41-kdr.txt)–[43](dowody/43-waznosc-dowodu.txt) |
| Nieobsługiwane pytania | Paszport za granicą oraz zameldowanie → jawny fallback z trzema sugestiami. Brak źródła/dalszej instrukcji konkretnej usługi. | [32](dowody/32-paszport-routing.txt), [33](dowody/33-meldunek-fallback.txt) |

## Test czterech osób

| Persona | Wynik rzeczywistego wejścia z jej ekranu | Wniosek ograniczony do trybu skryptowego |
|---|---|---|
| Marta | Portfel, pismo, rodzina, auto i ochrona danych tworzą spójną główną demonstrację | Większość skryptów pisano pod tę osobę |
| Jan | Kafel VAT → pismo o uldze termomodernizacyjnej w Warszawie-Mokotowie | Nie zachowano kontekstu sprawy Jana — [53](dowody/53-jan-vat-niezgodnosc.txt) |
| Ewa | Kafel końca ważności → wniosek Marty Kowalskiej, Urząd Dzielnicy Mokotów | Błędna osoba/urząd — [56](dowody/56-ewa-dowod-niezgodnosc.txt) |
| Kacper | Kafel „Punkty karne: 3 z 20” → odpowiedź o OC Toyoty Marty | Błędne mapowanie kafla do `S.oc` — [59](dowody/59-kacper-punkty-niezgodnosc.txt) |
| Kacper / legitymacja | Prawidłowa karta PG i ważność; „Zapytaj asystenta” o ulgę → fallback w rodzaju żeńskim | Dokument działa, tematyczna pomoc w tej wersji nie — [60](dowody/60-legitymacja.txt), [61](dowody/61-legitymacja-asystent.txt) |

## Historia i ciągłość

W obrębie otwartej strony można wrócić do rozmowy z listy. Po odświeżeniu strony i ponownym otwarciu historii pojawia się pusta lista „Tu pojawią się Twoje rozmowy”. Wybrana osoba/układ pozostają w URL, ale rozmowy nie przetrwały reloadu. [Przed](dowody/65-historia.txt), [po](dowody/66-historia-po-reload.txt). Jest to zgodne z przechowywaniem historii w pamięci opisanym w raporcie 03.

## Czego nie zaliczamy jako przetestowanego

- **Live:** jakość odpowiedzi modelu, wywoływanie 66 narzędzi przez model, opóźnienia, odmowy i zachowanie po błędzie dostawcy. Sprawdzono kod tych mechanizmów, nie wykonanie.
- **Głos:** rzeczywiste nagranie, STT/TTS, odmowa mikrofonu, hałas i dostępność dla osób niedosłyszących. Nie udzielano dostępu do mikrofonu.
- **Skanowanie:** pełna wymiana między dwoma fizycznymi urządzeniami, zgoda/odmowa odbiorcy, precyzja własnego kodu optycznego. Sprawdzono ekran i anulowanie; nie udzielano dostępu do kamery.
- **Języki:** 15 dodatkowych słowników policzono i przeanalizowano w kodzie, ale nie wykonano kontroli językowej wszystkich ekranów i języków.
- **Dostępność:** brak sesji z VoiceOver/TalkBack, użytkownikami technologii asystujących, dużym tekstem i różnymi rzeczywistymi urządzeniami. Snapshot AX nie zastępuje takiego badania.
- **Warianty:** nie odtwarzano każdej kombinacji wyborów, np. wszystkich zestawów utraconych kart, każdego imienia/opisu stłuczki i każdej alternatywy braku zgody. Cały katalog tych gałęzi opisuje raport 03.

To szerokie przejście głównych ekranów i rodzin scenariuszy, nie deklaracja pokrycia wszystkich możliwych stanów. Materiał umożliwia odtworzenie konkretnych zaobserwowanych problemów.
