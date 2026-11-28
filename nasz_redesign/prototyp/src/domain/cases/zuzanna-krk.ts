import { formatPLN } from '../../lib/text';
import type { Answers, CaseDef, ChoiceStep } from '../types';
import { answerOf, fullName, optionTitle } from './helpers';

/**
 * Zaświadczenie z Krajowego Rejestru Karnego. Dziś: e-KRK z profilem zaufanym, 20 zł, plik XML (gov.pl, sprawdzone 26.11.2026).
 * Wzór z Diia (витяг про несудимість): dane z rejestrów, automatyczne sprawdzenie w kilka minut, wynik w aplikacji z kodem QR i na e-mail.
 */
// Cele jak w formularzu KRK („cel uzyskania informacji”) i w liście celów Diia (мета запиту).
const cel: ChoiceStep = {
  id: 'cel',
  kind: 'choice',
  short: 'Cel',
  question: 'Do czego potrzebujesz zaświadczenia?',
  why: 'Cel jest wpisany na zaświadczeniu. Pracodawca albo urząd sprawdzi, czy pasuje.',
  options: [
    { id: 'dzieci', title: 'Praca z dziećmi', meta: 'Przedszkole, szkoła, kolonie. Wymaga tego ustawa' },
    { id: 'praca', title: 'Zatrudnienie' },
    { id: 'sluzba', title: 'Praca w urzędzie lub służbie publicznej' },
    { id: 'licencja', title: 'Licencja: ochrona osób i mienia, detektyw' },
    { id: 'bron', title: 'Pozwolenie na broń' },
    { id: 'przetarg', title: 'Udział w przetargu' },
    { id: 'adopcja', title: 'Adopcja, rodzina zastępcza, opieka' },
    { id: 'obywatelstwo', title: 'Nadanie obywatelstwa' },
    { id: 'wyjazd', title: 'Wiza lub pobyt za granicą', meta: 'Apostille dostaniesz potem w MSZ' },
    { id: 'inny', title: 'Inny cel' },
  ],
  cta: 'Dalej',
};

/** Forma i odbiór w jednym pytaniu (w Diia: typ витягу i sposób odbioru). Opłaty z cennika KRK: 20 zł elektroniczne, 30 zł papierowe. */
const forma: ChoiceStep = {
  id: 'forma',
  kind: 'choice',
  short: 'Forma',
  question: 'W jakiej formie chcesz zaświadczenie?',
  why: 'Elektroniczne ma podpis elektroniczny i taką samą moc jak papierowe. Papierowe odbierzesz w sądzie albo przyjdzie pocztą.',
  options: [
    { id: 'elektroniczne', title: 'Elektroniczne', meta: 'PDF w aplikacji i na e-mail · 20 zł' },
    { id: 'sad', title: 'Papierowe, odbiór w sądzie', meta: 'Punkt informacyjny KRK w Sądzie Okręgowym w Poznaniu · 30 zł' },
    { id: 'poczta', title: 'Papierowe, pocztą', meta: 'List polecony na Twój adres · 30 zł' },
  ],
  cta: 'Dalej',
};

const platnosc: ChoiceStep = {
  id: 'platnosc',
  kind: 'choice',
  short: 'Zapłata',
  question: 'Jak chcesz zapłacić?',
  why: 'Bez opłaty wniosek nie zostanie rozpatrzony. Płacisz dopiero po sprawdzeniu wszystkiego.',
  options: [
    { id: 'blik', title: 'BLIK' },
    { id: 'karta', title: 'Karta zapisana w telefonie' },
    { id: 'przelew', title: 'Przelew z banku' },
  ],
  cta: 'Wybierz',
};

const electronic = (a: Answers) => answerOf(a, 'forma', 'choice')?.optionId !== 'sad' && answerOf(a, 'forma', 'choice')?.optionId !== 'poczta';
const fee = (a: Answers) => formatPLN(electronic(a) ? 20 : 30, { decimals: true });

export const zuzannaKrk: CaseDef = {
  id: 'zuzanna-krk',
  personaId: 'zuzanna',
  kind: 'application',
  authority: 'Krajowy Rejestr Karny',
  title: 'Przedszkole prosi o zaświadczenie o niekaralności',
  summary:
    'Przed pierwszym dniem pracy {D+7} przedszkole potrzebuje zaświadczenia z Krajowego Rejestru Karnego. Wniosek złożysz tutaj, bez wizyty w sądzie. Elektroniczne kosztuje 20 zł i trafi do aplikacji jako PDF i na e-mail, zwykle tego samego dnia.',
  sourceLinkLabel: 'Pokaż pismo',
  letterId: 'zuzanna-przedszkole',
  deadlineInDays: 7,
  sources: [
    { label: 'Pismo z przedszkola z {D-2}', short: 'Pismo', icon: 'mail', link: { letter: 'zuzanna-przedszkole' } },
    { label: 'Twój mDowód', short: 'mDowód', icon: 'cards', link: { document: 'mdowod' } },
    { label: 'Rejestr PESEL: nazwisko rodowe i imiona rodziców', short: 'Rejestr PESEL', icon: 'db' },
  ],
  stages: [
    { id: 'wniosek', label: 'Wniosek przygotowany', doing: 'Przygotuj wniosek', short: 'Wniosek' },
    { id: 'wyslany', label: 'Opłacony i wysłany', doing: 'Zapłać i wyślij', short: 'Wysyłka' },
    { id: 'sprawdzanie', label: 'Sprawdzanie w rejestrze', short: 'Rejestr', note: 'zwykle tego samego dnia' },
    { id: 'gotowe', label: 'Zaświadczenie gotowe', short: 'Gotowe' },
  ],
  stageAt: { before: 0, sent: 2, delivered: 4 },
  steps: [
    {
      id: 'potwierdzenie',
      kind: 'confirm',
      short: 'Dane',
      question: 'Czy Twoje dane się zgadzają?',
      why: 'Rejestr szuka po tych danych. Nazwisko rodowe i imiona rodziców są potrzebne, żeby nie pomylić Cię z inną osobą.',
      facts: [
        { label: 'Imię i nazwisko', value: 'Zuzanna Wójcik' },
        { label: 'Nazwisko rodowe', value: 'Wójcik' },
        { label: 'Urodzona', value: '14.06.2002, Poznań' },
        { label: 'Imiona rodziców', value: 'Paweł, Beata' },
        { label: 'PESEL', value: '02261403846' },
      ],
      yes: 'Tak, zgadzają się',
      no: 'Coś się nie zgadza',
      exit: {
        title: 'Najpierw trzeba poprawić dane w rejestrze PESEL',
        body: 'Zaświadczenie powstaje z danych z rejestru PESEL. Błąd poprawisz w urzędzie gminy. Wniosek nie został wysłany i nic nie zapłaciłaś.',
      },
    },
    cel,
    forma,
    platnosc,
  ],
  review: [
    { label: 'Kto składa', source: () => 'z mDowodu', value: (_a, p) => fullName(p) },
    { label: 'Nazwisko rodowe i imiona rodziców', source: () => 'z rejestru PESEL', value: () => 'Wójcik; Paweł, Beata' },
    { label: 'Cel', source: () => 'Twój wybór', value: (a) => optionTitle(cel, a), editStepId: 'cel' },
    { label: 'Forma', source: () => 'Twój wybór', value: (a) => optionTitle(forma, a), editStepId: 'forma' },
    { label: 'Gdzie trafi zaświadczenie', source: () => 'z Twoich danych kontaktowych',
      value: (a, p) => (electronic(a) ? `PDF w mObywatelu i ${p.contact.email}` : answerOf(a, 'forma', 'choice')?.optionId === 'sad' ? 'Sąd Okręgowy w Poznaniu, punkt informacyjny KRK' : p.address), editStepId: 'forma' },
    { label: 'Opłata', source: () => 'z cennika KRK', value: fee, editStepId: 'forma' },
    { label: 'Sposób płatności', source: () => 'Twój wybór', value: (a) => optionTitle(platnosc, a), editStepId: 'platnosc' },
  ],
  effect: 'Z Twojego konta zejdzie {kwota}, a wniosek trafi do Krajowego Rejestru Karnego.',
  confirmLabel: 'Zapłać {kwota} i wyślij',
  amount: fee,
  holdLabel: 'Przytrzymaj, żeby zapłacić i wysłać',
  sentTitle: 'Wniosek wysłany',
  refLabel: 'Numer wniosku',
  refPrefix: 'KRK',
  afterNote: 'Teraz nie musisz nic robić. Zwykle zaświadczenie jest gotowe tego samego dnia. Damy znać, gdy będzie.',
  deliveredLabel: 'Zaświadczenie gotowe',
  deliveredNote: (a) => (electronic(a)
    ? 'Zaświadczenie w PDF jest tutaj i na Twoim e-mailu. Prześlij je przedszkolu.'
    : answerOf(a, 'forma', 'choice')?.optionId === 'sad'
      ? 'Zaświadczenie czeka w punkcie informacyjnym KRK w Sądzie Okręgowym w Poznaniu. Weź dowód osobisty.'
      : 'Zaświadczenie wysłaliśmy listem poleconym na Twój adres.'),
  result: { pdf: { label: 'Pokaż zaświadczenie (PDF)', file: 'zaswiadczenie-KRK-{rok}-0584221.pdf' }, when: { stepId: 'forma', optionId: 'elektroniczne' } },
  userActsAfterSend: false,
  serviceId: 'zaswiadczenie-krk',
  intro: {
    lead: 'Tu zamówisz zaświadczenie o niekaralności z Krajowego Rejestru Karnego, bez wizyty w sądzie. Wskażesz:',
    needs: [
      'cel zaświadczenia',
      'dane osobowe: weźmiemy je z mDowodu i rejestru PESEL',
      'dane kontaktowe',
      'formę: elektroniczne albo papierowe',
      'jak je odbierzesz: w aplikacji, w sądzie albo pocztą',
    ],
    time: 'Zwykle zaświadczenie jest gotowe tego samego dnia. Czasem dane wymagają dodatkowego sprawdzenia i trzeba poczekać dłużej.',
    prices: [
      { label: 'elektroniczne, PDF w aplikacji i na e-mail', value: '20 zł' },
      { label: 'papierowe, w sądzie albo pocztą', value: '30 zł' },
    ],
  },
  intents: ['zaswiadczenie o niekaralnosci', 'zaswiadczenia o niekaralnosci', 'niekaralnosc', 'zaswiadczenie z krk', 'krajowy rejestr karny', 'zloz wniosek o zaswiadczenie'],
};
