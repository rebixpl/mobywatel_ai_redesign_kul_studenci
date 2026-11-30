# Zgłoszenie do mObywatel Challenge: odpowiedzi do formularza

Formularz: https://mobywatel.ai (sekcja „Wyślij swoją koncepcję”). Termin: 30 listopada 2026, do końca dnia.

Pola oznaczone **[do uzupełnienia]** trzeba wpisać samodzielnie.

## Imię i nazwisko lub nazwa zespołu *

**[do uzupełnienia]**, np. „Zespół studentów KUL: Krystian Gułaś, …”

## E-mail *

**[do uzupełnienia]**

## Miejscowość

Lublin

## Zgłaszam jako

Uczniowie lub studenci

## Tytuł koncepcji *

Nowy mObywatel z asystentem AI

## Opis * (limit 4000 znaków)

Pismo z urzędu albo zbliżający się termin to dla wielu osób stres. Trzeba zrozumieć, o co chodzi, znaleźć właściwą usługę i przejść formularz napisany urzędowym językiem. Prototyp odniesienia pokazał, że taką sprawę da się załatwić rozmową. Chcieliśmy, żeby sprawa nie znikała razem z rozmową i żeby dało się ją załatwić także bez czatu.

W naszym prototypie aplikacja odzywa się pierwsza. Ekran „Dziś” pokazuje jedną sprawę: co przyszło i od kogo, ile zostało dni, ile pytań trzeba przejść i co będzie potem. Niżej są najbliższe terminy (OC, badanie techniczne, podatek) i sprawy, w których nie trzeba nic robić.

Tę samą sprawę można załatwić na trzy sposoby:
1. Samodzielnie: jedno proste pytanie na ekran, z przyciskiem „Dlaczego o to pytam?”.
2. W rozmowie: asystent pyta, podpowiada i przygotowuje pismo w czacie.
3. Głosem: wystarczy powiedzieć „pomóż mi załatwić moją sprawę”.

Za każdym razem aplikacja sama uzupełnia dane z rejestrów i dokumentów i pokazuje, skąd je ma. Przed wysłaniem jest ekran „Sprawdź przed wysłaniem”, który mówi, co się stanie. Podpis i płatność wymagają przytrzymania przycisku i potwierdzenia biometrią, więc asystent niczego nie wyśle bez zgody. Po wysłaniu sprawa ma numer i etapy, a aplikacja informuje: „Teraz nie musisz nic robić”.

Przygotowaliśmy sześć osób, każdą ze sprawą do przejścia od początku do końca:
- Marta odpowiada na wezwanie urzędu skarbowego (faktury do ulgi w PIT-37),
- Jan wyjaśnia fakturę w VAT,
- Ewa składa wniosek o nowy dowód osobisty,
- Kacper płaci mandat,
- Zuzanna zamawia zaświadczenie o niekaralności,
- Bartek zakłada profil kandydata na kierowcę.
Osobę zmienia się w panelu demonstracji albo parametrem w adresie, np. ?osoba=ewa.

Przeprojektowaliśmy też pozostałe ekrany. W Dokumentach karty (mDowód, mPrawo jazdy, pojazdy, Karta Dużej Rodziny, legitymacja) przewija się jak karuzelę, na odwrocie karty jest kod QR, a kolejność kart można ustawić samemu. W Usługach na górze stoi usługa, która dotyczy danej osoby, a niżej katalog z wyszukiwarką. W Skrzynce pisma wymagające odpowiedzi są na górze z terminem, a pozostałe archiwizuje się gestem. Osobna zakładka pokazuje kod QR do okazania i skanowania.

Cała aplikacja ma ciemny motyw, większy tekst, wysoki kontrast i trzy języki (polski, ukraiński, angielski). Pytania można odsłuchać, ekrany są opisane dla czytników ekranu, a teksty pisaliśmy prostym językiem.

Co naszym zdaniem działa lepiej niż w prototypie odniesienia:
- sprawa ma własny stan, niezależny od rozmowy. Można ją przerwać, wrócić po odświeżeniu strony i dokończyć inną drogą (formularz, czat albo głos);
- każda z sześciu osób ma spójne dane, pisma i terminy, a daty liczą się od dzisiejszego dnia;
- przy każdej danej widać źródło, a własne odpowiedzi, załączniki i treść pisma można zmienić przed wysłaniem;
- przygotowanie, wysłanie i potwierdzenie odbioru przez urząd to osobne etapy;
- asystent głosowy działa na prawdziwym telefonie (nagranie w filmie).

Link działa w przeglądarce bez logowania i bez kluczy. Asystent odpowiada wtedy z przygotowanych scenariuszy, a wszystkie sześć spraw da się przejść do końca. W panelu demonstracji można podłączyć model językowy przez API zgodne z OpenAI (testowaliśmy z polskim Bielikiem) oraz głos ElevenLabs. Osoby, pisma i numery są fikcyjne i nic nie trafia do urzędów. Prototyp napisaliśmy w React i TypeScript, ma 684 testy automatyczne.

Film (ok. 3,5 min) pokazuje całość, w tym rozmowę głosową nagraną na telefonie.

## Link do klikalnego prototypu *

https://rebixpl.github.io/mobywatel_ai_redesign_kul_studenci/

## Dodatkowy link

https://youtu.be/SEQD7iIXkdc

## Polskie modele i technologie (limit 300 znaków)

Asystenta testowaliśmy z polskim modelem Bielik (bielik-11b-v3.2), podłączanym w panelu demonstracji przez API zgodne z OpenAI. Rozmowa głosowa korzysta z ElevenLabs, firmy założonej przez Polaków. Publiczny link działa bez modelu, na przygotowanych scenariuszach.

## Strona www

(opcjonalnie) https://rebixpl.github.io/mobywatel_ai_redesign_kul_studenci/

## Zgody

- „Akceptuję zasady mObywatel Challenge…”: wymagane, do zaznaczenia samodzielnie.
- „Zgadzam się na publikację tytułu koncepcji, linku i imienia i nazwiska…”: opcjonalne, decyzja zespołu.

## Przed wysłaniem

- Otwórz link do prototypu w oknie prywatnym i sprawdź, że działa bez logowania.
- Uzupełnij nazwę zespołu i e-mail.
