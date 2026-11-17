import type { ServiceDef } from './types';

/** Kolejność grup w Usługach (bez „Dla Ciebie", która jest budowana z danych osoby). */
export const SERVICE_GROUPS: string[] = ['Ochrona danych', 'Sprawy urzędowe', 'Kierowcy', 'Zdrowie', 'Bezpieczeństwo'];

export const SERVICES: ServiceDef[] = [
  { id: 'zastrzez-pesel', group: 'Ochrona danych', title: 'Zastrzeż PESEL', icon: 'shield', tint: 'red', caseIds: [],
    description: 'Blokuje użycie Twojego numeru PESEL, na przykład przy zaciąganiu kredytu.' },
  { id: 'zastrzez-dokument', group: 'Ochrona danych', title: 'Zastrzeż dokument', icon: 'shield', tint: 'red', caseIds: [],
    description: 'Pozwala zgłosić utratę dokumentu, żeby nikt nie mógł się nim posłużyć.' },
  { id: 'bezpiecznie-w-sieci', group: 'Ochrona danych', title: 'Bezpiecznie w sieci', icon: 'shield', tint: 'violet', caseIds: [],
    description: 'Pomaga rozpoznać oszustwo w sieci i zgłosić podejrzaną wiadomość.' },
  { id: 'sprawdz-dowod', group: 'Ochrona danych', title: 'Sprawdź dowód', icon: 'scan', tint: 'blue', caseIds: [],
    description: 'Pozwala sprawdzić, czy pokazany Ci dowód osobisty jest ważny.' },
  { id: 'sprawdz-pesel', group: 'Ochrona danych', title: 'Sprawdź PESEL', icon: 'scan', tint: 'blue', caseIds: [],
    description: 'Pozwala sprawdzić, czy Twój numer PESEL jest zastrzeżony.' },

  { id: 'dowod-osobisty', group: 'Sprawy urzędowe', title: 'Dowód osobisty', icon: 'id', tint: 'violet', caseIds: ['ewa-dowod'],
    description: 'Wniosek o nowy dowód osobisty, na przykład gdy kończy się ważność obecnego.' },
  { id: 'paszport', group: 'Sprawy urzędowe', title: 'Paszport', icon: 'id', tint: 'blue', caseIds: [],
    description: 'Informacje o paszporcie i o stanie złożonego wniosku.' },
  { id: 'rodzina', group: 'Sprawy urzędowe', title: 'Rodzina', icon: 'fam', tint: 'green', caseIds: [],
    description: 'Sprawy rodzinne, na przykład wnioski o świadczenia na dzieci.' },
  { id: 'odpowiedz-na-pismo', group: 'Sprawy urzędowe', title: 'Odpowiedz na pismo', icon: 'mail', tint: 'violet', caseIds: ['marta-us', 'jan-vat'],
    description: 'Odpowiedź na pismo z urzędu otrzymane przez e-Doręczenia.' },
  { id: 'ksiegi-wieczyste', group: 'Sprawy urzędowe', title: 'Księgi wieczyste', icon: 'doc', tint: 'blue', caseIds: [],
    description: 'Podgląd księgi wieczystej nieruchomości.' },

  { id: 'punkty-karne', group: 'Kierowcy', title: 'Punkty karne', icon: 'car', tint: 'violet', caseIds: [],
    description: 'Liczba punktów karnych zapisanych w ewidencji kierowców.' },
  { id: 'mandaty', group: 'Kierowcy', title: 'Mandaty', icon: 'coin', tint: 'red', caseIds: ['kacper-mandat'],
    description: 'Podgląd mandatów wystawionych na Ciebie i ich zapłata.' },
  { id: 'sprawdz-oc', group: 'Kierowcy', title: 'Sprawdź OC', icon: 'shield', tint: 'blue', caseIds: [],
    description: 'Sprawdza, czy pojazd ma ważne ubezpieczenie OC.' },
  { id: 'mstluczka', group: 'Kierowcy', title: 'mStłuczka', icon: 'doc', tint: 'green', caseIds: [],
    description: 'Wspólne spisanie oświadczenia po drobnej stłuczce.' },

  { id: 'recepty', group: 'Zdrowie', title: 'Recepty', icon: 'doc', tint: 'green', caseIds: [],
    description: 'Recepty wystawione dla Ciebie i dla osób, które Cię upoważniły.' },
  { id: 'mojeikp', group: 'Zdrowie', title: 'mojeIKP', icon: 'doc', tint: 'blue', caseIds: [],
    description: 'Dostęp do Internetowego Konta Pacjenta.' },
  { id: 'zagrozenia-zdrowia-publicznego', group: 'Zdrowie', title: 'Zagrożenia zdrowia publicznego', icon: 'info', tint: 'red', caseIds: [],
    description: 'Komunikaty o zagrożeniach dla zdrowia publicznego.' },

  { id: 'poradnik-bezpieczenstwa', group: 'Bezpieczeństwo', title: 'Poradnik bezpieczeństwa', icon: 'info', tint: 'blue', caseIds: [],
    description: 'Wskazówki, jak się zachować w sytuacji zagrożenia.' },
  { id: 'szkolenia-obronne', group: 'Bezpieczeństwo', title: 'Szkolenia obronne', icon: 'shield', tint: 'violet', caseIds: [],
    description: 'Informacje o szkoleniach z zakresu obronności i zapisach na nie.' },
];
