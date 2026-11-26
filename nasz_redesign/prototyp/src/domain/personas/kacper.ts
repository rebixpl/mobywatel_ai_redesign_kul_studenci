import type { Persona } from '../types';
import carPhoto from '../../assets/pojazdy/kacper.webp';
import photo from '../../assets/osoby/kacper.jpg';
import { mPojazd, mDowod, mPrawoJazdy } from './shared';

const holder = 'Kacper Zieliński';

export const kacper: Persona = {
  id: 'kacper',
  firstName: 'Kacper',
  lastName: 'Zieliński',
  vocative: 'Kacprze',
  gender: 'm',
  city: 'Gdańsk',
  age: 20,
  blurb: 'student, prawo jazdy od stycznia',
  initials: 'KZ',
  photo,
  address: 'ul. Grunwaldzka 102 m. 7, Gdańsk',
  contact: { email: 'kacper.zielinski@example.com', phone: '+48 600 400 336' },
  residence: [
    { label: 'Adres', value: 'ul. Grunwaldzka 102 m. 7' },
    { label: 'Kod pocztowy i miejscowość', value: '80-244 Gdańsk' },
    { label: 'Gmina', value: 'Gdańsk' },
    { label: 'Powiat', value: 'Gdańsk' },
    { label: 'Województwo', value: 'pomorskie' },
    { label: 'Rodzaj pobytu', value: 'Stały' },
    { label: 'Zameldowanie od', value: '21.03.2006' },
  ],
  passports: [
    { number: 'EZ 2047761', issued: '09.04.2024', validUntil: '09.04.2034', authority: 'Wojewoda Pomorski' },
    { number: 'EP 6184420', issued: '11.08.2018', validUntil: '11.08.2023', authority: 'Wojewoda Pomorski', cancelled: { date: '11.08.2023', reason: 'Upłynął termin ważności' } },
  ],
  documents: [
    {
      id: 'legitymacja',
      kind: 'legitymacja',
      title: 'mLegitymacja',
      holder,
      status: { tone: 'ok', text: 'Ważna do 31.03.2027' },
      fields: [
        { label: 'Uczelnia', value: 'Politechnika Gdańska' },
        { label: 'Data wydania', value: '01.10.2024' },
        { label: 'Numer albumu', value: '198442' },
        { label: 'Ważna do', value: '31.03.2027' },
      ],
      // Legitymacji nie zastrzega się w mObywatelu (to tylko dowód, paszport i prawo jazdy); ulgi są skrótem ekranu.
      shortcuts: [],
      relatedCaseIds: [],
    },
    mDowod({
      holder, firstName: 'Kacper', lastName: 'Zieliński', birthDate: '21.03.2006',
      pesel: '06232141719', number: 'MCDD 22041', validUntil: '02.04.2034',
      issued: '02.04.2024', father: 'Marek', mother: 'Agnieszka',
    }),
    mPrawoJazdy({
      holder, categories: 'B', validUntil: '14.01.2028', points: 3,
      number: '00087252261', blank: 'AK2468135', issued: '14.01.2025', authority: 'Prezydent Miasta Gdańska', since: 'B: 14.01.2025',
      extra: [{ label: 'Okres próbny do', value: '14.01.2028' }],
      status: { tone: 'warn', text: '3 z 20 punktów' },
      relatedCaseIds: ['kacper-mandat'],
    }),
    mPojazd({
      photo: carPhoto, holder, status: { tone: 'ok', text: 'OC do 01.02.2027' },
      model: 'Volkswagen Golf IV 1.4', plate: 'GD 8K113', type: 'Samochód osobowy',
      insurer: 'Ergo Hestia', policy: '930 0012 4471', ocUntil: '01.02.2027',
      inspectionUntil: '20.01.2027', odometer: '241 305 km',
      regDoc: 'DR/BAG 3305127', regIssued: '22.01.2025', regAuthority: 'Prezydent Miasta Gdańska',
      vin: 'WVWZZZ1JZ3W386145', year: '2003', color: 'czarny', engine: '1390 cm³, 55 kW', fuel: 'benzyna',
      owners: 4,
      events: [
        { date: '20.01.2026', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 241 305 km' },
        { date: '22.01.2025', event: 'Zmiana właściciela', detail: 'osoba fizyczna' },
        { date: '18.01.2025', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 236 940 km' },
        { date: '07.09.2014', event: 'Powstanie szkody istotnej', detail: 'zgłoszona przez ubezpieczyciela', flag: true },
        { date: '11.03.2008', event: 'Pierwsza rejestracja w Polsce', detail: 'pojazd sprowadzony z zagranicy' },
        { date: '2003', event: 'Rok produkcji' },
      ],
    }),
  ],
  today: [
    {
      id: 'kacper-punkty',
      action: { label: 'Sprawdź', service: 'punkty-karne' },
      section: 'upcoming',
      icon: 'gauge',
      tint: 'amber',
      title: 'Punkty karne: 3 z 20',
      subtitle: 'Okres próbny',
      detail: 'W okresie próbnym limit to 20 punktów.',
      sources: [{ label: 'Ewidencja kierowców', icon: 'db' }, { label: 'Twoje mPrawo jazdy', icon: 'cards', link: { document: 'prawo-jazdy' } }],
      documentId: 'prawo-jazdy',
    },
    {
      id: 'kacper-stypendium',
      done: true,
      section: 'background',
      icon: 'coin',
      tint: 'green',
      title: 'Stypendium rektora',
      subtitle: 'Przyznane, 1 100 zł miesięcznie',
      agoDays: 9,
      sources: [{ label: 'Decyzja Politechniki Gdańskiej z {D-9}', icon: 'mail', link: { letter: 'kacper-stypendium-decyzja' } }],
    },
  ],
  inbox: [
    {
      id: 'kacper-stypendium-decyzja',
      from: 'Politechnika Gdańska',
      subject: 'Decyzja o stypendium rektora',
      datedDaysAgo: 9,
      receivedDaysAgo: 9,
      body: ['Przyznano Ci stypendium rektora w wysokości 1 100 zł miesięcznie.'],
      unreadByDefault: true,
    },
  ],
  registry: { taxOffice: 'Pierwszy Urząd Skarbowy w Gdańsku', income: { year: 2025, amount: 14200 } },
  heroCaseId: 'kacper-mandat',
  hints: [
    'Zapłać mandat i zobacz różnicę między „zapłacone” a „zaksięgowane”.',
    'Na pierwszym pytaniu wybierz „Nie zgadzam się”.',
    'Pokaż legitymację bez rozmowy z asystentem.',
  ],
  assistantSuggestions: [
    'Przygotuj płatność mandatu',
    'Ile mam punktów karnych?',
    'Jak zapłacić mandat?',
    'Do kiedy ważna jest legitymacja?',
    'Zgubiłem portfel',
  ],
};
