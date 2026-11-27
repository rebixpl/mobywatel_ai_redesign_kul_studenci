# Kontrast potwierdzenia

Na ekranie sprawdzenia wieku zdanie „Kasa dostała odpowiedź: pełnoletnia” miało 17,5 px i kontrast 3,95:1 w jasnym motywie. W ciemnym motywie biały znak na jasnozielonym kole miał 2,05:1. Ten sam obraz występował na osi zakończonych etapów. Znak przy wyniku wieku ma 22 px, a na osi 13 px.

| Wariant | Tekst wyniku w jasnym motywie | Znak w ciemnym motywie |
|---|---|---|
| A · Teraz | `#1F8A4C` na `#F1F3FA`, 3,95:1 | `#FFFFFF` na `#4FCB86`, 2,05:1 |
| B · Quiet Tool | `#1F7A45` na `#F1F3FA`, 4,82:1 | `#0F1020` na `#4FCB86`, 9,16:1 |
| C · Ledger | Jak w B, 4,82:1 | Stała ciemna plakietka `#136B3C` i biały znak, 6,57:1 |

**Wybrałam B.** Pozostaje zielone koło oznaczające zakończenie. Dwie wspólne zmienne określają kolor znaku na tym kole i kolor pozytywnego komunikatu na tle ekranu. Wysoki kontrast w jasnej palecie daje 8,41:1. Reguły 14, 101, 184 i 206. Dla zwykłego tekstu przyjęłam próg 4,5:1, dla znaku 3:1.

**Ryzyko.** Wartości zależą od pary kolorów i powierzchni pod tekstem. Przełączając motyw w panelu, zmierzyłam końcowe kolory na obu ekranach przy 375 px i tekstach 100% oraz 125%. W podglądzie zestawiono fragmenty obu ekranów. Zrzuty pokazują każdy z nich w swoim kontekście.

[Interaktywny podgląd wariantów](podglad.html) · [Specyfikacja podglądu](SPEC.json)

| Warunki | Przed | Po |
|---|---|---|
| 375 × 812 px, motyw jasny | ![Przed, 375 × 812 px, motyw jasny](przed-jasny.png) | ![Po, 375 × 812 px, motyw jasny](po-jasny.png) |
| 375 × 812 px, motyw ciemny, tekst 125% | ![Przed, 375 × 812 px, motyw ciemny, tekst 125%](przed-ciemny-duzy.png) | ![Po, 375 × 812 px, motyw ciemny, tekst 125%](po-ciemny-duzy.png) |
| Oś etapów, motyw ciemny, tekst 125% | ![Przed, oś etapów, motyw ciemny, tekst 125%](przed-os-ciemny-duzy.png) | ![Po, oś etapów, motyw ciemny, tekst 125%](po-os-ciemny-duzy.png) |
