import type { Persona } from '../types';
import carPhoto from '../../assets/pojazdy/ewa.webp';
import photo from '../../assets/osoby/ewa.jpg';
import { mPojazd, mDowod, mPrawoJazdy } from './shared';

const holder = 'Ewa Nowak';

export const ewa: Persona = {
  id: 'ewa',
  firstName: 'Ewa',
  lastName: 'Nowak',
  vocative: 'Ewo',
  gender: 'f',
  city: 'Lublin',
  age: 57,
  blurb: 'nauczycielka, opiekuje się mamą',
  initials: 'EN',
  photo,
  address: 'ul. Narutowicza 18 m. 3, Lublin',
  contact: { email: 'ewa.nowak@example.com', phone: '+48 600 300 917' },
  residence: [
    { label: 'Adres', value: 'ul. Narutowicza 18 m. 3' },
    { label: 'Kod pocztowy i miejscowość', value: '20-016 Lublin' },
    { label: 'Gmina', value: 'Lublin' },
    { label: 'Powiat', value: 'Lublin' },
    { label: 'Województwo', value: 'lubelskie' },
    { label: 'Rodzaj pobytu', value: 'Stały' },
    { label: 'Zameldowanie od', value: '12.04.1998' },
  ],
  passports: [
    { number: 'AS 5512089', issued: '22.03.2011', validUntil: '22.03.2021', authority: 'Wojewoda Lubelski', cancelled: { date: '22.03.2021', reason: 'Upłynął termin ważności' } },
  ],
  documents: [
    { ...mDowod({
      holder, firstName: 'Ewa', lastName: 'Nowak', birthDate: '03.02.1969',
      pesel: '69020312845', number: 'MCCC 55219', validUntil: '{D+18:num}',
      // dowód ważny 10 lat od wydania: 18 − 3652 dni (10 lat z dwoma przestępnymi) = −3634
      issued: '{D-3634:num}', father: 'Stanisław', mother: 'Halina',
      status: { tone: 'alert', text: 'Dowód traci ważność {D+18}' },
      relatedCaseIds: ['ewa-dowod'],
    }), agentNote: 'Wniosek o nowy dowód mogę przygotować od razu. Twoje dane mam z mDowodu.' },
    mPrawoJazdy({
      holder, categories: 'B', validUntil: 'bezterminowo', points: 0,
      number: '04512880663', blank: 'AA0012345', issued: '22.10.1999', authority: 'Prezydent Miasta Lublina', since: 'B: 15.09.1988',
    }),
    mPojazd({
      photo: carPhoto, holder, status: { tone: 'warn', text: 'Badanie do {D+21}' },
      model: 'Fiat Panda 1.2', plate: 'LU 5521P', type: 'Samochód osobowy',
      insurer: 'Link4', policy: 'LK 4410 2287 19', ocUntil: '14.06.2027',
      inspectionUntil: '{D+21:num}', odometer: '112 870 km',
      regDoc: 'DR/BAL 0928114', regIssued: '03.09.2015', regAuthority: 'Prezydent Miasta Lublina',
      vin: 'ZFA31200003418829', year: '2015', color: 'czerwony', engine: '1242 cm³, 51 kW', fuel: 'benzyna',
      owners: 2,
      events: [
        { date: '{D-344:num}', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 112 870 km' },
        { date: '{D-709:num}', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 104 310 km' },
        { date: '14.06.2019', event: 'Zmiana właściciela', detail: 'osoba fizyczna' },
        { date: '03.09.2015', event: 'Pierwszy właściciel w Polsce', detail: 'firma' },
        { date: '03.09.2015', event: 'Pierwsza rejestracja w Polsce' },
        { date: '2015', event: 'Rok produkcji' },
      ],
    }),
  ],
  today: [
    {
      id: 'ewa-badanie',
      action: { label: 'Pokaż auto', document: 'pojazd' },
      section: 'upcoming',
      icon: 'car',
      tint: 'amber',
      title: 'Badanie techniczne Fiata Pandy',
      subtitle: 'LU 5521P',
      dueInDays: 21,
      detail: 'Umów badanie w stacji kontroli pojazdów przed tym terminem.',
      sources: [{ label: 'Rejestr pojazdów', icon: 'db' }, { label: 'Dokument „Pojazd”', icon: 'cards', link: { document: 'pojazd' } }],
      documentId: 'pojazd',
    },
    {
      id: 'ewa-recepty',
      done: true,
      section: 'background',
      icon: 'pill',
      tint: 'green',
      title: 'Upoważnienie do recept mamy',
      subtitle: 'Aktywne w Internetowym Koncie Pacjenta',
      agoDays: 40,
      sources: [{ label: 'Internetowe Konto Pacjenta, upoważnienie z {D-40}', icon: 'db' }],
    },
  ],
  inbox: [
    {
      id: 'ewa-zus-emerytura',
      from: 'ZUS',
      subject: 'Informacja z ZUS o emeryturze',
      datedDaysAgo: 3,
      receivedDaysAgo: 3,
      body: ['Wiek emerytalny osiągniesz 03.02.2029.'],
      unreadByDefault: true,
    },
  ],
  registry: { taxOffice: 'Drugi Urząd Skarbowy w Lublinie', income: { year: 2025, amount: 79860 } },
  heroCaseId: 'ewa-dowod',
  hints: [
    'Złóż wniosek o nowy dowód. Na pytaniu o dane wybierz „Coś się zmieniło”.',
    'Włącz większy tekst w profilu i przejdź sprawę jeszcze raz.',
    'Po wysłaniu zobacz, co aplikacja mówi o wizycie w urzędzie.',
  ],
  assistantSuggestions: [
    'Wyrób mi nowy dowód',
    'Mój dowód traci ważność, co mam zrobić?',
    'Czy muszę iść do urzędu?',
    'Kiedy mam badanie techniczne?',
    'Dostałam dziwnego SMS-a',
  ],
};
