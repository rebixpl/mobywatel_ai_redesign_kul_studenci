# Zgłoszenie do mObywatel Challenge – odpowiedzi do formularza

Formularz: https://mobywatel.ai (sekcja „Wyślij swoją koncepcję”). Termin: 30 listopada 2026, do końca dnia.

Pola oznaczone **[do uzupełnienia]** trzeba wpisać samodzielnie.

## Imię i nazwisko lub nazwa zespołu *

**[do uzupełnienia]** – np. „Zespół studentów KUL: Krystian Gułaś, …”

## E-mail *

**[do uzupełnienia]**

## Miejscowość

Lublin

## Zgłaszam jako

Uczniowie lub studenci

## Tytuł koncepcji *

mObywatel, który odzywa się pierwszy – sprawy na dziś z asystentem AI

## Opis * (limit 4000 znaków)

Problem. Pismo z urzędu albo zbliżający się termin to dla wielu osób stres: trzeba zrozumieć, o co chodzi, znaleźć właściwą usługę i przejść formularz napisany urzędowym językiem. Prototyp odniesienia pokazał, że sprawę da się załatwić rozmową. My zadaliśmy sobie pytanie, co zrobić, żeby sprawa nie znikała razem z rozmową i żeby dało się ją załatwić także bez czatu.

Nasza odpowiedź. Aplikacja odzywa się pierwsza. Na ekranie „Dziś” widać jedną sprawę: co przyszło i od kogo, ile zostało dni, ile pytań trzeba przejść i co się stanie potem. Pod spodem są najbliższe terminy (OC, badanie techniczne, podatek) oraz sprawy, w których nie trzeba nic robić.

Sprawę można załatwić na trzy sposoby, zawsze z tym samym wynikiem:
1. Samodzielnie – jedno proste pytanie na ekran, z przyciskiem „Dlaczego o to pytam?”.
2. W rozmowie z asystentem – asystent pyta, podpowiada i przygotowuje pismo w czacie.
3. Głosem – wystarczy powiedzieć „pomóż mi załatwić moją sprawę”.

W każdym trybie aplikacja sama pobiera dane z rejestrów i dokumentów i pokazuje ich źródło. Przed wysłaniem zawsze jest ekran „Sprawdź przed wysłaniem” z informacją, co się stanie. Podpis i płatność wymagają przytrzymania przycisku i potwierdzenia biometrią, więc asystent niczego nie wyśle bez zgody. Po wysłaniu sprawa ma etapy i numer, a aplikacja mówi wprost: „Teraz nie musisz nic robić”.

Sześć osób, sześć spraw do przejścia od początku do końca:
– Marta odpowiada na wezwanie urzędu skarbowego (faktury do ulgi w PIT-37),
– Jan wyjaśnia fakturę w VAT,
– Ewa składa wniosek o nowy dowód osobisty,
– Kacper płaci mandat,
– Zuzanna zamawia zaświadczenie o niekaralności,
– Bartek zakłada profil kandydata na kierowcę.
Osobę zmienia się w panelu demonstracji albo parametrem w adresie, np. ?osoba=ewa.

Reszta aplikacji też jest przeprojektowana i klikalna:
– Dokumenty: karuzela kart (mDowód, mPrawo jazdy, pojazdy, Karta Dużej Rodziny, legitymacja), kod QR na odwrocie karty, własna kolejność kart.
– Usługi: na górze usługa, która dotyczy danej osoby, niżej katalog z wyszukiwarką.
– Skrzynka: pisma wymagające odpowiedzi stoją na górze z terminem, resztę archiwizuje się gestem.
– Kod QR do okazania i skanowania.

Dostępność: ciemny motyw, większy tekst, wysoki kontrast, czytanie pytań na głos, obsługa czytników ekranu, trzy języki (polski, ukraiński, angielski), prosty język zamiast urzędowego.

Co naszym zdaniem działa lepiej niż w prototypie odniesienia:
– sprawa ma własny stan, niezależny od rozmowy: można ją przerwać, wrócić po odświeżeniu strony i dokończyć inną drogą (formularz, czat albo głos);
– każda z sześciu osób ma spójne dane, pisma i terminy, a daty liczą się od dzisiejszego dnia;
– przy każdej danej widać źródło, a własne odpowiedzi, załączniki i treść pisma można zmienić przed wysłaniem;
– przygotowanie, wysłanie i potwierdzenie odbioru przez urząd to osobne etapy;
– asystent głosowy działa na prawdziwym telefonie (nagranie w filmie);
– ciemny motyw, większy tekst, wysoki kontrast i trzy języki obejmują całą aplikację.

Jak to sprawdzić. Link działa w przeglądarce bez logowania i bez kluczy: asystent odpowiada wtedy z przygotowanych scenariuszy, a wszystkie sześć spraw da się przejść do końca. W panelu demonstracji można podłączyć model językowy przez API zgodne z OpenAI (testowaliśmy z polskim Bielikiem) oraz głos ElevenLabs. Dane osób, pisma i numery są fikcyjne, nic nie jest wysyłane do urzędów. Kod: React i TypeScript, 679 testów automatycznych.

Film (ok. 3,5 min) pokazuje całość, w tym rozmowę głosową nagraną na telefonie.

## Link do klikalnego prototypu *

https://rebixpl.github.io/mobywatel_ai_redesign_kul_studenci/

## Dodatkowy link

**[do uzupełnienia]** – link do filmu na YouTube (po wgraniu pliku `film/wideo/out/mobywatel-film.mp4`).

Repozytorium jest prywatne, więc nie nadaje się na dodatkowy link, chyba że zostanie upublicznione.

## Polskie modele i technologie

Asystenta testowaliśmy z polskim modelem Bielik (bielik-11b-v3.2): 100 pytań dla sześciu osób, zapis prób jest w repozytorium. Model podłącza się w panelu demonstracji przez API zgodne z OpenAI, więc tak samo zadziała PLLuM. Rozmowa głosowa korzysta z ElevenLabs (rozpoznawanie mowy Scribe i głos Eleven Multilingual v2) – firmy założonej przez Polaków. Publiczny link działa bez modelu: asystent odpowiada wtedy z przygotowanych scenariuszy.

## Strona www

(opcjonalnie) https://rebixpl.github.io/mobywatel_ai_redesign_kul_studenci/

## Zgody

- „Akceptuję zasady mObywatel Challenge…” – wymagane, do zaznaczenia samodzielnie.
- „Zgadzam się na publikację tytułu koncepcji, linku i imienia i nazwiska…” – opcjonalne, decyzja zespołu.

## Przed wysłaniem

- Otwórz link do prototypu w oknie prywatnym i sprawdź, że działa bez logowania.
- Wgraj film na YouTube (jako niepubliczny albo publiczny) i wklej link w „Dodatkowy link”.
- Uzupełnij nazwę zespołu i e-mail.
