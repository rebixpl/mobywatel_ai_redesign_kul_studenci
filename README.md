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

Aplikacja sama pobiera dane z rejestrów i pokazuje ich źródło. Przed wysłaniem zawsze jest ekran sprawdzenia, a podpis i płatność wymagają przytrzymania przycisku, więc asystent niczego nie wyśle bez zgody.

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

Publiczny link działa bez modelu językowego: asystent odpowiada z przygotowanych scenariuszy, a wszystkie sześć spraw da się przejść do końca.

W panelu demonstracji, w sekcji „Połączenia AI”, można podłączyć:

- **model językowy** przez API zgodne z OpenAI – testowaliśmy z polskim modelem Bielik,
- **głos ElevenLabs** – rozpoznawanie mowy i głos asystenta.

Klucze wpisuje osoba prowadząca pokaz. Zostają tylko w jej karcie przeglądarki i nie trafiają do repozytorium ani do zbudowanej strony. Szczegóły: [nasz_redesign/prototyp/README.md](nasz_redesign/prototyp/README.md).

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
