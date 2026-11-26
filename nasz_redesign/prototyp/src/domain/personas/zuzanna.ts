import type { Persona } from '../types';
import photo from '../../assets/osoby/zuzanna.jpg';
import { mDowod, mPrawoJazdy } from './shared';

const holder = 'Zuzanna Wójcik';

export const zuzanna: Persona = {
  id: 'zuzanna',
  firstName: 'Zuzanna',
  lastName: 'Wójcik',
  vocative: 'Zuzanno',
  gender: 'f',
  city: 'Poznań',
  age: 24,
  blurb: 'po pedagogice, za tydzień zaczyna pracę w przedszkolu',
  initials: 'ZW',
  photo,
  address: 'ul. Głogowska 51 m. 12, Poznań',
  contact: { email: 'zuzanna.wojcik@example.com', phone: '+48 600 500 248' },
  residence: [
    { label: 'Adres', value: 'ul. Głogowska 51 m. 12' },
    { label: 'Kod pocztowy i miejscowość', value: '60-736 Poznań' },
    { label: 'Gmina', value: 'Poznań' },
    { label: 'Powiat', value: 'Poznań' },
    { label: 'Województwo', value: 'wielkopolskie' },
    { label: 'Rodzaj pobytu', value: 'Stały' },
    { label: 'Zameldowanie od', value: '14.06.2002' },
  ],
  passports: [],
  documents: [
    mDowod({
      holder, firstName: 'Zuzanna', lastName: 'Wójcik', birthDate: '14.06.2002',
      pesel: '02261403846', number: 'MCEE 31877', validUntil: '19.07.2031',
      issued: '19.07.2021', father: 'Paweł', mother: 'Beata',
    }),
    mPrawoJazdy({
      holder, categories: 'B', validUntil: '05.09.2035', points: 0,
      number: '00112983554', blank: 'AL4471902', issued: '05.09.2020', authority: 'Prezydent Miasta Poznania', since: 'B: 05.09.2020',
    }),
  ],
  today: [
    {
      id: 'zuzanna-ulga',
      done: true,
      section: 'background',
      icon: 'coin',
      tint: 'green',
      title: 'Ulga dla młodych w PIT',
      subtitle: 'Do 26. urodzin nie zapłacisz podatku od pensji',
      sources: [{ label: 'Data urodzenia z Twojego mDowodu', icon: 'cards', link: { document: 'mdowod' } }],
    },
  ],
  inbox: [
    {
      id: 'zuzanna-przedszkole',
      from: 'Przedszkole nr 54 w Poznaniu',
      subject: 'Dokumenty przed rozpoczęciem pracy',
      datedDaysAgo: 2,
      receivedDaysAgo: 1,
      body: [
        'Pani Zuzanno, cieszymy się, że od {D+7} dołącza Pani do naszego zespołu.',
        'Przed dopuszczeniem do pracy z dziećmi prosimy o zaświadczenie z Krajowego Rejestru Karnego (art. 21 ustawy o przeciwdziałaniu zagrożeniom przestępczością na tle seksualnym). Wystarczy wersja elektroniczna.',
      ],
      caseId: 'zuzanna-krk',
      agentSummary: 'Przedszkole potrzebuje zaświadczenia o niekaralności przed pierwszym dniem pracy. Wniosek złożysz tutaj, bez wizyty w sądzie. Dane mam z mDowodu i rejestru PESEL.',
      unreadByDefault: true,
    },
    {
      id: 'zuzanna-krk-gotowe',
      from: 'Krajowy Rejestr Karny',
      subject: 'Zaświadczenie o niekaralności jest gotowe',
      datedDaysAgo: 0,
      receivedDaysAgo: 0,
      body: [
        'Zaświadczenie o niekaralności jest w załączniku jako plik PDF z podpisem elektronicznym. Wysłaliśmy je też na Twój adres e-mail.',
        'Prześlij plik pracodawcy. Sprawdzi zaświadczenie, skanując jego kod QR. Ma ono taką samą moc jak papierowe.',
      ],
      caseId: 'zuzanna-krk',
      afterCase: 'zuzanna-krk',
      afterCaseIf: { stepId: 'forma', optionId: 'elektroniczne' },
      attachment: 'zaswiadczenie-KRK-{rok}-0584221.pdf',
      unreadByDefault: true,
    },
  ],
  registry: { taxOffice: 'Urząd Skarbowy Poznań-Grunwald', income: { year: 2025, amount: 21600 } },
  heroCaseId: 'zuzanna-krk',
  hints: [
    'Złóż wniosek o zaświadczenie o niekaralności i zapłać 20 zł.',
    'Po wysłaniu pokaż w panelu, że zaświadczenie jest gotowe.',
    'Otwórz gotową sprawę albo pismo z KRK i pokaż zaświadczenie w PDF.',
  ],
  assistantSuggestions: [
    'Potrzebuję zaświadczenia o niekaralności',
    'Czy muszę iść do sądu po zaświadczenie?',
    'Ile kosztuje zaświadczenie o niekaralności?',
  ],
};
