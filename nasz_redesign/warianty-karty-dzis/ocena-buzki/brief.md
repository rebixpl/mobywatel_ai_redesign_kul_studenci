# Ocena: buźka asystenta w aplikacji mObywatel

Pracujemy nad prototypem redesignu mObywatela, państwowej aplikacji z dokumentami (mDowód, prawo jazdy), sprawami urzędowymi, mandatami i podatkami. To praca konkursowa. Asystent AI w prototypie załatwia sprawy w rozmowie (odpowiada urzędowi, płaci mandat po zgodzie człowieka itd.).

Na dole ekranu, obok paska zakładek, jest okrągły przycisk otwierający asystenta. Wcześniej miał ikonę iskry (✦). Teraz ma animowaną buźkę.

## Jak działa buźka

- Biała buźka (dwoje owalnych oczu, uśmiech) na kuli w gradiencie niebiesko-fioletowo-różowym, 60 px.
- Oczy idą za palcem albo kursorem w dowolnym miejscu ekranu. 1,8 s po ostatnim ruchu wracają na środek.
- Bez ruchu użytkownika gra w pętli 16-sekundową scenkę: rozgląda się na boki, mruga, cieszy się (oczy „^ ^”, szeroki uśmiech, lekki podskok), puszcza oko, myśli (patrzy w górę, prosta kreska ust), dziwi się (większe oczy, usta „o”), mruga dwa razy.
- Przy naciśnięciu robi minę „cieszy się”.
- Przy ustawieniu systemowym „ogranicz ruch” stoi i nie śledzi palca.

## Materiały

- `dzis-jasny.jpg`, `dzis-ciemny.jpg`: ekran Dziś (mandat 200 zł do zapłaty, punkty karne) z buźką w prawym dolnym rogu.
- `miny.jpg`: sześć min ze scenki w powiększeniu.
- Kod: `../../prototyp/src/ui/AssistantFace.tsx` i reguły `.ai-face` oraz `.ai-orb` w `../../prototyp/src/styles/components.css`.

## Pytanie

Czy ten element pasuje do państwowej aplikacji mObywatel? Oceń samodzielnie i szczerze, z perspektywy typowego użytkownika w Polsce (różny wiek, różne obycie z technologią) i instytucji, która wydaje aplikację.

Odpowiedz po polsku, zwięźle (do około 400 słów):

1. Werdykt: zostawić, zmienić czy usunąć.
2. Co w tym działa, a co nie. Weź pod uwagę m.in. zaufanie do państwa, ton w kontekście spraw urzędowych (mandat, podatki), dostępność, wymogi i dobre praktyki dla usług publicznych i dla systemów AI.
3. Jeśli zmienić albo usunąć: 2–3 konkretne propozycje, co zamiast (ikona, ruch, zachowanie).

Nie zmieniaj żadnych plików.
