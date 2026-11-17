# 05. Audyt repozytorium fajfer/mObywatel

Stan badania: **17 listopada 2026**. Analizowany commit: **`d39d2f947b1078332d758de086cb3cb7dd163940`**, gałąź `master`, data commitu 4 stycznia 2026, 14:34:31 CET. Wszystkie poniższe odwołania do kodu są przypięte do tego commitu. Lokalna kopia: `materialy_zrodlowe/fajfer-mObywatel/`, bez zagnieżdżonego katalogu `.git`.

## Wniosek dla redesignu

Repozytorium jest użytecznym materiałem do badania **systemu projektowego i zachowania elementów UI**. Nie jest kompletnym projektem produkcyjnej aplikacji mObywatel ani gotowym demonstratorem do włączenia w emulatorze. Zawiera kod Kotlin/Jetpack Compose dla Androida oraz SwiftUI, ikony i przykłady testów dla iOS. Nie dostarcza kompletnej konfiguracji budowania ani przepływów usług publicznych. Wniosek wynika z inwentarza plików i inspekcji kodu, a nie tylko z README. Zobacz [analizowane drzewo repozytorium](https://github.com/fajfer/mObywatel/tree/d39d2f947b1078332d758de086cb3cb7dd163940).

Do naszego projektu szczególnie przydatne są modele kart, przycisków, komunikatów i **czatu z asystentem**. Można odtworzyć je w samodzielnym prototypie na danych fikcyjnych. Połączenie z rzeczywistymi dokumentami, logowaniem i usługami wymagałoby odrębnej implementacji oraz właściwego dostępu do tych systemów.

## Pochodzenie i granice wiarygodności

Właścicielem analizowanego repozytorium GitHub jest `fajfer`. Opis repozytorium przedstawia je jako kopię kodu z rządowej przeglądarki źródeł; `REUSE.toml` wskazuje COI jako dostawcę pakietu i podaje adres tej przeglądarki. Jest to deklaracja pochodzenia w kopii utrzymywanej przez osobę trzecią. Nie należy przedstawiać tego repozytorium jako oficjalnego repozytorium wydawniczego COI. Źródła: [repozytorium i README](https://github.com/fajfer/mObywatel), [REUSE.toml, wiersze 1–10](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/REUSE.toml#L1-L10).

Ministerstwo Cyfryzacji opublikowało komunikat o udostępnieniu kodu **29 grudnia 2025** i wskazało BIP jako miejsce informacji o dostępie. To źródło potwierdza publikację, lecz nie potwierdza zgodności każdego pliku w kopii na GitHubie z bieżącym upstreamem. [Komunikat Ministerstwa Cyfryzacji](https://www.gov.pl/web/cyfryzacja/ministerstwo-cyfryzacji-opublikowalo-kod-zrodlowy-mobywatela).

Podczas tego badania [rządowa przeglądarka kodu](https://www.mobywatel.gov.pl/kod-zrodlowy-mobywatel-mobilny) nie udostępniła narzędziu web czytelnej treści; odczyt [strony BIP](https://mc.bip.gov.pl/aplikacja-mobywatel/kod-zrodlowy-aplikacji-mobywatel.html) również się nie powiódł. Nie logowano się do portalu i **nie przeprowadzono porównania plik po pliku z upstreamem**. Nie ustalono numeru wersji produkcyjnej aplikacji odpowiadającej tym źródłom. Data commitu kopii nie stanowi dowodu aktualności wyglądu aplikacji z listopada 2026.

## Rzeczywista zawartość

Inwentarz obejmuje 1055 śledzonych plików, łącznie 3 447 217 bajtów. Liczby dotyczą plików, nie liczby samodzielnych komponentów; modele, dostawcy danych podglądu i testy są liczone oddzielnie. Pełne dane znajdują się w `dokumentacja/dowody/repo-fajfer-inwentarz.json`.

| Obszar | Zawartość w analizowanym commicie | Znaczenie dla researchu |
|---|---|---|
| `Android/` | 196 plików: 192 `.kt`, 2 `.xml`, 2 pliki o rozszerzeniu `.html` | Komponenty Compose, modele danych, preview providers; brak zasobów Android `res/` i plików budowania |
| `iOS/Sources/` | 801 plików, w tym 69 `.swift` i 355 `.svg` | Komponenty SwiftUI, helpery, tokeny i katalog ikon |
| `iOS/Tests/` | 42 pliki, w tym 30 `.swift`, 3 PNG, 1 JPG i 1 SVG | Przykładowe stany, testy snapshotowe oraz ich zasoby wejściowe |
| `iOS/App/` | 3 pliki Swift, w tym `Package.swift` | Pusty manifest pakietu i minimalny ekran demonstracyjny |
| katalog główny | README, licencje, skrypty pobierania/porządkowania, ilustracja | Warstwa repozytorium osoby trzeciej; nie należy mieszać jej z kodem COI |
| `.github/workflows/` | `reuse.yaml` | Sprawdzenie opisów licencyjnych; nie jest pipeline’em budowania aplikacji |

### Android

Kod używa pakietów `pl.gov.coi.common.ui.ds.*` i funkcji `@Composable`. Widać rodziny przycisków, pól tekstowych, checkboxów, radio, przełączników, kart, accordionów, alertów, bannerów, dialogów, bottom sheetów, pasków nawigacji, wyboru daty i pliku, wyszukiwania oraz czatu. Część katalogów zawiera modele `*Data.kt` i dostawców `*PreviewParameterProvider.kt`. Nie są to odrębne funkcje biznesowe aplikacji.

Są też ogólne szkielety większych widoków. `ServiceWelcomePage` składa nagłówek, alert, zawartość przekazaną do funkcji i dolny przycisk. `SupportPage` składa ikonę, tytuł, opis i zawartość. Oba mają adnotację deprecjacji wskazującą inny scaffold, którego repozytorium nie dostarcza. To wskazówka, że opublikowany zestaw jest fragmentem większego systemu. Źródła: [ServiceWelcomePage.kt, 26–35 oraz 76–99](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/servicewelcomepage/ServiceWelcomePage.kt#L26-L99), [SupportPage.kt, 25–35](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/supportpage/SupportPage.kt#L25-L35).

### iOS

W `Sources/Components/` są 23 katalogi rodzin komponentów, m.in. Buttons, DocumentCard, SingleCard, SmallCard, ShortcutCard, Inputs, InlineAlert, Snackbar, Timeline i Accordion. Implementacje używają SwiftUI oraz miejscami UIKit. Nie ma tu odpowiednika całej aplikacji Android ani gwarancji zgodności funkcja za funkcję między platformami. Przykładowo w tej kopii komponent czatu znajduje się w części Android; katalog komponentów iOS nie zawiera osobnej implementacji ChatBubble.

`DocumentCard` przyjmuje tytuł, obraz tła i dodatkowy widok, a następnie układa je w kartę o wysokości 226 punktów. Nie odczytuje dokumentu ani nie weryfikuje uprawnień. Test dostarcza przykładową legitymację i obraz z katalogu testowego. Źródła: [DocumentCard.swift, 3–46](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Components/DocumentCard/DocumentCard.swift#L3-L46), [DocumentCardSnapshotTests.swift, 16–31](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Tests/DocumentCardSnapshotTests.swift#L16-L31).

## Tokeny, komponenty i dostępność

| Materiał | Ustalenie z kodu | Przykład i wiersze |
|---|---|---|
| Odstępy iOS | Skala 2, 4, 8, 12, 16, 20, 24, 32, 40, 48 i 56 punktów, nazwy `spacing25`–`spacing700` | [Tokens/Spacings.swift:3–25](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Tokens/Spacings.swift#L3-L25) |
| Promienie iOS | 4, 12, 16, 24 i 40 punktów | [Tokens/Radiuses.swift:3–13](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Tokens/Radiuses.swift#L3-L13) |
| Kolory iOS | Nazwy semantyczne, m.in. `background`, `primary900`, `secondary900`, `neutral*`, kolory stanów i usług; wartości są wyszukiwane w zasobach, nie zapisane jako HEX w tych deklaracjach | [Tokens/Colors.swift:4–56](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Tokens/Colors.swift#L4-L56) |
| Motyw iOS | Motyw domyślny i wariant `wallet`; konfiguruje kolory, promienie, paski nawigacyjne | [Helpers/AppTheme.swift:3–57 i 83–94](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Helpers/AppTheme.swift#L3-L94) |
| Typografia i rozmiar przycisku iOS | Style systemowe SwiftUI; duży tekst `.callout` semibold i min. 48 pkt, mały `.footnote` semibold i min. 32 pkt | [Buttons/ButtonStyleConfiguration+Extensions.swift:3–37](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Components/Buttons/ButtonStyleConfiguration%2BExtensions.swift#L3-L37) |
| Stany przycisku iOS | Warianty duży/mały/ikona i destructive; osobne kolory dla disabled; promienie zależne od wariantu | [Buttons/PrimaryButtonStyle.swift:9–30 i 48–94](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Components/Buttons/PrimaryButtonStyle.swift#L9-L94) |
| Przyciski Android | Primary/Secondary/Tertiary; Enabled/Destructive/Disabled; duży/mały; tekst/ikona | [ButtonVariant.kt:3–9](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/button/common/ButtonVariant.kt#L3-L9), [ButtonState.kt:3–6](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/button/common/ButtonState.kt#L3-L6), [Button.kt:49–106](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/button/Button.kt#L49-L106) |
| Nawigacja Android | Pasek ma 80 dp, wybrany indeks pochodzi z danych wejściowych; komponent wywołuje callback kliknięcia | [BottomNavigation.kt:47–79](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/bottomnavigation/BottomNavigation.kt#L47-L79) |
| Ikony iOS | 355 SVG w 355 katalogach `.imageset`; grupy Outline, Filled, Brand, Components, Dedicated, EmptyState, Lift, Result, Support | [katalog Assets.xcassets/Icons](https://github.com/fajfer/mObywatel/tree/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Assets.xcassets/Icons), [Tokens/Icons.swift:4–60](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Tokens/Icons.swift#L4-L60) |
| Dostępność Android | Focus, role i grupowanie wyboru, content descriptions i tagi testowe są częścią komponentów | [Button.kt:24–28 i 64–69](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/button/Button.kt#L24-L69), [BottomNavigation.kt:61–64](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/bottomnavigation/BottomNavigation.kt#L61-L64) |
| Dostępność iOS | Pole tekstowe zmienia etykietowanie przy VoiceOver; helpery budują identyfikatory dostępności | [InputTextField.swift:1–45](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Components/Inputs/Text/InputTextField.swift#L1-L45), [AccessibilityIdentifier.swift:56–79](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Helpers/AccessibilityIdentifier.swift#L56-L79) |

**Ograniczenie palety:** w `iOS/Sources/Assets.xcassets` są ikony, ale jest **0 katalogów `.colorset`**. Nie można więc z tej kopii wiarygodnie wydobyć pełnych wartości kolorów zadeklarowanych w `Colors.swift`. Android odwołuje się do `AppTheme.colors`, `dimensions`, `typography`, `shapes` i `elevations`, ale implementacji tego motywu nie ma w części Android. Pojedyncze wartości wpisane bezpośrednio w komponenty — np. `#01498B` i `#333333` w `ChatBubble.kt:50–51` — nie tworzą kompletnej palety. [ChatBubble.kt:42–51](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/chatbubble/ChatBubble.kt#L42-L51).

Obecność kodu dostępności nie jest potwierdzeniem zgodności całej aplikacji z WCAG ani poprawnego działania czytnika ekranu. To materiał do utworzenia własnych kryteriów i scenariuszy weryfikacji.

## Co dokładnie daje komponent asystenta AI

Model `ChatBubbleData` rozróżnia wiadomość przychodzącą i wychodzącą, stan ładowania, treść, informacje dodatkowe, źródła, akcje oraz sugestie. Typy treści obejmują tekst, źródło i link. Stopka przewiduje udostępnianie oraz ocenę odpowiedzi jako pomocnej lub niepomocnej. Dane i callbacki są wprowadzane z zewnątrz. [ChatBubbleData.kt:14–85 i 101–145](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/chatbubble/ChatBubbleData.kt#L14-L145).

Dostawca podglądów pokazuje stany bota, użytkownika, ładowania i odpowiedzi ze źródłami; używa treści demonstracyjnych i pustych callbacków. W samym UI jest rozwijanie listy źródeł. To dowód istniejącej struktury prezentacji asystenta, **nie implementacja modelu AI, wyszukiwania źródeł ani wykonywania spraw urzędowych**. Źródła: [ChatBubblePreviewParameterProvider.kt:15–56 oraz 60–122](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/chatbubble/provider/ChatBubblePreviewParameterProvider.kt#L15-L122), [ChatBubble.kt:292–311](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/chatbubble/ChatBubble.kt#L292-L311).

Wniosek projektowy: przy redesignie warto uwzględnić źródła odpowiedzi, stan oczekiwania, sugestie, ocenę odpowiedzi i akcje kontekstowe jako już obecne wzorce. Nowość naszej koncepcji trzeba wykazać w sposobie prowadzenia użytkownika przez jego sprawę oraz domykania kolejnych kroków, a nie samym dodaniem dymków czatu. To nasza interpretacja kodu, wymagająca zestawienia z aktualnym działaniem oficjalnej aplikacji.

## Czy uruchomimy aplikację lub emulator

**W stanie pobranym — nie ma kompletnego projektu do zbudowania i zainstalowania.** Sam emulator nie uzupełni brakujących modułów. Nie zbudowano APK/IPA i nie uruchamiano tej kopii w emulatorze ani symulatorze.

| Platforma | Konkretne braki i dowody | Co byłoby potrzebne do demonstratora |
|---|---|---|
| Android | Brak `gradlew`, wrappera, `settings.gradle[.kts]`, `build.gradle[.kts]`, `AndroidManifest.xml`, aplikacyjnego Activity i `res/`. `Button.kt:39–44` importuje nieobecne `CustomText`, `AppTheme` i utilities. Inne pliki potrzebują `Label`, `R`, focus helpers i preview infrastructure. `idea/modules.xml:5` wskazuje `ds.iml`, lecz kopia ma `ds.iml.html` z treścią XML. | Nowy projekt Compose z jawnymi wersjami narzędzi i zależności, własna aplikacja hostująca oraz uzupełnienie brakujących typów i zasobów. To osobna implementacja, nie samo otwarcie katalogu w Android Studio. |
| iOS | Brak `.xcodeproj`/`project.pbxproj`, `.xcworkspace`, schematów i pełnego manifestu biblioteki DesignSystem. Jedyny `iOS/App/Package.swift` ma puste `products` i `targets`, nie ma nagłówka `swift-tools-version`. Źródła zakładają `Bundle.module`; brak konfiguracji zasobów. Są importy nieobecnego modułu `A11y`, a testy wymagają `SnapshotTesting` i `Testing`. Brak zasobów kolorów. | Poprawny pakiet/target DesignSystem z zasobami, ustalenie wspieranej wersji iOS/Swift, uzupełnienie zależności i osobna aplikacja z ekranami podglądu. |

Przykłady: [brakujące zależności Android — Button.kt:39–44](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/Android/button/Button.kt#L39-L44), [manifest iOS:1–8](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/App/Package.swift#L1-L8), [Bundle.swift:1–3](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Bundle.swift#L1-L3), [InputTextField.swift:1–9](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Sources/Components/Inputs/Text/InputTextField.swift#L1-L9), [test helper iOS:1–3 i 26–54](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Tests/Helpers.swift#L1-L54).

Minimalny `DesignSystemPreviewApp` otwiera `ContentView`, który wyświetla symbol globusa i tekst powitalny. Nie składa galerii komponentów ani ekranu mObywatela. [ContentView.swift:3–11](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/App/DesignSystemPreview/DesignSystemPreview/ContentView.swift#L3-L11).

Weryfikacja narzędziowa ograniczyła się do odczytu manifestu przez istniejący na komputerze Swift: `swift package ... dump-package`. Polecenie zakończyło się kodem 1: bez nagłówka manifest został potraktowany jako Swift tools 3.1.0, którego zainstalowane narzędzie już nie obsługuje. Nie instalowano Xcode, Android Studio, SDK ani nowych zależności i nie zmieniano źródeł, aby ten błąd obejść. Log: `dokumentacja/dowody/repo-fajfer-weryfikacja.txt`.

Wyszukanie w plikach Kotlin i Swift nie znalazło `URLSession`, `Retrofit`, `OkHttp`, `ViewModel`, `NavHost` ani klasy Android Activity; jedyny `@main` to wspomniany podgląd iOS. To dodatkowe potwierdzenie zakresu tej kopii, a nie pełny audyt bezpieczeństwa czy dowód braku określonych mechanizmów w produkcyjnym mObywatelu. Jedyny workflow repozytorium sprawdza zgodność REUSE. [reuse.yaml:5–20](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/.github/workflows/reuse.yaml#L5-L20).

## Licencje: kod COI a dodatki repozytorium

Poniższe rozróżnienie opisuje oznaczenia znajdujące się w analizowanej kopii. Nie przeprowadzono niezależnego porównania z warunkami prezentowanymi obecnie po zalogowaniu do upstreamu.

| Materiał | Oznaczenie w repozytorium | Praktyczna zasada dla naszego projektu |
|---|---|---|
| `Android/**`, `iOS/**` | `REUSE.toml:6–10`: copyright COI 2025, `LicenseRef-COI-MIT-PL`; tekst w `LICENSES/LicenseRef-COI-MIT-PL.txt` | Przy kopiowaniu kodu lub istotnych fragmentów zachować informację copyright COI i dołączyć tekst licencji. Repozytorium opisuje ten materiał jako MIT; identyfikator jest lokalnym LicenseRef dla polskiego tekstu. |
| README i skrypty Damiana Fajfera | Nagłówki SPDX: `EUPL-1.2`; główny `LICENSE` również zawiera EUPL 1.2 | Nie przypisywać EUPL automatycznie całemu kodowi COI. Jeśli przenosimy dodatki autora repozytorium, zachować ich odrębne warunki i oznaczenia. |
| `rmackiewicz-mit.jpg` | `REUSE.toml:12–16`: `CC-BY-SA-4.0`, Damian Fajfer | Nie jest assetem aplikacji potrzebnym w redesignie; pozostaje wyłącznie elementem kopii źródłowej. |
| `.github/workflows/reuse.yaml` | `CC0-1.0`, FSFE | Narzędzie kontroli licencji, nie część produktu. |

Źródła: [REUSE.toml](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/REUSE.toml#L6-L16), [polski tekst licencji COI, wiersze 1–8](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/LICENSES/LicenseRef-COI-MIT-PL.txt#L1-L8), [README, nagłówek SPDX](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/README.md#L1-L4), [organize_files.py, nagłówek SPDX](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/organize_files.py#L1-L3), [główny LICENSE](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/LICENSE), [workflow, nagłówek SPDX](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/.github/workflows/reuse.yaml#L1-L3).

Kopia źródeł została zachowana razem z `LICENSE`, `LICENSES`, `REUSE.toml` i istniejącymi nagłówkami. Nie traktujemy etykiety EUPL widocznej w interfejsie GitHuba jako wystarczającej informacji o każdym pliku. Oznaczenie licencji kodu nie jest również potwierdzeniem, że nasz demonstrator stanowi oficjalną aplikację lub jest zatwierdzony przez COI.

## Co wykorzystujemy, co wymaga własnego opracowania

1. **Do researchu i spójności wizualnej:** katalog ikon SVG, nazwy tokenów, skalę odstępów i promieni iOS, anatomie kart, pól, przycisków, komunikatów i nawigacji. Przy transferze do webu jednostki i style platformowe trzeba świadomie przeliczyć i zweryfikować.
2. **Do specyfikacji stanów:** loading, disabled, destructive, focus, validation, empty state, snackbar, warianty rozmiaru i ikon. Preview providers i testy dają konkretne przykłady danych; helper snapshotów przewiduje mały i duży ekran iPhone’a. [Helpers.swift:12–13 i 26–46](https://github.com/fajfer/mObywatel/blob/d39d2f947b1078332d758de086cb3cb7dd163940/iOS/Tests/Helpers.swift#L12-L46).
3. **Do koncepcji AI:** źródła odpowiedzi, sugestie, akcje, oceny i stan oczekiwania z Android ChatBubble. Uzasadnienie nowych przepływów, teksty, reguły decyzji i domknięcie sprawy opracowujemy samodzielnie.
4. **Do uzupełnienia z innych dowodów:** aktualne wartości palety, obecny wygląd pełnych ekranów, rzeczywista nawigacja i zachowanie produkcyjnej aplikacji. Ta kopia ich nie potwierdza.
5. **Do własnej implementacji demonstracyjnej:** host aplikacji, trasy, zapis stanu, fikcyjne dane, walidacja scenariusza i obsługa asystenta. Repozytorium nie dostarcza działającego backendu, API ani modułu tożsamości.

Nie modyfikowano istniejącego prototypu ani `nasz_redesign`. Audyt nie obejmuje dekompilacji aplikacji, instalacji środowisk mobilnych, wydobywania kluczy, sprawdzania systemów państwowych ani oceny bezpieczeństwa produkcji.

## Lokalny zestaw dowodowy

- `dokumentacja/dowody/repo-fajfer-metadata.json` — źródło, metoda pobrania, SHA, daty, zakres i ograniczenie porównania z upstreamem.
- `dokumentacja/dowody/repo-fajfer-inwentarz.json` — liczby plików i rozszerzeń, rodziny katalogów, wskaźniki braków konfiguracji.
- `dokumentacja/dowody/repo-fajfer-sha256.tsv` — ścieżka, rozmiar i SHA-256 każdego z 1055 plików kopii; pozwala sprawdzić integralność lokalnego materiału.
- `dokumentacja/dowody/repo-fajfer-weryfikacja.txt` — sposób liczenia, wyszukania oraz wynik odczytu manifestu Swift.
- `materialy_zrodlowe/fajfer-mObywatel/` — niezmienione śledzone pliki repozytorium z analizowanego commitu, bez metadanych `.git`.
