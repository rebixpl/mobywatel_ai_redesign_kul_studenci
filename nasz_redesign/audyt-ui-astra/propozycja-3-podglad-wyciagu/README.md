# Wyciąg do obejrzenia w aplikacji

Jan wybierał „Pobierz PDF”. Prototyp wystawiał wyciąg, aktualizował go na liście i otwierał stronę HTML. Chromium zgłosił 0 pobrań. Nad stroną widniała deklaracja podpisu elektronicznego, a informację „Wzór w prototypie” wydrukowano w stopce krojem 9 px o kontraście 3,23:1. Tekst strony miał 11 px również po włączeniu większego tekstu.

| Wariant | Zamówienie i wynik |
|---|---|
| A · Teraz | „Pobierz PDF”, tekst dokumentu 11 px, stopka 9 px. |
| B · Quiet Tool | „Zamów wyciąg” lub „Zapłać {kwota} i zamów”. Nad stroną „Wzór dokumentu · 1 strona”. Treść 15 px, stopka 12 px. |
| C · Ledger | „Zamów i pokaż wzór”, treść 16,5 px, stopka 13,5 px. |

**Wybrałam B.** Czasownik odpowiada zmianie na liście „Gotowe”. Kwota zostaje na przycisku płatnego wyciągu. Osoba otwierająca wcześniej wydany dokument od razu widzi, że ogląda wzór. Reguły 9, 104 i 206. Etykiety są również w angielskiej i ukraińskiej wersji interfejsu.

**Pomiar.** Przy większym tekście treść ma 18,75 px, a stopka 15 px. Projekt zachowuje białą stronę wzoru w obu motywach. Kolor stopki i opisów pól na papierze daje 8,16:1. Warianty pokazują wycinek zamówienia i podglądu. Zrzuty pochodzą z pełnej aplikacji.

**Ryzyko.** Większy dokument wymaga dłuższego przewijania. Na ciemnym ekranie z większym tekstem stopka zaczyna się na wysokości 846 px, dlatego oznaczenie wzoru jest także nad stroną. Wprowadzenie rzeczywistego eksportu pliku wymaga osobnej decyzji zespołu.

[Interaktywny podgląd wariantów](podglad.html) · [Specyfikacja podglądu](SPEC.json)

| Warunki | Przed | Po |
|---|---|---|
| 375 × 812 px, motyw jasny | ![Przed, 375 × 812 px, motyw jasny](przed-jasny.png) | ![Po, 375 × 812 px, motyw jasny](po-jasny.png) |
| 375 × 812 px, motyw ciemny, tekst 125% | ![Przed, 375 × 812 px, motyw ciemny, tekst 125%](przed-ciemny-duzy.png) | ![Po, 375 × 812 px, motyw ciemny, tekst 125%](po-ciemny-duzy.png) |
| Podgląd, motyw jasny | ![Przed, podgląd, motyw jasny](przed-dokument-jasny.png) | ![Po, podgląd, motyw jasny](po-dokument-jasny.png) |
| Podgląd, motyw ciemny, tekst 125% | ![Przed, podgląd, motyw ciemny, tekst 125%](przed-dokument-ciemny-duzy.png) | ![Po, podgląd, motyw ciemny, tekst 125%](po-dokument-ciemny-duzy.png) |
