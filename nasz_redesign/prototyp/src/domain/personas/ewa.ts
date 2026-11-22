import type { Persona } from '../types';
import carPhoto from '../../assets/pojazdy/ewa.webp';
import photo from '../../assets/osoby/ewa.jpg';
import { VEHICLE_SHORTCUTS, mDowod, mPrawoJazdy } from './shared';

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
  documents: [
    mDowod({
      holder, firstName: 'Ewa', lastName: 'Nowak', birthDate: '03.02.1969',
      pesel: '69020312845', number: 'MCCC 55219', validUntil: '{D+18:num}',
      // dowód ważny 10 lat od wydania: 18 − 3652 dni (10 lat z dwoma przestępnymi) = −3634
      issued: '{D-3634:num}', father: 'Stanisław', mother: 'Halina',
      status: { tone: 'alert', text: 'Dowód traci ważność {D+18}' },
      relatedCaseIds: ['ewa-dowod'],
    }),
    mPrawoJazdy({
      holder, categories: 'B', validUntil: 'bezterminowo', points: 0,
      number: '04512880663', blank: 'AA0012345', issued: '22.10.1999', authority: 'Prezydent Miasta Lublina', since: 'B: 15.09.1988',
    }),
    {
      id: 'pojazd',
      kind: 'pojazd',
      photo: carPhoto,
      title: 'Pojazd',
      holder,
      status: { tone: 'warn', text: 'Badanie do {D+21}' },
      fields: [
        { label: 'Marka i model', value: 'Fiat Panda 1.2' },
        { label: 'Numer rejestracyjny', value: 'LU 5521P' },
        { label: 'Kolor', value: 'czerwony' },
        { label: 'Ubezpieczenie OC', value: 'Link4, do 14.06.2027' },
        { label: 'Badanie techniczne do', value: '{D+21:num}' },
      ],
      shortcuts: VEHICLE_SHORTCUTS,
      relatedCaseIds: [],
    },
  ],
  today: [
    {
      id: 'ewa-badanie',
      section: 'upcoming',
      icon: 'car',
      tint: 'amber',
      title: 'Badanie techniczne Fiata Pandy',
      subtitle: 'LU 5521P',
      dueInDays: 21,
      sources: [{ label: 'Rejestr pojazdów', icon: 'db' }, { label: 'Dokument „Pojazd”', icon: 'cards', link: { document: 'pojazd' } }],
      documentId: 'pojazd',
    },
    {
      id: 'ewa-recepty',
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
  heroCaseId: 'ewa-dowod',
  hints: [
    'Złóż wniosek o nowy dowód. Na pytaniu o dane wybierz „Coś się zmieniło”.',
    'Włącz większy tekst w profilu i przejdź sprawę jeszcze raz.',
    'Po wysłaniu zobacz, co aplikacja mówi o wizycie w urzędzie.',
  ],
  assistantSuggestions: [
    'Mój dowód traci ważność, co mam zrobić?',
    'Czy muszę iść do urzędu?',
    'Kiedy mam badanie techniczne?',
    'Dostałam dziwnego SMS-a',
  ],
};
