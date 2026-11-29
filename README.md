# Nowy mObywatel z asystentem AI

Klikalny prototyp przeprojektowanej aplikacji mObywatel, zgłoszenie zespołu studentów KUL do konkursu [mObywatel Challenge](https://mobywatel.ai).

**[Otwórz prototyp](https://rebixpl.github.io/mobywatel_ai_redesign_kul_studenci/)** – działa w przeglądarce, bez logowania i bez instalacji.

> To niezależna koncepcja studencka. Nie jest to aplikacja mObywatel ani usługa administracji publicznej. Osoby, pisma i numery są fikcyjne, a do urzędów nic nie jest wysyłane.

## Zrzuty ekranu

<table>
  <tr>
    <th width="25%">Dziś</th>
    <th width="25%">Sprawa krok po kroku</th>
    <th width="25%">Asystent AI</th>
    <th width="25%">Dokumenty</th>
  </tr>
  <tr>
    <td width="25%"><img src="nasz_redesign/zrzuty/dzis.jpg" width="100%" alt="Ekran Dziś ze sprawą i terminami"></td>
    <td width="25%"><img src="nasz_redesign/zrzuty/sprawa.jpg" width="100%" alt="Sprawdzenie danych przed zapłatą mandatu"></td>
    <td width="25%"><img src="nasz_redesign/zrzuty/asystent.jpg" width="100%" alt="Rozmowa z asystentem o nowym dowodzie"></td>
    <td width="25%"><img src="nasz_redesign/zrzuty/dokumenty.jpg" width="100%" alt="Karta mDowodu w Dokumentach"></td>
  </tr>
  <tr>
    <th width="25%">Kod QR</th>
    <th width="25%">Usługi</th>
    <th width="25%">Ciemny motyw</th>
    <th width="25%">Większy tekst</th>
  </tr>
  <tr>
    <td width="25%"><img src="nasz_redesign/zrzuty/kod-qr.jpg" width="100%" alt="Kod QR do okazania"></td>
    <td width="25%"><img src="nasz_redesign/zrzuty/uslugi.jpg" width="100%" alt="Usługi z kartą dla danej osoby"></td>
    <td width="25%"><img src="nasz_redesign/zrzuty/ciemny-motyw.jpg" width="100%" alt="Ekran Dziś w ciemnym motywie"></td>
    <td width="25%"><img src="nasz_redesign/zrzuty/wiekszy-tekst.jpg" width="100%" alt="Ekran Dziś z większym tekstem"></td>
  </tr>
</table>

## Pomysł

Aplikacja odzywa się pierwsza. Na ekranie „Dziś” widać jedną sprawę: co przyszło i od kogo, ile zostało dni i co zrobić dalej. Każdą sprawę można załatwić na trzy sposoby, zawsze z tym samym wynikiem:

- **samodzielnie** – jedno proste pytanie na ekran,
- **w rozmowie z asystentem** – asystent pyta, podpowiada i przygotowuje pismo,
- **głosem** – wystarczy powiedzieć, co chcesz załatwić.

Prototyp uzupełnia formularze fikcyjnymi danymi i pokazuje przy nich źródło, np. mDowód lub pismo z urzędu. Przed wysłaniem zawsze jest ekran sprawdzenia, a podpis i płatność wymagają przytrzymania przycisku, więc asystent niczego nie wyśle bez zgody.

## Co jest w prototypie

| Obszar | Co można zrobić |
|---|---|
| Dziś | sprawa na dziś, najbliższe terminy (OC, badanie techniczne, podatki), sprawy w toku |
| Sprawy | przejście od pierwszego pytania do wysłania, etapy sprawy po wysłaniu |
| Asystent AI | czat i rozmowa głosowa; polski, ukraiński i angielski |
| Dokumenty | mDowód, mPrawo jazdy, pojazdy, Karta Dużej Rodziny, legitymacja; kod QR na odwrocie karty; własna kolejność kart |
| Usługi | na górze usługa, która dotyczy danej osoby, niżej katalog z wyszukiwarką |
| Skrzynka | pisma do odpowiedzi na górze z terminem, archiwizacja gestem |
| Dostępność | ciemny motyw, większy tekst, wysoki kontrast, czytanie pytań na głos |

## Osoby w pokazie

Każda osoba ma własną sprawę. Scenariusz otwiera parametr dopisany do adresu prototypu.

| Osoba | Sprawa | Parametr |
|---|---|---|
| Marta, Warszawa | odpowiedź na wezwanie urzędu skarbowego | `?osoba=marta` |
| Jan, Kraków | wyjaśnienia w sprawie VAT | `?osoba=jan` |
| Ewa, Lublin | wniosek o nowy dowód osobisty | `?osoba=ewa` |
| Kacper, Gdańsk | zapłata mandatu | `?osoba=kacper` |
| Zuzanna, Poznań | zaświadczenie o niekaralności | `?osoba=zuzanna` |
| Bartosz, Wrocław | profil kandydata na kierowcę | `?osoba=bartek` |

Osobę można też zmienić w panelu demonstracji: na komputerze stoi obok telefonu, na telefonie otwiera się z profilu.

## Asystent i polskie technologie

Wszystkie sześć spraw można przejść bez kluczy. Model rozmowy i głos ElevenLabs włącza się osobno. Możesz więc wypróbować głos także z przygotowanymi odpowiedziami.

**Gdzie są ustawienia?** Na komputerze przewiń panel demonstracji obok telefonu i rozwiń **Połączenia AI**. Na telefonie lub w mobilnym WebView otwórz **Dziś → zdjęcie profilowe → Panel demonstracji → Połączenia AI**.

### Jak podłączyć Bielika lub inny model

1. Uruchom serwer modelu lub weź od dostawcy bazowy adres API zgodnego z OpenAI Chat Completions. Prototyp testowaliśmy z Bielikiem. W sekcji **Model rozmowy** wklej bazę do pola **Adres API**, np. `https://twoj-serwer.example/v1`. Aplikacja sama dopisuje ścieżki `/models` i `/chat/completions`.
2. W polu **Klucz API modelu** wpisz klucz tego serwera. Pole może zostać puste, jeśli serwer dopuszcza połączenia bez klucza.
3. Wybierz **Połącz model**. Po udanym połączeniu zobaczysz nazwę pierwszego modelu z identyfikatorem zwróconym przez `GET /models`. Otwórz czat i zadaj pytanie. Serwer otrzyma treść pytania, historię rozmowy i dane bieżącego scenariusza.

**Gdy komputer działa, a telefon nie może się połączyć:** `localhost` na telefonie oznacza sam telefon. Podaj dostępny z niego adres HTTPS serwera. HTTP działa tylko dla adresów pętli zwrotnej. Jeśli serwer jest w innej domenie, włącz CORS dla adresu strony (dla publicznego pokazu `https://rebixpl.github.io`), metod `GET` i `POST` oraz nagłówków `Authorization` i `Content-Type`. Serwer musi też odpowiadać na zapytania wstępne `OPTIONS`.

### Jak włączyć rozmowę głosową ElevenLabs

1. W [panelu kluczy API ElevenLabs](https://elevenlabs.io/app/api/api-keys) utwórz klucz z dostępem do **Speech to Text** i **Text to Speech**.
2. W sekcji **Rozmowa głosowa · ElevenLabs** wklej go w pole **Klucz API ElevenLabs** i wybierz **Włącz ElevenLabs**.
3. Otwórz asystenta. Przy pustym polu wiadomości dotknij **ikony fali dźwiękowej**, zezwól na mikrofon i zadaj pytanie. Możesz zakończyć wypowiedź przyciskiem **Wyślij nagranie**. ElevenLabs otrzyma nagranie do transkrypcji i tekst odpowiedzi do odczytania. Pierwsza rozmowa sprawdza działanie klucza i wykorzystuje limit konta.

Jeśli WebView nie udostępnia mikrofonu, otwórz prototyp w Safari lub Chrome i wpisz tam klucz. Ikona mikrofonu w polu czatu służy do dyktowania wiadomości.

Oba połączenia wracają po odświeżeniu tej samej karty. Klucze są zapisywane w jej `sessionStorage`. Po pokazie możesz je usunąć przyciskami **Rozłącz model** i **Odłącz ElevenLabs**.

## Uruchomienie lokalne

Potrzebny jest Node.js 22 lub nowszy.

```bash
cd nasz_redesign/prototyp
npm ci
npm run dev
```

Testy: `npm run test -- --run`. Wersja produkcyjna: `npm run build`.

Po scaleniu zmian do gałęzi `main` strona na GitHub Pages aktualizuje się sama.

## Struktura repozytorium

| Ścieżka | Zawartość |
|---|---|
| `nasz_redesign/prototyp/` | kod prototypu: Vite, React, TypeScript, Vitest |
| `nasz_redesign/projekt-prototypu.md` | opis koncepcji i zachowania aplikacji |
| `nasz_redesign/projekt-agenta-ai.md` | projekt asystenta AI |
| `nasz_redesign/tresci-person.md` | dane i teksty sześciu osób |
| `nasz_redesign/zgloszenie-formularz.md` | odpowiedzi do formularza konkursu |
| `nasz_redesign/koncepcje/` | wczesne makiety wyglądu |
| `film/` | kod filmu prezentującego prototyp |

## Zespół

Studenci Katolickiego Uniwersytetu Lubelskiego Jana Pawła II.
Kierunek Sztuczna Inteligencja III rok.
- Krystian Gułaś: https://github.com/rebixpl
- Jerzy Czernych: https://github.com/Snolfed

