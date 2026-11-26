import type { Persona } from '../types';
import carPhoto from '../../assets/pojazdy/jan.webp';
import vanPhoto from '../../assets/pojazdy/jan-transporter.webp';
import photo from '../../assets/osoby/jan.jpg';
import annaPhoto from '../../assets/osoby/anna.jpg';
import igorPhoto from '../../assets/osoby/igor.jpg';
import majaPhoto from '../../assets/osoby/maja.jpg';
import jakubPhoto from '../../assets/osoby/jakub.jpg';
import { mPojazd, mDowod, mPrawoJazdy } from './shared';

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
  contact: { email: 'jan.wisniewski@example.com', phone: '+48 600 200 528' },
  residence: [
    { label: 'Adres', value: 'ul. Wielicka 28 m. 15' },
    { label: 'Kod pocztowy i miejscowość', value: '30-552 Kraków' },
    { label: 'Gmina', value: 'Kraków' },
    { label: 'Powiat', value: 'Kraków' },
    { label: 'Województwo', value: 'małopolskie' },
    { label: 'Rodzaj pobytu', value: 'Stały' },
    { label: 'Zameldowanie od', value: '21.11.2012' },
  ],
  passports: [
    { number: 'ER 7730412', issued: '08.02.2022', validUntil: '08.02.2032', authority: 'Wojewoda Małopolski' },
    { number: 'EG 1904577', issued: '17.07.2017', validUntil: '17.07.2027', authority: 'Wojewoda Małopolski', cancelled: { date: '03.01.2022', reason: 'Zgłoszono utratę' } },
  ],
  documents: [
    {
      ...mDowod({
        holder, firstName: 'Jan', lastName: 'Wiśniewski', birthDate: '12.05.1983',
        pesel, number: 'MCBB 20871', validUntil: '20.05.2030',
        issued: '20.05.2020', father: 'Krzysztof', mother: 'Elżbieta',
      }),
      agentNote: 'Przypomnę Ci o wymianie dowodu pół roku przed końcem ważności.',
    },
    mPrawoJazdy({
      holder, categories: 'B, C', validUntil: '30.09.2033', points: 0,
      number: '01188021261', blank: 'AG7654321', issued: '30.09.2018', authority: 'Prezydent Miasta Krakowa', since: 'B: 03.06.2002, C: 15.04.2008',
    }),
    mPojazd({
      title: 'Skoda Octavia', photo: carPhoto, holder, status: { tone: 'ok', text: 'OC do 02.03.2027' },
      model: 'Skoda Octavia Combi 1.5 TSI', plate: 'KR 7G210', type: 'Samochód osobowy',
      insurer: 'PZU', policy: '1004 2215 7781', ocUntil: '02.03.2027',
      inspectionUntil: '29.08.2027', odometer: '58 902 km',
      regDoc: 'DR/BAR 1937726', regIssued: '29.08.2022', regAuthority: 'Prezydent Miasta Krakowa',
      vin: 'TMBJR7NX5NY073318', year: '2022', color: 'granatowy', engine: '1498 cm³, 110 kW', fuel: 'benzyna',
      owners: 1,
      events: [
        { date: '29.08.2025', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 58 902 km' },
        { date: '29.08.2022', event: 'Pierwszy właściciel w Polsce', detail: 'osoba fizyczna' },
        { date: '29.08.2022', event: 'Pierwsza rejestracja w Polsce' },
        { date: '2022', event: 'Rok produkcji' },
      ],
    }),
    mPojazd({
      id: 'pojazd-transporter', title: 'VW Transporter', photo: vanPhoto, holder, status: { tone: 'warn', text: 'OC do {D+16}' },
      model: 'VW Transporter 2.0 TDI', plate: 'KR 2M884', type: 'Samochód ciężarowy do 3,5 t',
      insurer: 'Allianz', policy: '0712 4458 2290', ocUntil: '{D+16:num}',
      inspectionUntil: '18.03.2027', odometer: '126 540 km',
      regDoc: 'DR/BAR 2209184', regIssued: '19.03.2024', regAuthority: 'Prezydent Miasta Krakowa',
      vin: 'WV1ZZZSHZPH018342', year: '2023', color: 'biały', engine: '1968 cm³, 110 kW', fuel: 'olej napędowy',
      owners: 1,
      events: [
        { date: '18.03.2026', event: 'Okresowe badanie techniczne', detail: 'wynik pozytywny, 126 540 km' },
        { date: '19.03.2024', event: 'Pierwszy właściciel w Polsce', detail: 'firma leasingowa' },
        { date: '19.03.2024', event: 'Pierwsza rejestracja w Polsce' },
        { date: '2023', event: 'Rok produkcji' },
      ],
    }),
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
      shortcuts: [], // bez kółka „Rodzina”: lista Usług → Rodzina odsyłała z powrotem na tę kartę
      relatedCaseIds: [],
    },
  ],
  today: [
    {
      id: 'jan-zus',
      action: { label: 'Zapłać', ask: 'Zapłać składki ZUS' },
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
      action: { label: 'Pokaż auto', document: 'pojazd-transporter' },
      section: 'upcoming',
      icon: 'shield',
      tint: 'amber',
      title: 'Kończy się OC Transportera',
      subtitle: 'Polisa w Allianz',
      dueInDays: 16,
      detail: 'Auto jest w leasingu. Ubezpieczenie uzgodnij z leasingodawcą.',
      sources: [{ label: 'Rejestr pojazdów (UFG)', icon: 'db' }, { label: 'Dokument „Pojazd”', icon: 'cards', link: { document: 'pojazd-transporter' } }],
      documentId: 'pojazd-transporter',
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
      agentSummary: 'Urząd widzi w Twoim JPK inną kwotę faktury FV 114/2026 niż u sprzedawcy. Wystarczy wskazać właściwą kwotę i dołączyć fakturę, którą mam w Twoich plikach.',
      unreadByDefault: true,
    },
  ],
  registry: {
    taxOffice: 'Urząd Skarbowy Kraków-Podgórze', income: { year: 2025, amount: 186300 },
    spouse: { name: 'Agnieszka Wiśniewska', date: '22.08.2009', place: 'Kraków' },
    business: { name: 'Jan Wiśniewski Usługi Transportowe', nip: '6792841537', regon: '361570248', since: '02.03.2015', pkd: '49.41.Z, transport drogowy towarów' },
  },
  // Do przetargu na przewozy: wpis firmy i zaświadczenie z ZUS.
  extracts: [{ id: 'ceidg', daysAgo: 9 }, { id: 'zus', daysAgo: 9 }],
  heroCaseId: 'jan-vat',
  hints: [
    'Odpowiedz urzędowi w sprawie VAT. Wybierz „Nie wiem, muszę sprawdzić” i zobacz, co się stanie.',
    'Zapisz szkic, odśwież stronę i wróć.',
    'Zapytaj asystenta o składki ZUS.',
  ],
  assistantSuggestions: [
    'Odpowiedz urzędowi w sprawie VAT',
    'Czego chce ode mnie Urząd Skarbowy?',
    'Ile mam do zapłaty w ZUS?',
    'Kiedy kończy się OC Transportera?',
    'Zgubiłem portfel',
  ],
};
