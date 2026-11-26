import type { Persona, ServiceDef } from './types';

/** Kolor ikony = grupa (fiolet ochrona danych, niebieski urzędowe, bursztyn kierowcy, zieleń zdrowie,
 * morski bezpieczeństwo); czerwień tylko dla alarmu. */
/** Kolejność grup w Usługach (bez „Dla Ciebie", która jest budowana z danych osoby). */
export const SERVICE_GROUPS: string[] = ['Ochrona danych', 'Sprawy urzędowe', 'Kierowcy', 'Zdrowie', 'Bezpieczeństwo'];

export const SERVICES: ServiceDef[] = [
  { id: 'zastrzez-pesel', group: 'Ochrona danych', title: 'Zastrzeż PESEL', icon: 'userlock', tint: 'violet', caseIds: [],
    description: 'Blokuje użycie Twojego numeru PESEL, na przykład przy zaciąganiu kredytu.' },
  { id: 'zastrzez-dokument', group: 'Ochrona danych', title: 'Zastrzeż dokument', icon: 'lock', tint: 'violet', caseIds: [],
    description: 'Pozwala zgłosić utratę dokumentu, żeby nikt nie mógł się nim posłużyć.' },
  { id: 'bezpiecznie-w-sieci', group: 'Ochrona danych', title: 'Bezpiecznie w sieci', icon: 'globe', tint: 'violet', caseIds: [],
    description: 'Pomaga rozpoznać oszustwo w sieci i zgłosić podejrzaną wiadomość.' },
  { id: 'sprawdz-dowod', group: 'Ochrona danych', title: 'Sprawdź dowód', icon: 'scan', tint: 'violet', caseIds: [],
    description: 'Pozwala sprawdzić, czy pokazany Ci dowód osobisty jest ważny.' },
  { id: 'sprawdz-pesel', group: 'Ochrona danych', title: 'Sprawdź PESEL', icon: 'usercheck', tint: 'violet', caseIds: [],
    description: 'Pozwala sprawdzić, czy Twój numer PESEL jest zastrzeżony.' },

  { id: 'dowod-osobisty', group: 'Sprawy urzędowe', title: 'Dowód osobisty', icon: 'id', tint: 'blue', caseIds: ['ewa-dowod'],
    description: 'Wniosek o nowy dowód osobisty, na przykład gdy kończy się ważność obecnego.' },
  { id: 'paszport', group: 'Sprawy urzędowe', title: 'Paszport', icon: 'passport', tint: 'blue', caseIds: [],
    description: 'Informacje o paszporcie i o stanie złożonego wniosku.' },
  { id: 'rodzina', group: 'Sprawy urzędowe', title: 'Rodzina', icon: 'fam', tint: 'blue', caseIds: [],
    description: 'Zgłoszenie urodzenia dziecka i inne sprawy rodzinne.' },
  // W kategorii Rodzina (Usługi → Załatw sprawę → Rodzina), nie na liście Usług.
  { id: 'zglos-urodzenie', group: 'Rodzina', title: 'Zgłoś urodzenie dziecka', icon: 'stroller', tint: 'blue', caseIds: [],
    description: 'Zgłoszenie urodzenia w aplikacji: dziecko dostaje PESEL i zameldowanie, a Ty bezpłatny odpis aktu urodzenia.' },
  { id: 'odpowiedz-na-pismo', group: 'Sprawy urzędowe', title: 'Odpowiedz na pismo', icon: 'mail', tint: 'blue', caseIds: ['marta-us', 'jan-vat'],
    description: 'Odpowiedź na pismo z urzędu otrzymane przez e-Doręczenia.' },
  { id: 'wyciagi', group: 'Sprawy urzędowe', title: 'Wyciągi', icon: 'extract', tint: 'blue', caseIds: [],
    description: 'Zaświadczenia i odpisy z rejestrów jako PDF: od ręki, bez wizyty w urzędzie. Tu są też gotowe.' },
  { id: 'zaswiadczenie-krk', group: 'Sprawy urzędowe', title: 'Zaświadczenie o niekaralności', icon: 'doc', tint: 'blue', caseIds: ['zuzanna-krk'],
    description: 'Zaświadczenie z Krajowego Rejestru Karnego bez wizyty w sądzie: jako PDF w aplikacji i na e-mail.' },
  { id: 'ksiegi-wieczyste', group: 'Sprawy urzędowe', title: 'Księgi wieczyste', icon: 'house', tint: 'blue', caseIds: [],
    description: 'Podgląd księgi wieczystej nieruchomości.' },

  { id: 'punkty-karne', group: 'Kierowcy', title: 'Punkty karne', icon: 'gauge', tint: 'amber', caseIds: [],
    description: 'Liczba punktów karnych zapisanych w ewidencji kierowców.' },
  { id: 'mandaty', group: 'Kierowcy', title: 'Mandaty', icon: 'coin', tint: 'amber', caseIds: ['kacper-mandat'],
    description: 'Podgląd mandatów wystawionych na Ciebie i ich zapłata.' },
  { id: 'prawo-jazdy-pkk', group: 'Kierowcy', title: 'Profil kandydata na kierowcę', icon: 'wheel', tint: 'amber', caseIds: ['bartek-pkk'],
    description: 'Wniosek o numer profilu, z którym zapiszesz się na kurs prawa jazdy.' },
  { id: 'historia-pojazdu', group: 'Kierowcy', title: 'Historia pojazdu', icon: 'history', tint: 'amber', caseIds: [],
    description: 'Zdarzenia z rejestru pojazdów: badania, odczyty licznika, zmiany właściciela.' },
  { id: 'sprawdz-oc', group: 'Kierowcy', title: 'Sprawdź OC', icon: 'shield', tint: 'amber', caseIds: [],
    description: 'Sprawdza, czy pojazd ma ważne ubezpieczenie OC.' },
  { id: 'mstluczka', group: 'Kierowcy', title: 'mStłuczka', icon: 'crash', tint: 'amber', caseIds: [],
    description: 'Wspólne spisanie oświadczenia po drobnej stłuczce.' },

  { id: 'recepty', group: 'Zdrowie', title: 'Recepty', icon: 'pill', tint: 'green', caseIds: [],
    description: 'Recepty wystawione dla Ciebie i dla osób, które Cię upoważniły.' },
  { id: 'mojeikp', group: 'Zdrowie', title: 'mojeIKP', icon: 'heart', tint: 'green', caseIds: [],
    description: 'Dostęp do Internetowego Konta Pacjenta.' },
  { id: 'zagrozenia-zdrowia-publicznego', group: 'Zdrowie', title: 'Zagrożenia zdrowia publicznego', icon: 'alert', tint: 'red', caseIds: [],
    description: 'Komunikaty o zagrożeniach dla zdrowia publicznego.' },

  { id: 'poradnik-bezpieczenstwa', group: 'Bezpieczeństwo', title: 'Poradnik bezpieczeństwa', icon: 'book', tint: 'teal', caseIds: [],
    description: 'Wskazówki, jak się zachować w sytuacji zagrożenia.' },
  { id: 'szkolenia-obronne', group: 'Bezpieczeństwo', title: 'Szkolenia obronne', icon: 'flag', tint: 'teal', caseIds: [],
    description: 'Informacje o szkoleniach z zakresu obronności i zapisach na nie.' },
];

/** Usługi z własnym ekranem (ServiceScreen); pozostałe mówią „Ta usługa jest teraz niedostępna”. */
const OWN_SCREEN = ['wyciagi', 'rodzina', 'historia-pojazdu', 'punkty-karne', 'sprawdz-oc', 'zastrzez-pesel', 'zastrzez-dokument', 'mstluczka'];

/** Usługa prowadzi dokądś: ma własny ekran albo sprawę tej osoby. Kółka pod dokumentem są tylko dla takich usług. */
export function serviceWorks(serviceId: string, persona: Persona): boolean {
  return OWN_SCREEN.includes(serviceId) || Boolean(SERVICES.find((s) => s.id === serviceId)?.caseIds.includes(persona.heroCaseId));
}
