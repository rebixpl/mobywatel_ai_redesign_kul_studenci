import type { CaseDef, ChoiceStep } from '../types';
import { answerOf, fullName, optionTitle } from './helpers';

const urzad: ChoiceStep = {
  id: 'urzad',
  kind: 'choice',
  short: 'Urząd',
  question: 'W którym urzędzie złożysz odciski palców i odbierzesz dowód?',
  why: 'W wybranym urzędzie złożysz odciski palców i odbierzesz gotowy dowód.',
  options: [
    { id: 'wieniawska', title: 'Biuro Obsługi Mieszkańców, ul. Wieniawska 14' },
    { id: 'filaretow', title: 'Biuro Obsługi Mieszkańców, ul. Filaretów 44' },
    { id: 'kleeberga', title: 'Biuro Obsługi Mieszkańców, ul. Kleeberga 12a' },
  ],
  cta: 'Wybierz ten urząd',
};

export const ewaDowod: CaseDef = {
  id: 'ewa-dowod',
  personaId: 'ewa',
  kind: 'application',
  authority: 'Urząd Miasta Lublin',
  title: 'Twój dowód traci ważność {D+18}',
  summary:
    'Dowód osobisty przestaje być ważny za 18 dni. Wniosek o nowy możesz złożyć tutaj. Po wysłaniu wniosku masz 30 dni na złożenie odcisków palców i podpisu w urzędzie. Kiedy dowód będzie gotowy, odbierzesz go w tym samym urzędzie.',
  sourceLinkLabel: 'Pokaż dowód',
  deadlineInDays: 18,
  sources: [{ label: 'Data ważności w Twoim dowodzie', short: 'Data ważności', icon: 'cards', link: { document: 'mdowod' } }, { label: 'Rejestr Dowodów Osobistych', short: 'Rejestr dowodów', icon: 'db' }],
  stages: [
    { id: 'przygotowany', label: 'Wniosek przygotowany', doing: 'Przygotuj wniosek', short: 'Wniosek' },
    { id: 'wyslany', label: 'Podpisany i wysłany', doing: 'Podpisz i wyślij', short: 'Wysyłka' },
    { id: 'wizyta', label: 'Wizyta w urzędzie', short: 'Wizyta', note: 'do 30 dni od wysłania' },
    { id: 'gotowy', label: 'Dowód gotowy', doing: 'Dowód w przygotowaniu', short: 'Gotowy' },
    { id: 'odbior', label: 'Odbiór', short: 'Odbiór' },
  ],
  stageAt: { before: 0, sent: 2, delivered: 4 },
  steps: [
    {
      id: 'potwierdzenie',
      kind: 'confirm',
      short: 'Dane',
      question: 'Czy Twoje dane są aktualne?',
      why: 'Nowy dowód powstaje z tych danych. Jeśli coś się zmieniło, trzeba to zgłosić wcześniej.',
      facts: [
        { label: 'Imię i nazwisko', value: 'Ewa Nowak' },
        { label: 'Adres', value: 'ul. Narutowicza 18 m. 3, Lublin' },
        { label: 'Dowód', value: 'ważny do {D+18:num}' },
      ],
      yes: 'Tak, są aktualne',
      no: 'Coś się zmieniło',
      exit: {
        title: 'Najpierw trzeba zaktualizować dane',
        body: 'Zmianę nazwiska lub innych danych zgłasza się przed złożeniem wniosku. Tego nie załatwisz w aplikacji. Wniosek nie został wysłany.',
      },
    },
    {
      id: 'zdjecie',
      kind: 'upload',
      short: 'Zdjęcie',
      question: 'Dodaj zdjęcie do dowodu',
      why: 'Zdjęcie trafia na nowy dowód.',
      description: 'Zdjęcie musi być aktualne, zrobione w ciągu ostatnich 6 miesięcy.',
      sampleFileName: 'zdjecie-do-dowodu.jpg',
    },
    urzad,
  ],
  review: [
    { label: 'Kto składa', source: () => 'z mDowodu', value: (_a, p) => fullName(p) },
    { label: 'Adres', source: () => 'z mDowodu', value: (_a, p) => p.address },
    { label: 'Zdjęcie', source: () => 'z Twoich plików', value: (a) => answerOf(a, 'zdjecie', 'upload')?.fileName ?? '–', editStepId: 'zdjecie' },
    { label: 'Urząd', source: () => 'Twój wybór', value: (a) => optionTitle(urzad, a), editStepId: 'urzad' },
  ],
  effect: 'Urząd dostanie Twój wniosek. Dotychczasowy dowód pozostaje ważny do {D+18}.',
  confirmLabel: 'Podpisz i wyślij wniosek',
  holdLabel: 'Przytrzymaj, żeby podpisać',
  sentTitle: 'Wniosek wysłany',
  refLabel: 'Numer wniosku',
  refPrefix: 'DO',
  afterNote: 'Teraz Twoja kolej: przyjdź do wybranego urzędu w ciągu 30 dni. Weź dotychczasowy dowód.',
  deliveredLabel: 'Dowód gotowy do odbioru',
  deliveredNote: 'Odbierz go w urzędzie, w którym składałaś odciski palców. Weź dotychczasowy dowód.',
  userActsAfterSend: true,
  serviceId: 'dowod-osobisty',
  intents: ['nowy dowod', 'wyrobic dowod', 'wymienic dowod'],
};
