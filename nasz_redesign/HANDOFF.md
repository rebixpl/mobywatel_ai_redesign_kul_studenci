# Przekazanie: budowa prototypu „Sprawy na dziś"

Poniższy tekst wklej jako pierwszą wiadomość w nowej sesji.

---

Budujesz klikalny prototyp przeprojektowanej aplikacji mObywatel z asystentem AI. To zgłoszenie zespołu studentów KUL do konkursu mObywatel Challenge (mobywatel.ai). Termin zgłoszenia to 30.11.2026, wymagany jest link działający bez logowania. Punktem odniesienia jury jest prototyp Janusza Cieszyńskiego: portfel dokumentów plus czat. Nasz pokazuje inną tezę: aplikacja sama mówi, co wymaga decyzji, prowadzi sprawę do końca po jednym pytaniu naraz i przez cały czas pokazuje, czyja to sprawa, skąd są dane i jaki jest prawdziwy stan.

Research, kierunek i wygląd są już ustalone i zaakceptowane. Twoim zadaniem jest implementacja według gotowego planu.

## Przeczytaj najpierw, w tej kolejności

1. `nasz_redesign/projekt-prototypu.md` – co budujemy i jak ma się zachowywać.
2. `nasz_redesign/tresci-person.md` – wszystkie dane i teksty: cztery osoby, cztery sprawy, pisma, usługi, odpowiedzi asystenta.
3. `nasz_redesign/plan-implementacji.md` – 19 zadań z plikami, interfejsami i testami.
4. `nasz_redesign/koncepcje/sprawy-na-dzis.html` – zaakceptowany wygląd (ton „z kolorem"). Stąd przenosisz CSS. Układ ekranów w tym pliku jest szkicem; wiążące jest zachowanie opisane w projekcie.

Dla kontekstu, bez obowiązku czytania w całości: `dokumentacja/04-ocena-ux.md` (błędy prototypu odniesienia, których nie wolno powtórzyć) i `dokumentacja/09-weryfikacja-tresci-uslug.md`.

## Co zrobić

Zrealizuj zadania 1–18 z planu, po kolei, używając umiejętności `superpowers:executing-plans`. Zadania 19 (model na żywo) nie zaczynaj bez mojej wyraźnej zgody.

## Zasady pracy

- Pracuj na gałęzi `prototyp`. Rób commit po każdym zadaniu. Nie wypychaj niczego (`git push`) bez pytania.
- Na początku w repozytorium są niezacommitowane pliki. Pierwszym commitem zapisz `nasz_redesign/` (projekt, treści, plan, koncepcje). O katalogi `dokumentacja/` i `materialy_zrodlowe/` zapytaj mnie, zanim je dodasz.
- Nie zmieniaj niczego w `dokumentacja/`, `koncepcja_ze_strony_konkursu/` ani `materialy_zrodlowe/`. Nie kopiuj stamtąd zdjęć, grafik ani godła.
- Trzymaj się „Global Constraints" z planu. Najważniejsze: żadnych dat bezwzględnych dla terminów, żadnych prawdziwych danych, każda symulowana czynność oznaczona słowem „Symulacja", teksty dosłownie z `tresci-person.md`.
- Najpierw test, potem kod, tak jak w krokach planu. Jeśli test z planu okaże się błędny albo sprzeczny z innym miejscem planu, popraw najmniejszą możliwą rzecz i dopisz to na końcu planu w sekcji „Odstępstwa od planu" (co, dlaczego).
- Po każdym zadaniu z interfejsem uruchom aplikację i obejrzyj ją w przeglądarce w szerokości 390 px i 320 px. Porównaj z makietą. Same przechodzące testy nie oznaczają, że ekran wygląda dobrze.
- Jeśli coś w projekcie wydaje Ci się złym pomysłem z punktu widzenia użytkownika aplikacji, powiedz to i zaproponuj lepsze rozwiązanie, zanim to zbudujesz. Układ ekranów jest do dopracowania, styl jest zaakceptowany.
- Gdy zabraknie czasu, tnij w kolejności podanej na końcu planu.

## Raport na koniec

Napisz krótko: które zadania są zrobione, wynik `npm run test -- --run` i `npm run build`, co obejrzałeś w przeglądarce, czego nie udało się sprawdzić, jakie odstępstwa od planu wprowadziłeś.

## Co zostaje po mojej stronie

- Decyzja, czy repozytorium będzie publiczne (warunek darmowego GitHub Pages), i włączenie Pages.
- Weryfikacja zdań oznaczonych `[W]` w `tresci-person.md` w źródłach urzędowych.
- Wybór dostawcy PLLuM przez API zgodne z OpenAI (potrzebne dopiero do zadania 19).
