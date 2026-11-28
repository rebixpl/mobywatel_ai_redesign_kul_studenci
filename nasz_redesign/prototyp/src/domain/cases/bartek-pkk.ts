import type { CaseDef, ChoiceStep } from '../types';
import { answerOf, fullName, optionTitle } from './helpers';

/**
 * Profil kandydata na kierowcę (PKK) kat. B. Według gov.pl: wniosek z orzeczeniem lekarskim i zdjęciem,
 * u osoby niepełnoletniej ze zgodą rodzica; kurs można zacząć 3 miesiące przed 18. urodzinami; profil jest bezpłatny.
 * Profil to tylko wpis w systemie kierowców z 20-cyfrowym numerem (bez dokumentu papierowego ani PDF); szkoła jazdy sprawdza go po numerze.
 */
const zgoda: ChoiceStep = {
  id: 'zgoda',
  kind: 'choice',
  short: 'Zgoda',
  question: 'Kto z rodziców zgodzi się na kurs?',
  why: 'Masz 17 lat, więc do wniosku potrzebna jest zgoda rodzica. Potwierdzi ją w swoim mObywatelu.',
  options: [
    { id: 'mama', title: 'Mama, Karolina Mazur', meta: 'Dostanie prośbę w mObywatelu' },
    { id: 'tata', title: 'Tata, Tomasz Mazur', meta: 'Dostanie prośbę w mObywatelu' },
  ],
  cta: 'Wybierz',
};

export const bartekPkk: CaseDef = {
  id: 'bartek-pkk',
  personaId: 'bartek',
  kind: 'application',
  authority: 'Urząd Miejski Wrocławia',
  title: 'Profil kandydata na kierowcę',
  summary:
    'Szkoła jazdy potrzebuje numeru profilu kandydata na kierowcę przy zapisie {D+21}. Wniosek złożysz tutaj. Kurs zaczniesz 3 miesiące przed 18. urodzinami. Profil jest bezpłatny.',
  sourceLinkLabel: 'Pokaż mDowód',
  deadlineInDays: 21,
  sources: [
    { label: 'Data urodzenia z Twojego mDowodu', short: 'mDowód', icon: 'cards', link: { document: 'mdowod' } },
    { label: 'Twoje mPrawo jazdy kat. AM', short: 'Prawo jazdy AM', icon: 'cards', link: { document: 'prawo-jazdy' } },
  ],
  stages: [
    { id: 'wniosek', label: 'Wniosek przygotowany', doing: 'Przygotuj wniosek', short: 'Wniosek' },
    { id: 'wyslany', label: 'Podpisany i wysłany', doing: 'Podpisz i wyślij', short: 'Wysyłka' },
    { id: 'zgoda', label: 'Zgoda rodzica', doing: 'Oczekiwanie na zgodę rodzica', short: 'Zgoda' },
    { id: 'profil', label: 'Nadanie numeru profilu', short: 'Profil', note: 'zwykle do 2 dni roboczych' },
    { id: 'gotowy', label: 'Profil gotowy', short: 'Gotowy' },
  ],
  stageAt: { before: 0, sent: 2, delivered: 5 },
  steps: [
    {
      id: 'potwierdzenie',
      kind: 'confirm',
      short: 'Dane',
      question: 'Czy Twoje dane się zgadzają?',
      why: 'Profil powstaje z tych danych. Kategoria AM jest już w Twoim prawie jazdy, więc nie trzeba jej zdawać drugi raz.',
      facts: [
        { label: 'Imię i nazwisko', value: 'Bartosz Mazur' },
        { label: 'Data urodzenia', value: '12.04.2009' },
        { label: 'Adres', value: 'ul. Legnicka 33 m. 4, Wrocław' },
        { label: 'Kategoria', value: 'B' },
      ],
      yes: 'Tak, zgadzają się',
      no: 'Coś się nie zgadza',
      exit: {
        title: 'Najpierw trzeba poprawić dane',
        body: 'Profil powstaje z danych z rejestrów. Błąd poprawisz w urzędzie gminy. Wniosek nie został wysłany.',
      },
    },
    {
      id: 'orzeczenie',
      kind: 'upload',
      short: 'Badanie',
      question: 'Dodaj orzeczenie lekarskie',
      why: 'Lekarz uprawniony do badania kierowców potwierdza, że możesz prowadzić auto.',
      description: 'Orzeczenie dostaniesz po badaniu u lekarza, który bada kierowców.',
      sampleFileName: 'orzeczenie-lekarskie.pdf',
    },
    {
      id: 'zdjecie',
      kind: 'upload',
      short: 'Zdjęcie',
      question: 'Dodaj zdjęcie do prawa jazdy',
      why: 'Zdjęcie trafi na prawo jazdy kat. B.',
      description: 'Takie samo jak do dowodu: aktualne, z ostatnich 6 miesięcy.',
      sampleFileName: 'zdjecie-do-prawa-jazdy.jpg',
    },
    zgoda,
  ],
  review: [
    { label: 'Kto składa', source: () => 'z mDowodu', value: (_a, p) => fullName(p) },
    { label: 'Orzeczenie lekarskie', source: () => 'z Twoich plików', value: (a) => answerOf(a, 'orzeczenie', 'upload')?.fileName ?? '–', editStepId: 'orzeczenie' },
    { label: 'Zdjęcie', source: () => 'z Twoich plików', value: (a) => answerOf(a, 'zdjecie', 'upload')?.fileName ?? '–', editStepId: 'zdjecie' },
    { label: 'Prośba o zgodę', source: () => 'Twój wybór', value: (a) => optionTitle(zgoda, a), editStepId: 'zgoda' },
  ],
  effect: 'Urząd dostanie Twój wniosek, a rodzic prośbę o zgodę w mObywatelu.',
  confirmLabel: 'Podpisz i wyślij wniosek',
  holdLabel: 'Przytrzymaj, żeby podpisać',
  sentTitle: 'Wniosek wysłany',
  refLabel: 'Numer wniosku',
  refPrefix: 'PKK',
  afterNote: 'Wybrany rodzic dostał prośbę w mObywatelu. Urząd zajmie się wnioskiem, gdy rodzic potwierdzi zgodę.',
  afterParentConsent: 'Rodzic potwierdził zgodę. Teraz urząd nada numer profilu. Podasz go w szkole jazdy.',
  deliveredLabel: 'Profil gotowy',
  deliveredNote: 'Profil jest w systemie kierowców. Podaj ten numer w szkole jazdy przy zapisie, szkoła sama sprawdzi profil.',
  result: { number: { label: 'Numer PKK', value: '2026 0264 1512 7834 0519' } },
  userActsAfterSend: false,
  serviceId: 'prawo-jazdy-pkk',
  intents: ['zrobic prawo jazdy', 'profil kandydata', 'pkk', 'kurs prawa jazdy', 'kurs na prawo jazdy'],
};
