# Co urząd już potwierdził

Po potwierdzeniu odbioru Marta widziała 5 z 5 odhaczonych etapów, łącznie z decyzją urzędu. Przy doręczeniu nadal widniało „czekamy, zwykle do 2 dni”. Jan widział tę samą sprzeczność. U Ewy tytuł mówił „Dowód gotowy do odbioru”, oś pokazywała „Dowód w przygotowaniu”, a na „Dziś” sprawa lądowała w grupie „Nie musisz nic robić”.

| Wariant | Co widać u Marty po odbiorze |
|---|---|
| A · Teraz | 5 znaczników zakończenia, 0 bieżących etapów, 1 nieaktualny czas oczekiwania. |
| B · Quiet Tool | 4 znaczniki zakończenia, 1 bieżący etap „Decyzja urzędu”. Obok nagłówka zdanie o oczekiwaniu na decyzję. |
| C · Ledger | Jak w B, z dodatkowym widocznym wierszem „W toku” pod nazwą bieżącego etapu. |

**Wybrałam B.** Czytelnik może rozpoznać etap po kształcie znacznika, a osoba używająca czytnika ma opis stanu i atrybut `aria-current="step"`. Ewa dostaje na „Dziś” kartę ze statusem „Dowód gotowy do odbioru” i krokiem „Odbiór”. Reguły 41, 100, 101 i 206.

**Ryzyko.** Kolejna sprawa musi określić, który etap pozostaje po zdarzeniu w panelu. Indeks równy liczbie etapów oznacza koniec sprawy. Otworzyłam zapis sprzed poprawki u Marty, Jana i Ewy. Po wydaniu zaświadczenia, nadaniu PKK i zaksięgowaniu mandatu oś nadal może zakończyć się w całości.

**Pomiar.** Cztery kombinacje jasnego i ciemnego motywu z tekstem 100% i 125% przy 375 px dały u Marty ten sam wynik, 4 zakończone i 1 w toku. W podglądzie wariantów pokazany jest fragment ekranu sprawy.

[Interaktywny podgląd wariantów](podglad.html) · [Specyfikacja podglądu](SPEC.json)

| Warunki | Przed | Po |
|---|---|---|
| 375 × 812 px, motyw jasny | ![Przed, 375 × 812 px, motyw jasny](przed-jasny.png) | ![Po, 375 × 812 px, motyw jasny](po-jasny.png) |
| 375 × 812 px, motyw ciemny, tekst 125% | ![Przed, 375 × 812 px, motyw ciemny, tekst 125%](przed-ciemny-duzy.png) | ![Po, 375 × 812 px, motyw ciemny, tekst 125%](po-ciemny-duzy.png) |
