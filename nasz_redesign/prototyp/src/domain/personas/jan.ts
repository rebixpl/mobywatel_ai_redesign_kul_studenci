import type { Persona } from '../types';
import carPhoto from '../../assets/pojazdy/jan.webp';
import photo from '../../assets/osoby/jan.jpg';
import annaPhoto from '../../assets/osoby/anna.jpg';
import igorPhoto from '../../assets/osoby/igor.jpg';
import majaPhoto from '../../assets/osoby/maja.jpg';
import jakubPhoto from '../../assets/osoby/jakub.jpg';
import { FAMILY_SHORTCUTS, VEHICLE_SHORTCUTS, mDowod, mPrawoJazdy } from './shared';

const holder = 'Jan Wiśniewski';
const pesel = '83051203455';

export const jan: Persona = {
  id: 'jan',
  firstName: 'Jan',
  lastName: 'Wiśniewski',
  vocative: 'Janie',
  gender: 'm',
  city: 'Kraków',
  age: 43,
  blurb: 'własna firma, troje dzieci',
  initials: 'JW',
  photo,
  address: 'ul. Wielicka 28 m. 15, Kraków',
  documents: [
    mDowod({
      holder, firstName: 'Jan', lastName: 'Wiśniewski', birthDate: '12.05.1983',
      pesel, number: 'MCBB 20871', validUntil: '20.05.2030',
      issued: '20.05.2020', father: 'Krzysztof', mother: 'Elżbieta',
    }),
    mPrawoJazdy({
      holder, categories: 'B, C', validUntil: '30.09.2033', points: 0,
      number: '01188021261', blank: 'AG7654321', issued: '30.09.2018', authority: 'Prezydent Miasta Krakowa', since: 'B: 03.06.2002, C: 15.04.2008',
    }),
    {
      id: 'pojazd',
      kind: 'pojazd',
      photo: carPhoto,
      title: 'Pojazdy',
      holder,
      status: { tone: 'warn', text: 'OC Transportera do {D+16}' },
      fields: [
        { label: 'Skoda Octavia Combi', value: 'KR 7G210' },
        { label: 'OC Skody', value: 'PZU, do 02.03.2027' },
        { label: 'VW Transporter (w leasingu)', value: 'KR 2M884' },
        { label: 'OC Transportera', value: 'Allianz, do {D+16:num}' },
      ],
      shortcuts: VEHICLE_SHORTCUTS,
      relatedCaseIds: [],
    },
    {
      id: 'kdr',
      kind: 'kdr',
      title: 'Karta Dużej Rodziny',
      holder,
      status: { tone: 'ok', text: 'Ważna bezterminowo' },
      fields: [
        { label: 'Numer karty', value: '0000000 00002 01 001' },
        { label: 'PESEL', value: pesel, sensitive: true },
      ],
      relatives: [
        { name: 'Anna Wiśniewska', number: '0000000 00002 02 001', pesel: '85091512348', photo: annaPhoto, relation: 'Żona' },
        { name: 'Igor Wiśniewski', number: '0000000 00002 03 001', pesel: '14231109876', photo: igorPhoto, relation: 'Syn', validUntil: '{D+2200:num}' },
        { name: 'Maja Wiśniewska', number: '0000000 00002 04 001', pesel: '17260427651', photo: majaPhoto, relation: 'Córka', validUntil: '{D+3300:num}' },
        { name: 'Jakub Wiśniewski', number: '0000000 00002 05 001', pesel: '21310215434', photo: jakubPhoto, relation: 'Syn', validUntil: '{D+4700:num}' },
      ],
      shortcuts: FAMILY_SHORTCUTS,
      relatedCaseIds: [],
    },
  ],
  today: [
    {
      id: 'jan-zus',
      section: 'upcoming',
      icon: 'coin',
      tint: 'blue',
      title: 'Składki ZUS za {M-1}',
      subtitle: 'Jan Wiśniewski Usługi Transportowe',
      dueInDays: 3,
      amount: 1926.76,
      sources: [{ label: 'Rozliczenie składek w ZUS', icon: 'db' }],
    },
    {
      id: 'jan-oc',
      section: 'upcoming',
      icon: 'shield',
      tint: 'amber',
      title: 'Kończy się OC Transportera',
      subtitle: 'Polisa w Allianz',
      dueInDays: 16,
      detail: 'Auto jest w leasingu. Ubezpieczenie uzgodnij z leasingodawcą.',
      sources: [{ label: 'Rejestr pojazdów (UFG)', icon: 'db' }, { label: 'Dokument „Pojazdy”', icon: 'cards', link: { document: 'pojazd' } }],
      documentId: 'pojazd',
    },
    {
      id: 'jan-paszport',
      section: 'background',
      icon: 'passport',
      tint: 'blue',
      title: 'Paszport dla Igora',
      subtitle: 'Urząd przygotowuje dokument',
      agoDays: 12,
      sources: [{ label: 'Wniosek złożony {D-12}', icon: 'send', link: { sent: 'jan-paszport-wniosek' } }],
    },
  ],
  sent: [
    {
      id: 'jan-paszport-wniosek',
      title: 'Wniosek o paszport dla dziecka',
      to: 'Punkt paszportowy w Krakowie',
      sentDaysAgo: 12,
      reference: 'PASZ/KR/2026/07731',
      status: 'Urząd przygotowuje dokument',
      fields: [
        { label: 'Dziecko', value: 'Igor Wiśniewski' },
        { label: 'Odbiór', value: 'w tym samym punkcie' },
      ],
    },
  ],
  inbox: [
    {
      id: 'jan-vat-wezwanie',
      from: 'Urząd Skarbowy Kraków-Podgórze',
      subject: 'Wezwanie do złożenia wyjaśnień',
      datedDaysAgo: 6,
      receivedDaysAgo: 2,
      body: [
        'W pliku JPK_V7M za {M-3} faktura zakupu FV 114/2026 ma kwotę 1 230,00 zł. Sprzedawca wykazał tę fakturę na kwotę 1 320,00 zł.',
        'Wzywam do złożenia wyjaśnień w terminie 7 dni od dnia odebrania tego pisma.',
        'Odpowiedź można złożyć przez e-Doręczenia.',
      ],
      caseId: 'jan-vat',
      unreadByDefault: true,
    },
  ],
  heroCaseId: 'jan-vat',
  hints: [
    'Odpowiedz urzędowi w sprawie VAT. Wybierz „Nie wiem, muszę sprawdzić” i zobacz, co się stanie.',
    'Zapisz szkic, odśwież stronę i wróć.',
    'Zapytaj asystenta o składki ZUS.',
  ],
  assistantSuggestions: [
    'Czego chce ode mnie Urząd Skarbowy?',
    'Ile mam do zapłaty w ZUS?',
    'Kiedy kończy się OC Transportera?',
    'Zgubiłem portfel',
  ],
};
