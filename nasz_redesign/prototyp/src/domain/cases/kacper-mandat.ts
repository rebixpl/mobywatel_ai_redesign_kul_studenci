import { formatPLN } from '../../lib/text';
import type { CaseDef, ChoiceStep } from '../types';
import { fullName, optionTitle } from './helpers';

const platnosc: ChoiceStep = {
  id: 'platnosc',
  kind: 'choice',
  short: 'Zapłata',
  question: 'Jak chcesz zapłacić?',
  why: 'Od sposobu płatności zależy, co zobaczysz po potwierdzeniu.',
  options: [
    { id: 'blik', title: 'BLIK' },
    { id: 'karta', title: 'Karta zapisana w telefonie' },
    { id: 'przelew', title: 'Przelew z banku' },
  ],
  cta: 'Wybierz',
};

export const kacperMandat: CaseDef = {
  id: 'kacper-mandat',
  personaId: 'kacper',
  kind: 'payment',
  authority: 'Komenda Miejska Policji w Gdańsku',
  // „Do zapłaty” mówi etykieta karty na Dziś; po zapłacie tytuł nie może temu przeczyć.
  title: 'Mandat 200 zł',
  summary: 'Dostałeś mandat za przekroczenie prędkości o 18 km/h. Do zapłaty jest 200 zł. Dopisano 3 punkty karne.',
  sourceLinkLabel: 'Pokaż mandat',
  deadlineInDays: 5,
  reference: 'CD 1184220',
  sources: [{ label: 'Mandat z {D-2} w ewidencji kierowców', short: 'Mandat z ewidencji', icon: 'db' }, { label: 'Twoje mPrawo jazdy', short: 'mPrawo jazdy', icon: 'cards', link: { document: 'prawo-jazdy' } }],
  stages: [
    { id: 'wystawiony', label: 'Mandat wystawiony', short: 'Mandat' },
    { id: 'zaplacony', label: 'Zapłacony', doing: 'Zapłać mandat', short: 'Zapłata' },
    { id: 'ksiegowanie', label: 'Zaksięgowanie', short: 'Księgowanie', note: 'zwykle do 3 dni roboczych' },
    { id: 'zamkniety', label: 'Sprawa zamknięta', short: 'Zamknięty' },
  ],
  stageAt: { before: 1, sent: 2, delivered: 4 },
  steps: [
    {
      id: 'potwierdzenie',
      kind: 'confirm',
      short: 'Mandat',
      question: 'Czy to Twój mandat?',
      why: 'Zanim przygotuję płatność, chcę mieć pewność, że mandat dotyczy Ciebie.',
      facts: [
        { label: 'Kierowca', value: 'Kacper Zieliński' },
        { label: 'Kiedy', value: '{D-2}, 16:20' },
        { label: 'Gdzie', value: 'Gdańsk, al. Grunwaldzka' },
        { label: 'Za co', value: 'prędkość o 18 km/h za duża' },
        { label: 'Kwota', value: '200 zł' },
        { label: 'Punkty', value: '3' },
      ],
      yes: 'Tak, mój',
      no: 'Nie zgadzam się',
      exit: {
        title: 'Tego tutaj nie załatwisz',
        body: 'Jeśli nie zgadzasz się z mandatem, sprawę rozpatruje sąd. Tej ścieżki nie przejdziesz w aplikacji. Nic nie zostało zapłacone.',
      },
    },
    platnosc,
  ],
  review: [
    { label: 'Kto płaci', source: () => 'z mDowodu', value: (_a, p) => fullName(p) },
    { label: 'Kto wystawił', source: () => 'z mandatu', value: () => 'Komenda Miejska Policji w Gdańsku' },
    // Mandaty policyjne opłaca się na konto Pierwszego US w Opolu, nie komendy (podatki.gov.pl).
    { label: 'Odbiorca płatności', source: () => 'z mandatu', value: () => 'Pierwszy Urząd Skarbowy w Opolu' },
    { label: 'Kwota', source: () => 'z mandatu', value: () => formatPLN(200, { decimals: true }) },
    { label: 'Tytuł', source: () => 'z mandatu', value: () => 'Mandat seria CD nr 1184220' },
    { label: 'Sposób płatności', source: () => 'Twój wybór', value: (a) => optionTitle(platnosc, a), editStepId: 'platnosc' },
  ],
  effect: 'Z Twojego konta zejdzie 200,00 zł. Zapłaty mandatu nie da się cofnąć.',
  confirmLabel: 'Zapłać 200,00 zł',
  holdLabel: 'Przytrzymaj, żeby zapłacić',
  sentTitle: 'Zapłacone',
  refLabel: 'Numer płatności',
  refPrefix: 'MP',
  afterNote: 'Teraz nie musisz nic robić. Powiadomimy Cię, gdy płatność zostanie zaksięgowana.',
  deliveredLabel: 'Płatność zaksięgowana',
  deliveredNote: 'Sprawa jest zamknięta. Nie musisz nic robić.',
  userActsAfterSend: false,
  serviceId: 'mandaty',
  intents: ['zaplac mandat', 'oplac mandat', 'przyjmij mandat', 'przygotuj platnosc'],
};
