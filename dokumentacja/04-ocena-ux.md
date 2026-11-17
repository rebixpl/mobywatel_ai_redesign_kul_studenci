# Ocena UX i wzorców prototypu

Stan 17.11.2026. Ocena ekspercka po przejściu UI, nie wyniki badań z obywatelami. Priorytety są oceną zespołu: **P1** — mylący skutek/osoba/autoryzacja, **P2** — utrudnienie ukończenia lub zrozumienia, **P3** — dalsze dopracowanie. Problem demonstracji nie oznacza identycznego problemu oficjalnej aplikacji ani modelu live.

## Co warto zachować

| Dobry wzorzec | Dlaczego ma wartość | Co dopracować |
|---|---|---|
| Karta przed czynnością, nazwany przycisk i „Anuluj” | Człowiek widzi dane i skutek przed potwierdzeniem; np. dowód, pismo, podatek | Uzupełnić o edycję, odbiorcę, źródło i pełny zakres skutków |
| Informacja o nieodwracalności unieważnienia | Konsekwencja jest widoczna przed kliknięciem | Oddzielić od czasowego zawieszenia i od SDZ, zweryfikować rodzaj dokumentu |
| „Co chcesz załatwić?” i przykłady sytuacji | Wejście przez cel, bez znajomości nazwy rejestru | Zapewnić równorzędną listę usług i obsługę spoza przykładów |
| Pytanie o rannych przed mStłuczką | Najpierw rozstrzyga warunek bezpieczeństwa | Zapewnić pełną gałąź braku zgody, uprawnienia i przerwania |
| Kolejne kroki po wyniku | USC → świadczenie/KDR; nowy dowód → wizyta/przypomnienie | Zamiast wielu luźnych rozmów utrzymać stan całej sprawy |
| Dane dokumentu dostępne bez rozmowy | Proste pokazanie dokumentu nie wymaga generowania odpowiedzi | Nie ukrywać tej ścieżki za AI |
| Maskowanie mDowodu i zakres przekazania danych | Sygnalizuje kontrolę ujawniania informacji | Kontrola musi obejmować również pozostałe dokumenty i odbiorcę |
| Alternatywne układy i cztery osoby | Ułatwiają porównania koncepcji i różnych kontekstów | Każda osoba musi mieć konsekwentnie własne wyniki |
| Jawny fallback dla nieznanego tematu | Nie udaje załatwienia nieobsługiwanej usługi | Dodać konkretną drogę do instrukcji/usługi i pomocy człowieka |

## Rejestr problemów i poprawek

| ID / priorytet / dowód | Obserwacja i znaczenie | Co zrobić lepiej |
|---|---|---|
| **U01 P1, UI** — [16](dowody/16-stluczka-po-anulowaniu-znaku.txt) | Zamknięcie wymiany znaku przechodzi do rzekomo otrzymanych danych. Człowiek traci kontrolę nad warunkiem dalszego procesu. | Anulowanie kończy krok bez pobrania danych; wznowienie wymaga ponownej, skutecznej zgody. Testować odmowę i timeout. |
| **U02 P1, UI** — [53](dowody/53-jan-vat-niezgodnosc.txt), [56](dowody/56-ewa-dowod-niezgodnosc.txt), [59](dowody/59-kacper-punkty-niezgodnosc.txt) | Osoba, temat i treść nie są zgodne: VAT → PIT Marty, Ewa → wniosek Marty, punkty → OC. | Jeden model danych osoby i sprawy; widoczny kontekst; test przejść dla każdej persony i unikalne mapowanie kafli. |
| **U03 P1, kod + UI** — [architektura](03-architektura-prototypu.md), [19](dowody/19-stluczka-potwierdzenie.txt) | Face ID to animacja; karta mStłuczki deklaruje obie strony, a lokalny przebieg potwierdza jedna. | W demonstracji oznaczać symulację. Pokazać osobne statusy podpisów; autoryzację i dowód wykonania modelować jako wynik odrębnego systemu. |
| **U04 P1, UI** — [38](dowody/38-oc-przypomnienie.txt), [71](dowody/71-pojazd.txt) | W listopadzie przypomnienie przyjmuje datę 25 października; ekran auta mówi „Dokument ważny” mimo październikowego końca OC. | Jeden zegar demonstracji, daty względne obliczane z danych; osobne statusy dokumentu, OC i badania. Odrzucać przypomnienie z przeszłości. |
| **U05 P2, UI + kod** — [22](dowody/22-auto-ocr.txt), [18](dowody/18-stluczka-zdjecia.txt) | Klik zdjęcia wstawia gotowy OCR lub trzy zdjęcia bez wyboru pliku. Odczyt jest przyjmowany bez korekty. | Jawny przykładowy załącznik albo rzeczywisty wybór fikcyjnego pliku, podgląd i edycja OCR. Nie deklarować rozpoznania czegoś, czego nie przesłano. |
| **U06 P2, UI** — [74](dowody/74-auto-umowa-krok.txt), [25](dowody/25-dziecko-potwierdzenie.txt) | Stała cena, rodzic, adres i urząd trafiają do karty bez zebrania/edycji. | Pochodzenie każdego pola, potwierdzenie danych wstępnych i „Zmień”; nie zgadywać istotnych danych. |
| **U07 P2, UI** — [65](dowody/65-historia.txt), [66](dowody/66-historia-po-reload.txt) | Historia znika po reloadzie. W trudnej sprawie nie wiadomo, jak wrócić do wykonanego kroku. | Zaprojektować szkic i stan sprawy niezależne od rozmowy; opisać zasady zapisu/usuwania historii. Nie utożsamiać trwałości czatu z trwałością wykonania. |
| **U08 P2, UI** — [61](dowody/61-legitymacja-asystent.txt) | Skrót do pomocy o legitymacji prowadzi do fallbacku i żeńskiej sugestii utraty portfela. | Kontekstowa pomoc powinna obsługiwać wskazany dokument; lokalizacja treści także według osoby, bez nieuzasadnionych założeń o płci. |
| **U09 P2, UI** — [06](dowody/06-pismo-potwierdzenie.txt), [07](dowody/07-pismo-wynik.txt) | Pismo ma gotowe załączniki i szkic, ale brak sposobu sprawdzenia/poprawienia ich; status natychmiast staje się doręczeniem. | Podgląd i zmiana załączników, korekta szkicu; rozdzielić przygotowanie, wysłanie i potwierdzone doręczenie. |
| **U10 P2, kod** — raport 03, `agent.js:32–35` | Awaria live może przełączyć rozmowę na skrypt, bez wyraźnego oznaczenia innego trybu. | Błąd usługi i tryb demonstracyjny muszą mieć odrębne komunikaty; brak fałszywej pewności wyniku. To ustalenie statyczne, nie odtworzony błąd API. |
| **U11 P2, UI + kod** — [15](dowody/zrzuty/15-znak-przyjmij.jpg), raport 03 | Własny znak optyczny wymaga nowej nauki, kamery i drugiego urządzenia. Nie porównano jego skuteczności z QR. | Zweryfikować korzyść, czas skanu, błędy i alternatywę bez kamery; odbiorca i dokładny zakres danych przed zgodą. |
| **U12 P2, kod + oględziny** — raport 03, [50](dowody/zrzuty/50-uklad-siatka.jpg) | Małe opisy, obcięte statusy i kontrolki poza ekranem w drzewie AX wymagają oceny dostępności. | Testy klawiaturą/czytnikiem, zarządzanie fokusem, inert/ukrywanie nieaktywnych widoków, reflow i większy tekst. Nie deklarujemy wyniku WCAG na podstawie screenshotów. |
| **U13 P3, UI** — [42](dowody/42-kdr-partnerzy.txt) | „Muzeum w okolicy” i „Basen miejski” nie są konkretnymi miejscami; źródła kart to etykiety, nie zawsze dostępne linki. | Konkretne dane albo jawny przykład; źródło z datą, otwarciem instrukcji i drogą sprawdzenia aktualności. |

Wybrane obietnice usług sprawdzono osobno w [09 — weryfikacja treści](09-weryfikacja-tresci-uslug.md). Nie traktujemy samego braku rzeczywistej integracji państwowej jako błędu koncepcji; oceniamy, czy demonstracja jasno pokazuje swoje granice i spójny proces.

## Pięć układów dokumentów

Ocena po oględzinach, bez pomiarów użyteczności. Nie wybieramy zwycięzcy przed zadaniami z użytkownikami.

| Wariant | Zaleta | Koszt / ryzyko | Hipoteza zastosowania |
|---|---|---|---|
| Stos | Znajoma metafora portfela, duży mDowód | Zasłonięte dane innych kart; trzeba wiedzieć, gdzie nacisnąć | Szybkie pokazanie najczęściej używanego dokumentu |
| Karuzela pozioma | Duża karta i wyraźny status wybranego dokumentu | Pozostałe dokumenty odkrywa się gestem; dużo pustego miejsca | Mała liczba kart, wyraźny przycisk/lista alternatywna |
| Pionowa karuzela | Sygnalizuje kolejną kartę | Konkurencja przewijania i częściowa widoczność następnej | Eksperyment do porównania, bez zakładania przewagi |
| Lista | Najłatwiej przeskanować nazwy dokumentów | W demonstracji status pojazdu i opis są ścinane, powtarzane zdjęcia zajmują miejsce | Lista z pełnym statusem i akcją, zwłaszcza przy dużym tekście |
| Siatka 2×2 | Wszystkie cztery typy dokumentów na raz | Mała karta, obcięte daty i drobne dane | Szybki wybór typu dokumentu, pełne dane dopiero w szczegółach |

Przy zachowaniu rozpoznawalności mObywatela warto utrzymać nazwy dokumentów, spokojną hierarchię, spójne ikony i znajome akcje. Nowość powinna wynikać ze skuteczniejszego prowadzenia sprawy. Zmiana wszystkich kolorów, ukrycie dokumentów pod czatem czy efektowne animacje bez wartości utrudniłyby porównanie i nauczenie aplikacji — to hipotezy do testu, nie wyniki badań.
