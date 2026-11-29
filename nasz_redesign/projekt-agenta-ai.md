# Agent AI w prototypie mObywatel: projekt

Branch: `ai-asystent-krystian` (z `ui-skill-rework-krystian`). Prototyp: [prototyp/](prototyp/). Założenia całości: [projekt-prototypu.md](projekt-prototypu.md).

## Po co

Obecny mObywatel ma tylko prosty czat. W tym redesignie AI ma być wyraźnym wyróżnikiem: agent, który załatwia sprawy, a nie okno z odpowiedziami. Do tej pory asystent był kółkiem „Zapytaj” w rzędzie skrótów i ginął wśród innych funkcji.

Teza projektu zostaje: aplikacja sama mówi, co wymaga decyzji, i prowadzi sprawę do końca. Zmienia się rola AI. Agent przygotowuje, uzupełnia i wysyła, a człowiek tylko zatwierdza. Nie robimy „portfela z czatem” (tak wygląda mobywatel.ai, z którym jury porówna zgłoszenie). Ekrany zostają, a AI pracuje w każdym z nich.

## Cele

1. AI jest widoczne na każdym ekranie i ma własny, rozpoznawalny wygląd.
2. Każdą z czterech spraw głównych (Marta: urząd skarbowy, Jan: VAT, Ewa: nowy dowód, Kacper: mandat) da się załatwić z czatu od początku do wysyłki.
3. Kilka prostych czynności agent załatwia jednym ruchem w rozmowie.
4. Agent działa z wyprzedzeniem: gdy coś wymaga decyzji, ma już gotową propozycję i mówi o tym na ekranach (Dziś, pismo, dokument).
5. Czat i ekrany są jednym systemem: sprawę zaczętą w czacie można dokończyć klikając i odwrotnie.

## Czego nie robimy

- Prawdziwego modelu językowego. Zostaje tryb „Przygotowane odpowiedzi”. Podłączenie modelu (PLLuM, Bielik) to dalszy etap, a ten projekt ma mu przygotować grunt.
- Czatu jako ekranu głównego. Zakładki Dziś, Dokumenty, Usługi i Kod QR zostają.
- Nowych spraw prowadzonych krok po kroku poza czterema istniejącymi.

## Czego nie wolno (porażka, nawet jeśli działa)

- Agent wysyła albo płaci bez wyraźnej zgody na karcie zgody (przytrzymanie przycisku).
- Treść od AI wygląda jak treść urzędowa. Każda rzecz przygotowana przez AI ma znak AI.
- Stan w czacie różni się od stanu na ekranie sprawy.
- Dopiski „Symulacja” czy „przykładowy” w interfejsie. Prototyp zaznaczają tylko „O aplikacji” i panel demonstracji.

## Ograniczenia

- Vite 6, React 18, TypeScript strict, Vitest. Testy zostają zielone (obecnie 300); nowe zachowanie ma testy.
- Trzy języki interfejsu (pl, uk, en, słownik `DICT`). Każdy nowy napis ma tłumaczenia.
- Formy zależne od płci osoby (`persona.gender`, `byGender`).
- Daty w treściach tylko przez szablony (`{D+18}` itp.), nigdy na sztywno.
- Tryby jasny, ciemny (`[data-theme=dark]`) i wysoki kontrast. Ruch respektuje `prefers-reduced-motion`.
- Bez godła i oficjalnych logotypów.
- Prawo: agent może robić wszystko, na co prawo pozwala albo mogłoby pozwolić w przyszłości. To prototyp, więc obecne ograniczenia prawne nie są granicą, ale granicą jest zgoda człowieka.

## Rozważone podejścia

1. **Agent przechodzi przez te same kroki spraw w rozmowie (wybrane).** Kroki spraw (`confirm`, `choice`, `attachments`, `text`, `upload`) w czacie pokazują się jako dymki z przyciskami. Odpowiedzi idą do tego samego `caseReducer` co przy klikaniu. Karta zgody powstaje z istniejących wierszy sprawdzenia (`review`, ze źródłami). Jedno źródło prawdy, a kroki staną się potem „narzędziami” dla prawdziwego modelu. Na start kosztuje więcej pracy niż podejście 2.
2. **Osobne scenariusze rozmowy dla każdej sprawy.** Odrzucone: sprawa byłaby opisana dwa razy, a czat rozjechałby się z ekranem sprawy.
3. **Prawdziwy model z narzędziami.** Odrzucone na teraz: konkurs wymaga linku działającego bez logowania i bez klucza, a pokaz zależałby od zewnętrznego serwera.

## Decyzje użytkownika

Ustalone na makietach (w kolejności):

1. **Znak AI: mieniąca się obwódka.** Wolno krążąca, tęczująca obwódka (niebieski `#2F3CED` → fiolet `#7C4DE8` → róż `#C04BD9` → błękit `#1FA2E6`) i ikona iskry (gwiazdka czteroramienna z małą drugą). Ma ją wyłącznie AI: pole asystenta, przycisk asystenta, treści przygotowane przez AI. Obwódka pola i przycisku krąży (ok. 6 s na obrót, przy ograniczonym ruchu stoi). Treści od AI mają cienką obwódkę nieruchomą i nagłówek z iskrą („Asystent”, „Agent przygotował odpowiedź”).
2. **Ekrany szczegółów: pole na dole.** Na ekranach bez paska zakładek stoi na dole pływające pole „✦ Zapytaj o {kontekst}…”. Dotknięcie otwiera asystenta z kontekstem tego ekranu. *(Decyzja autora projektu: bez mikrofonu z makiet. Wejście głosem jest poza zakresem w `projekt-prototypu.md`, a przycisk, który nic nie robi, w pokazie byłby gorszy niż jego brak.)* Kółko „Zapytaj” znika z rzędu skrótów dokumentów.
3. **Ekrany z zakładkami: okrągły przycisk.** Na Dziś, Dokumentach, Usługach i Kodzie QR zostaje okrągły przycisk obok paska (obecny `.n-fab`), ale z iskrą i krążącą obwódką.
4. **Zgoda w czacie, karta pełna.** Agent kończy sprawę w rozmowie. Na końcu pokazuje kartę „✦ Gotowe do wysłania”: tytuł, adresat, każde pole w jednej linii ze źródłem („z mDowodu”, „z Twoich plików”, „Twój wybór”), przy polach do zmiany link „Zmień”. Pod spodem `HoldButton` („Przytrzymaj, aby podpisać i wysłać”) i informacja, czym się podpisuje.
5. **Zakres: głębia i szerokość.** Cztery sprawy w pełni z czatu oraz kilka prostych czynności jednym ruchem.
6. **Główna droga do sprawy prowadzi przez czat.** Główny przycisk sprawy na ekranie „Dziś”, w piśmie w Skrzynce i na ekranie sprawy to „Załatw z asystentem”. Otwiera asystenta z kontekstem sprawy, a agent od razu zaczyna rozmowę prowadzącą (bez czekania na pytanie). Obok jest mniejszy przycisk „Wypełnię sam”, który prowadzi do obecnych kroków (`flow`). Gdy sprawa jest w toku, przyciski mówią „Dokończ z asystentem” / „Dokończ sam”. Po wysłaniu zostaje obecne zachowanie.

Makiety: `scratchpad/ai-makiety/.../content/` (`znak-ai.html`, `karta-zgody.html`, `ekrany-glowne.html`). To pliki robocze; ten dokument jest wiążący.

## Jak to działa

### Rozmowa prowadząca sprawę

- Asystent rozpoznaje zamiar rozpoczęcia sprawy osoby („muszę wyrobić nowy dowód”, „odpowiedz urzędowi”, „zapłać mandat”, „VAT”) regułami w `src/assistant/rules.ts`. Podpowiedzi w pustym czacie i w kontekście sprawy zawierają takie zdanie.
- Pierwsza odpowiedź mówi, co agent już ma i skąd (lista z ✓), a czego potrzebuje (lista z ○). Potem agent zadaje kolejne niezałatwione kroki sprawy, jeden na wiadomość.
- Krok w rozmowie wygląda tak:
  - `choice`: dymek z pytaniem i przyciski-odpowiedzi.
  - `confirm`: fakty z kroku i dwa przyciski (`yes` / `no`). Odpowiedź „nie” kończy sprawę jak na ekranie (`exit`) i agent mówi, co dalej.
  - `upload`: agent proponuje plik (`sampleFileName`) z „Twoich plików” z przyciskami „Tak, użyj tego” / „Wybierz inne”.
  - `attachments`: lista pozycji z zaznaczeniem, domyślnie to, co zaznaczyłby człowiek, i przycisk „Gotowe”.
  - `text`: agent pokazuje szkic (`draft`) z oznaczeniem „Szkic asystenta” oraz przyciski „Zostaw tak” / „Popraw”. „Popraw” pozwala wpisać tekst w polu czatu.
- Agent nie odpowiada za człowieka na żaden krok sprawy, także na `confirm`. Lista ✓ to dane, które agent bierze sam: wiersze sprawdzenia (`review`) ze źródłem z rejestru lub dokumentu, np. „z mDowodu”. Lista ○ to kroki sprawy, na które człowiek jeszcze nie odpowiedział. *(Decyzja autora projektu: sprawy celowo nie zgadują kwot ani wyborów, a „nic bez zgody” obejmuje też odpowiedzi.)*
- Każda odpowiedź w czacie wysyła tę samą akcję `answer` do stanu sprawy, z tym samym `stepId`. Jeśli sprawa była już zaczęta na ekranie, czat zaczyna od bieżącego kroku (`stepIndex`).
- Gdy wszystkie kroki są zrobione, agent pokazuje kartę zgody. „Zmień” przy polu cofa do tego kroku w rozmowie (jak `edit` na ekranie sprawdzenia).
- Przytrzymanie wysyła tą samą drogą co ekran sprawy (`useSubmitCase`). Wynik (wysłane albo błąd przy symulowanym braku sieci) pokazuje się w czacie jako wiadomość agenta z numerem sprawy i linkiem „Otwórz sprawę”. Stan „nie wysłano” ma przycisk ponowienia, jak na ekranie.
- Rozmowa trzyma się w historii czatu osoby, jak dziś. Nowe rodzaje wiadomości (krok, karta zgody, wynik) muszą przetrwać zapis i odczyt stanu (`saveState` / `loadState`).

### Proste czynności jednym ruchem

Propozycja (do potwierdzenia przez użytkownika, zob. „Do decyzji budującego”):

- „Sprawdź OC” (np. Transportera u Jana): odpowiedź z danymi pojazdu, terminem i źródłem.
- „Ile mam punktów karnych”: odpowiedź z liczbą i źródłem (już częściowo jest).
- „Pokaż kod QR mDowodu”: od razu otwiera arkusz kodu.
- „Opłać składkę ZUS” (Jan, pozycja z Dziś, reguła `zusItem` już istnieje): karta zgody z kwotą, odbiorcą i rachunkiem, z którego idzie płatność, i przytrzymaniem. Po zgodzie pozycja znika z Dziś (istniejący stan `hiddenItems`, czyszczony resetem demonstracji), a w czacie jest potwierdzenie z numerem. *(Decyzja autora projektu: zamiast „Zastrzeż dokument”, które wymagałoby nowego stanu i zderzałoby się ze sprawą nowego dowodu Ewy.)*

### AI na ekranach

- **Pole „Zapytaj o…”** na wszystkich ekranach wypychanych bez paska zakładek: dokument, Karta Dużej Rodziny (także karta bliskiego), sprawa, historia pojazdu, usługa. Tekst według kontekstu, z mianownikiem z tytułu, np. „Zapytaj o mDowód…”, „Zapytaj o tę sprawę…”. Nie ma go w samym asystencie, w krokach sprawy (tam na dole są przyciski kroku) ani w arkuszach. Treść ekranu ma dolny odstęp, żeby pole niczego nie zasłaniało.
- **Usunąć stare wejścia:** kółko „Zapytaj” w `Shortcuts` (dokumenty, KDR), wiersz „Zapytaj o tę sprawę” na ekranie sprawy, przycisk „Zapytaj asystenta” na ekranie usługi. Wejście z braku wyników w Usługach zostaje, ale ze znakiem AI.
- **Dziś:** karta sprawy głównej ma linijkę od agenta w obwódce: co agent już ma i ile pytań zostało, np. „Agent ma fakturę FV 114/2026 i szkic wyjaśnienia. Zostały 3 pytania.” Agent nie wypełnia odpowiedzi z wyprzedzeniem, więc stan sprawy przed startem zostaje `new`. Treść linijki zależy od stanu sprawy (przed startem, w toku, wysłana). *(Decyzja autora projektu: bez „Zostało Ci zatwierdzić”, bo to byłaby nieprawda, dopóki człowiek nie odpowie.)*
- **Pismo w Skrzynce:** nad treścią pisma streszczenie od agenta: co to znaczy i co zrobić. Pod nim przyciski jak w decyzji 6.
- **Dokument:** notatka agenta nad danymi, gdy jest coś do powiedzenia (np. „Dowód jest ważny jeszcze ponad 3 lata. Przypomnę Ci pół roku przed terminem.”). Bez notatki, gdy nie ma nic ważnego.
- Treści od AI są przygotowane per osoba w danych (obok `assistantSuggestions`), nie generowane.

### Zmiana w założeniach

`projekt-prototypu.md`, sekcja „Asystent”, mówi: „Asystent sam nic nie wysyła i nie potwierdza”. Po tej zmianie: asystent wysyła po wyraźnej zgodzie na karcie zgody w czacie, a każda wysyłka trafia do historii sprawy jak z ekranu. Sekcję trzeba poprawić razem z wdrożeniem.

## Kolejność

1. Znak AI (tokeny, obwódka, iskra), przycisk na zakładkach, pole „Zapytaj o…” na ekranach szczegółów, usunięcie starych wejść.
2. Rozmowa prowadząca sprawę i karta zgody dla jednej sprawy (Ewa: nowy dowód), potem pozostałe trzy. W tym etapie także przyciski „Załatw z asystentem” / „Wypełnię sam” (decyzja 6).
3. Proste czynności.
4. Treści agenta na Dziś, w piśmie i na dokumentach.

Każdy etap działa sam i nadaje się do osobnego commita.

## Do decyzji budującego

- Nazwy typów i plików, kształt nowych rodzajów wiadomości w `ChatMessage` / `AssistantReply`.
- Dokładne odstępy, cienie i rozmiary, o ile trzymają się makiet i obecnych tokenów.
- Treść komunikatów agenta per osoba, w duchu przykładów powyżej i tonu aplikacji (krótko, konkretnie, bez entuzjazmu).
- Lista prostych czynności to propozycja autora projektu. Użytkownik może ją zmienić przed wdrożeniem etapu 3.
