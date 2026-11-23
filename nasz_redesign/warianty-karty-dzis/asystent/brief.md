# Ocena: ekran asystenta AI w mObywatelu

Pracujemy nad prototypem redesignu mObywatela, państwowej aplikacji z dokumentami (mDowód, prawo jazdy), sprawami urzędowymi, mandatami i podatkami. To praca konkursowa. Asystent AI w prototypie załatwia sprawy w rozmowie: pyta o brakujące dane, pokazuje kartę zgody i dopiero po zgodzie człowieka np. płaci mandat albo wysyła odpowiedź do urzędu.

Asystent otwiera się z okrągłego przycisku obok paska zakładek (kula w gradiencie niebiesko-fioletowo-różowym ze spokojną białą buźką) albo z przycisku „Załatw z asystentem” na karcie sprawy. Wysuwa się jako pełny arkusz od dołu.

## Co jest teraz na ekranie

- Pasek: zamknij (×), tytuł „Asystent AI”, po prawej „Nowa” (nowa rozmowa; szara, gdy rozmowa pusta).
- Pod paskiem drobny napis „Odpowiedzi sztucznej inteligencji mogą zawierać błędy.”
- Pusty stan: dymek „Jestem asystentem opartym na sztucznej inteligencji, nie człowiekiem. Pomagam znaleźć i zrozumieć Twoje sprawy. Niczego nie wysyłam bez Ciebie.”, pod nim 5 podpowiedzi jako pigułki jedna pod drugą. Podpowiedzi są pod osobę z pokazu, np. dla Kacpra (student, ma mandat 200 zł do zapłaty za 5 dni, 3 punkty karne): „Zapłać mandat za mnie”, „Ile mam punktów karnych?”, „Jak zapłacić mandat?”, „Do kiedy ważna jest legitymacja?”, „Zgubiłem portfel”.
- Na dole pole „Napisz pytanie” z przyciskiem wyślij.
- W rozmowie: dymek człowieka po prawej (niebieski), odpowiedź po lewej (biała), pod odpowiedzią „Na podstawie” ze źródłem (np. mPrawo jazdy) i przyciskiem akcji („Pokaż dokument”), pod spodem 2 kolejne podpowiedzi.
- Przy „Załatw z asystentem” asystent zaczyna sam: lista „Mam już: ✓ Kto płaci… ✓ Komu… ✓ Kwota… Zapytam Cię jeszcze o: ○ Czy to Twój mandat? ○ Jak chcesz zapłacić?”, potem karta kroku z danymi mandatu i przyciskami „Tak, mój” / „Nie zgadzam się”, na końcu karta zgody z kwotą i przytrzymaniem „Zapłać 200,00 zł”.

## Materiały

- `ref/1-start-jasny.png`, `ref/2-start-ciemny.png`: pusty stan (jasny, ciemny).
- `ref/3-pytanie.jpg`: po pytaniu „Ile mam punktów karnych?”.
- `ref/4-zalatw-poczatek.jpg`, `ref/5-zalatw-krok.jpg`: start „Załatw z asystentem” przy mandacie.
- Kod: `../../prototyp/src/screens/AssistantScreen.tsx`, `../../prototyp/src/screens/chat/GuideMessage.tsx`, reguły `.chat-*` i `.assistant*` w `../../prototyp/src/styles/screens.css`.

## Pytanie

Jak poprawić ten ekran? Oceń samodzielnie i szczerze, z perspektywy typowego użytkownika w Polsce (różny wiek, różne obycie z technologią) i instytucji, która wydaje aplikację. Weź pod uwagę zaufanie do państwa, przejrzystość AI (AI Act art. 50), dostępność (WCAG 2.2), ergonomię jednej ręki i to, że asystent ma być agentem, który załatwia sprawy, a nie tylko odpowiada.

Odpowiedz po polsku, zwięźle (do około 500 słów):

1. Co działa, a co nie (najważniejsze problemy, od największego).
2. 5–6 różnych kierunków na nowy wygląd ekranu, każdy w 2–3 zdaniach: co widać na starcie, jak wyglądają podpowiedzi i odpowiedzi, co zyskuje użytkownik. Kierunki mają się od siebie wyraźnie różnić.
3. Który kierunek wybrałabyś i dlaczego.

Nie zmieniaj żadnych plików.
