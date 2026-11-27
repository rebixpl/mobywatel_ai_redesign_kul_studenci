# Ostatni przycisk w arkuszu

Otwórz profil Enterem i naciśnij Shift+Tab. Przed zmianą fokus pozostawał na tytule „Twój profil”, a lista przewijała się o 0 px. Selektor `[href]` traktował odsyłacz grafiki SVG wewnątrz ostatniego przycisku jak cel klawiatury. To samo działo się przy próbie cofnięcia z przycisku zamknięcia.

| Wariant | Wynik jednego Shift+Tab z tytułu |
|---|---|
| A · Teraz | 0 przejść do akcji. Początek listy pozostaje na ekranie. |
| B · Quiet Tool | Fokus na „Wyloguj się”, widoczny obrys 3 px. Lista przewija się o 699 px przy zwykłym tekście i 918 px przy większym. |

**Wybrałam B.** Na 375 × 812 px przycisk zajmuje pionowo od 732 do 788 px, także przy większym tekście. Tab wraca na „Zamknij”. Escape zamyka profil i oddaje fokus przyciskowi z imieniem osoby. Reguła 229 i punkt 16 checklisty skilla, WCAG 2.1, kryteria 2.4.3 i 2.4.7.

**Ryzyko.** Arkusze mają też ukryte, nieaktywne i zależne od szerokości kontrolki. Test regresji obejmuje ikonę w ostatniej akcji i ukrytą akcję następującą po niej. W przeglądarce sprawdziłam kolejność i obrys w obu motywach, przy obu rozmiarach tekstu i przy powiększeniu strony 200%.

W podglądzie otwórz profil i użyj klawiatury wewnątrz wybranej ramki. Zrzuty poniżej pokazują dokładnie ten sam moment, po jednym Shift+Tab.

[Interaktywny podgląd wariantów](podglad.html) · [Specyfikacja podglądu](SPEC.json)

| Warunki | Przed | Po |
|---|---|---|
| 375 × 812 px, motyw jasny | ![Przed, 375 × 812 px, motyw jasny](przed-jasny.png) | ![Po, 375 × 812 px, motyw jasny](po-jasny.png) |
| 375 × 812 px, motyw ciemny, tekst 125% | ![Przed, 375 × 812 px, motyw ciemny, tekst 125%](przed-ciemny-duzy.png) | ![Po, 375 × 812 px, motyw ciemny, tekst 125%](po-ciemny-duzy.png) |
