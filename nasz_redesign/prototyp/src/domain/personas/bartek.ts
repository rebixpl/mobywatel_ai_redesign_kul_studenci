import type { Persona } from '../types';
import photo from '../../assets/osoby/bartek.jpg';
import { mDowod, mPrawoJazdy } from './shared';

const holder = 'Bartosz Mazur';

/** 17 lat: kasa samoobsługowa nie sprzeda mu napoju 18+, choć tożsamość się zgadza (pełnoletność z daty urodzenia w mDowodzie). */
export const bartek: Persona = {
  id: 'bartek',
  firstName: 'Bartosz',
  lastName: 'Mazur',
  vocative: 'Bartoszu',
  gender: 'm',
  city: 'Wrocław',
  age: 17,
  blurb: 'uczeń liceum, jeździ skuterem, zapisuje się na kurs prawa jazdy',
  initials: 'BM',
  photo,
  address: 'ul. Legnicka 33 m. 4, Wrocław',
  contact: { email: 'bartosz.mazur@example.com', phone: '+48 600 700 153' },
  residence: [
    { label: 'Adres', value: 'ul. Legnicka 33 m. 4' },
    { label: 'Kod pocztowy i miejscowość', value: '53-674 Wrocław' },
    { label: 'Gmina', value: 'Wrocław' },
    { label: 'Powiat', value: 'Wrocław' },
    { label: 'Województwo', value: 'dolnośląskie' },
    { label: 'Rodzaj pobytu', value: 'Stały' },
    { label: 'Zameldowanie od', value: '12.04.2009' },
  ],
  passports: [],
  documents: [
    mDowod({
      holder, firstName: 'Bartosz', lastName: 'Mazur', birthDate: '12.04.2009',
      pesel: '09241204574', number: 'MCFF 40218', validUntil: '20.04.2031',
      issued: '20.04.2021', father: 'Tomasz', mother: 'Karolina',
    }),
    // Kategoria AM (motorower) od 14 lat, bez okresu próbnego i bez terminu ważności.
    mPrawoJazdy({
      holder, categories: 'AM', validUntil: 'bezterminowo', points: 0,
      number: '00145501287', blank: 'AM1180343', issued: '03.07.2024', authority: 'Prezydent Wrocławia', since: 'AM: 03.07.2024',
    }),
  ],
  today: [
    {
      id: 'bartek-nfz',
      done: true,
      section: 'background',
      icon: 'heart',
      tint: 'green',
      title: 'Ubezpieczenie zdrowotne',
      subtitle: 'Zgłosiła Cię mama, jako członka rodziny',
      sources: [{ label: 'eWUŚ, status ubezpieczenia w NFZ', icon: 'db' }],
    },
  ],
  inbox: [],
  heroCaseId: 'bartek-pkk',
  hints: [
    'Pokaż kod QR z mDowodu i w panelu wybierz „Kasa skanuje kod”. Telefon sam sprawdzi twarz.',
    'Bartosz ma 17 lat, więc kasa nie sprzeda napoju 18+. Ten sam pokaz u Kacpra kończy się zakupem.',
    'Złóż wniosek o profil kandydata na kierowcę. W panelu potwierdź zgodę rodzica, a potem pokaż gotowy profil.',
  ],
  assistantSuggestions: [
    'Chcę zrobić prawo jazdy',
    'Jak potwierdzić wiek przy kasie?',
    'Do kiedy jest ważny mój dowód?',
  ],
};
