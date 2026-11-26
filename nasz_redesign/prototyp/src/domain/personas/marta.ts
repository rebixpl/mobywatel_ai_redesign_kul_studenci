import type { Persona } from '../types';
import carPhoto from '../../assets/pojazdy/marta.webp';
import photo from '../../assets/osoby/marta.jpg';
import tomaszPhoto from '../../assets/osoby/tomasz.jpg';
import zofiaPhoto from '../../assets/osoby/zofia.jpg';
import antoniPhoto from '../../assets/osoby/antoni.jpg';
import helenaPhoto from '../../assets/osoby/helena.jpg';
import { mPojazd, mDowod, mPrawoJazdy } from './shared';

const holder = 'Marta Kowalska';
const pesel = '91071427765';

export const marta: Persona = {
  id: 'marta',
  firstName: 'Marta',
  lastName: 'Kowalska',
  vocative: 'Marto',
  gender: 'f',
  city: 'Warszawa',
  age: 35,
  blurb: 'mama trójki dzieci',
  initials: 'MK',
  photo,
  address: 'ul. Kwiatowa 12, Warszawa',
  contact: { email: 'marta.kowalska@example.com', phone: '+48 600 100 214' },
  residence: [
    { label: 'Adres', value: 'ul. Kwiatowa 12' },
    { label: 'Kod pocztowy i miejscowość', value: '02-583 Warszawa' },
    { label: 'Gmina', value: 'Warszawa (Mokotów)' },
    { label: 'Powiat', value: 'Warszawa' },
    { label: 'Województwo', value: 'mazowieckie' },
    { label: 'Rodzaj pobytu', value: 'Stały' },
    { label: 'Zameldowanie od', value: '03.09.2016' },
  ],
  passports: [
    { number: 'EA 4821937', issued: '14.05.2019', validUntil: '14.05.2029', authority: 'Wojewoda Mazowiecki' },
    { number: 'AU 3318205', issued: '02.06.2009', validUntil: '02.06.2019', authority: 'Wojewoda Mazowiecki', cancelled: { date: '14.05.2019', reason: 'Wydano nowy paszport' } },
  ],
  documents: [
    mDowod({
      holder, firstName: 'Marta', lastName: 'Kowalska', birthDate: '14.07.1991',
      pesel, number: 'MCAA 10432', validUntil: '20.05.2031',
      issued: '20.05.2021', father: 'Andrzej', mother: 'Barbara',
    }),
    mPrawoJazdy({
      holder, categories: 'B', validUntil: '30.06.2035', points: 5,
      number: '00421101465', blank: 'AH1234567', issued: '30.06.2020', authority: 'Prezydent m.st. Warszawy', since: 'B: 12.08.2010',
    }),
    {
      id: 'kdr',
      kind: 'kdr',
      title: 'Karta Dużej Rodziny',
      holder,
      status: { tone: 'ok', text: 'Ważna bezterminowo' },
      fields: [
        { label: 'Numer karty', value: '0000000 00001 01 001' },
        { label: 'PESEL', value: pesel, sensitive: true },
      ],
      relatives: [
        { name: 'Tomasz Kowalski', number: '0000000 00001 02 001', pesel: '89041207359', photo: tomaszPhoto, relation: 'Mąż' },
        { name: 'Zofia Kowalska', number: '0000000 00001 03 001', pesel: '16281504327', photo: zofiaPhoto, relation: 'Córka', validUntil: '{D+2900:num}' },
        { name: 'Antoni Kowalski', number: '0000000 00001 04 001', pesel: '19250318716', photo: antoniPhoto, relation: 'Syn', validUntil: '{D+4000:num}' },
        { name: 'Helena Kowalska', number: '0000000 00001 05 001', pesel: '26290812345', photo: helenaPhoto, relation: 'Córka', validUntil: '{D+6500:num}' },
      ],
      shortcuts: [], // bez kółka „Rodzina”: lista Usług → Rodzina odsyłała z powrotem na tę kartę
      relatedCaseIds: [],
    },
    mPojazd({
      photo: carPhoto, holder, status: { tone: 'warn', text: 'OC do {D+12}' },
      model: 'Toyota Corolla 1.8 Hybrid', plate: 'WX 4521K', type: 'Samochód osobowy',
      insurer: 'Warta', policy: '908 112 437 551', ocUntil: '{D+12:num}',
      inspectionUntil: '12.04.2027', odometer: '84 213 km',
      regDoc: 'DR/BAW 1184520', regIssued: '17.05.2021', regAuthority: 'Prezydent m.st. Warszawy',
      vin: 'SB1Z93BE10E041872', year: '2021', color: 'srebrny', engine: '1798 cm³, 72 kW', fuel: 'benzyna, hybryda',
      owners: 1,
      events: [
        { date: '12.04.2026', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 84 213 km' },
        { date: '15.05.2024', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 41 380 km' },
        { date: '17.05.2021', event: 'Pierwszy właściciel w Polsce', detail: 'osoba fizyczna' },
        { date: '17.05.2021', event: 'Pierwsza rejestracja w Polsce' },
        { date: '2021', event: 'Rok produkcji' },
      ],
    }),
  ],
  today: [
    {
      id: 'marta-oc',
      action: { label: 'Pokaż auto', document: 'pojazd' },
      section: 'upcoming',
      icon: 'shield',
      tint: 'amber',
      title: 'Kończy się OC Toyoty Corolli',
      subtitle: 'Polisa w Warcie',
      dueInDays: 12,
      detail: 'Polisa w Warcie. Zwykle przedłuża się sama, jeśli jej nie wypowiesz.',
      sources: [{ label: 'Rejestr pojazdów (UFG)', icon: 'db' }, { label: 'Dokument „Pojazd”', icon: 'cards', link: { document: 'pojazd' } }],
      documentId: 'pojazd',
    },
    {
      id: 'marta-podatek',
      section: 'upcoming',
      icon: 'coin',
      tint: 'blue',
      title: 'Podatek od nieruchomości, IV rata',
      subtitle: 'Urząd m.st. Warszawy',
      dueInDays: 20,
      amount: 210,
      sources: [{ label: 'Decyzja Urzędu m.st. Warszawy', icon: 'mail', link: { letter: 'marta-decyzja-podatkowa' } }],
    },
    {
      id: 'marta-800',
      section: 'background',
      icon: 'fam',
      tint: 'blue',
      title: '800+ dla Heleny',
      subtitle: 'ZUS rozpatruje',
      agoDays: 7,
      sources: [{ label: 'Wniosek wysłany {D-7}', icon: 'send', link: { sent: 'marta-800-wniosek' } }],
    },
  ],
  sent: [
    {
      id: 'marta-800-wniosek',
      title: 'Wniosek o świadczenie wychowawcze 800+',
      to: 'Zakład Ubezpieczeń Społecznych',
      sentDaysAgo: 7,
      reference: 'ZUS/800/2026/48213',
      status: 'ZUS rozpatruje',
      fields: [
        { label: 'Dziecko', value: 'Helena Kowalska' },
        { label: 'Okres', value: 'czerwiec 2026 – maj 2027' },
        { label: 'Konto do wypłaty', value: '•••• 4410' },
      ],
    },
  ],
  inbox: [
    {
      id: 'marta-us-wezwanie',
      from: 'Urząd Skarbowy Warszawa-Mokotów',
      subject: 'Wezwanie do przedłożenia dokumentów',
      datedDaysAgo: 5,
      receivedDaysAgo: 1,
      body: [
        'Znak sprawy: DKP.4120.118.{rok}.',
        'Wzywam do przedłożenia faktur dokumentujących wydatki odliczone w ramach ulgi termomodernizacyjnej w zeznaniu PIT-37 za 2025 rok.',
        'Dokumenty należy przedłożyć w terminie 7 dni od dnia odebrania tego pisma. Odpowiedź można złożyć przez e-Doręczenia.',
      ],
      caseId: 'marta-us',
      agentSummary: 'Urząd chce zobaczyć faktury za docieplenie domu, które odliczyłaś w PIT-37. Mam je w Twoich plikach i przygotowałem odpowiedź do sprawdzenia.',
      unreadByDefault: true,
    },
    {
      id: 'marta-decyzja-podatkowa',
      from: 'Urząd m.st. Warszawy',
      subject: 'Decyzja podatkowa 2026',
      datedDaysAgo: 200,
      receivedDaysAgo: 200,
      body: [
        'Decyzja w sprawie wymiaru podatku od nieruchomości.',
        'Podatek jest płatny w czterech ratach. IV rata: 210 zł.',
      ],
      unreadByDefault: false,
    },
  ],
  registry: {
    taxOffice: 'Urząd Skarbowy Warszawa-Mokotów', income: { year: 2025, amount: 98450 },
    spouse: { name: 'Tomasz Kowalski', date: '14.06.2014', place: 'Warszawa' },
    property: { kw: 'WA2M/00412378/5', address: 'ul. Kwiatowa 12, 02-591 Warszawa', area: '0,0612 ha', use: 'działka zabudowana domem jednorodzinnym',
      owners: 'Marta Kowalska i Tomasz Kowalski, wspólność ustawowa', mortgage: 'Hipoteka umowna 380 000,00 zł na rzecz banku.' },
  },
  // Zaświadczenie o dochodach dla banku (wcześniej, przed sprawą z urzędem skarbowym).
  extracts: [{ id: 'dochody', daysAgo: 40 }],
  heroCaseId: 'marta-us',
  hints: [
    'Dokończ sprawę z Urzędu Skarbowego i zobacz, co aplikacja robi z fakturą na inną osobę.',
    'Włącz brak połączenia i spróbuj wysłać.',
    'Otwórz pojazd w Dokumentach i sprawdź, skąd aplikacja wie o OC.',
  ],
  assistantSuggestions: [
    'Odpowiedz urzędowi za mnie',
    'Co to za pismo z Urzędu Skarbowego?',
    'Co będzie, jeśli nie odpowiem w terminie?',
    'Kiedy kończy się OC?',
    'Ile mam punktów karnych?',
  ],
};
