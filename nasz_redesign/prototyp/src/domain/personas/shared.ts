import type { DocShortcut, DocumentDef, Field, Tone, VehicleEvent } from '../types';

/** Wspólne skróty i budowanie dokumentów, żeby cztery osoby miały ten sam układ danych. */

export const ID_SHORTCUTS: DocShortcut[] = [
  { icon: 'lock', label: 'Zastrzeż dokument', serviceId: 'zastrzez-dokument' },
  { icon: 'id', label: 'Nowy dowód', serviceId: 'dowod-osobisty' },
  { icon: 'usercheck', label: 'Sprawdź PESEL', serviceId: 'sprawdz-pesel' },
];

export const DRIVER_SHORTCUTS: DocShortcut[] = [
  { icon: 'gauge', label: 'Punkty karne', serviceId: 'punkty-karne' },
  { icon: 'coin', label: 'Mandaty', serviceId: 'mandaty' },
  { icon: 'crash', label: 'mStłuczka', serviceId: 'mstluczka' },
];

/** „Historia pojazdu” jest skrótem ekranu pojazdu (otwiera historię tego auta), więc nie ma jej tu. */
export const VEHICLE_SHORTCUTS: DocShortcut[] = [
  { icon: 'shield', label: 'Sprawdź OC', serviceId: 'sprawdz-oc' },
  { icon: 'crash', label: 'mStłuczka', serviceId: 'mstluczka' },
];

interface VehicleInput {
  /** `title`: przy kilku autach nazwa karty, żeby dało się je odróżnić w stosie */
  id?: string; title?: string; photo?: string; holder: string; status: { tone: Tone; text: string };
  model: string; plate: string; type: string;
  insurer: string; policy: string; ocUntil: string;
  inspectionUntil: string; odometer: string;
  regDoc: string; regIssued: string; regAuthority: string;
  vin: string; year: string; color: string; engine: string; fuel: string;
  owners: number; events: VehicleEvent[];
}

/** Pojazd jak w „Moich pojazdach” w aplikacji: badanie, ubezpieczenie, dowód rejestracyjny, dane z CEPiK. */
export function mPojazd(i: VehicleInput): DocumentDef {
  const g = (group: string, fields: [string, string][]): Field[] => fields.map(([label, value]) => ({ label, value, group }));
  return {
    id: i.id ?? 'pojazd', kind: 'pojazd', photo: i.photo, title: i.title ?? 'Pojazd', holder: i.holder, status: i.status,
    fields: [
      { label: 'Marka i model', value: i.model },
      { label: 'Numer rejestracyjny', value: i.plate },
      { label: 'Rodzaj pojazdu', value: i.type },
      ...g('Badanie techniczne', [['Badanie techniczne do', i.inspectionUntil], ['Ostatni stan licznika', i.odometer]]),
      ...g('Ubezpieczenie OC', [['Ubezpieczyciel', i.insurer], ['Numer polisy', i.policy], ['OC ważne do', i.ocUntil]]),
      ...g('Dowód rejestracyjny', [['Seria i numer', i.regDoc], ['Data wydania', i.regIssued], ['Organ wydający', i.regAuthority]]),
      ...g('Dane pojazdu', [['Numer VIN', i.vin], ['Rok produkcji', i.year], ['Kolor', i.color], ['Silnik', i.engine], ['Paliwo', i.fuel]]),
    ],
    shortcuts: VEHICLE_SHORTCUTS,
    relatedCaseIds: [],
    history: { owners: i.owners, events: i.events },
  };
}

interface MDowodInput {
  holder: string; firstName: string; lastName: string; birthDate: string;
  pesel: string; number: string; validUntil: string;
  /** Jak w szczegółach mDowodu w aplikacji: data wydania i imiona rodziców. */
  issued: string; father: string; mother: string;
  status?: { tone: Tone; text: string }; relatedCaseIds?: string[];
}

export function mDowod(i: MDowodInput): DocumentDef {
  return {
    id: 'mdowod',
    kind: 'mdowod',
    title: 'mDowód',
    holder: i.holder,
    status: i.status ?? { tone: 'ok', text: `Ważny do ${i.validUntil}` },
    fields: [
      { label: 'Imię', value: i.firstName },
      { label: 'Nazwisko', value: i.lastName },
      { label: 'Obywatelstwo', value: 'POLSKIE' },
      { label: 'Data urodzenia', value: i.birthDate },
      { label: 'PESEL', value: i.pesel, sensitive: true },
      { label: 'Seria i numer dowodu', value: i.number, sensitive: true },
      { label: 'Dowód ważny do', value: i.validUntil },
      { label: 'Data wydania', value: i.issued },
      { label: 'Imię ojca', value: i.father },
      { label: 'Imię matki', value: i.mother },
    ],
    shortcuts: ID_SHORTCUTS,
    relatedCaseIds: i.relatedCaseIds ?? [],
  };
}

interface DrivingInput {
  holder: string; categories: string; validUntil: string; points: number;
  /** Jak w „Danych prawa jazdy” w aplikacji: numer prawa jazdy, numer blankietu, data wydania, organ i daty uprawnień. */
  number: string; blank: string; issued: string; authority: string; since: string;
  extra?: Field[]; status?: { tone: Tone; text: string }; relatedCaseIds?: string[];
}

/** Punkty karne z prawa jazdy i limit: w okresie próbnym 20, potem 24 (jedna reguła dla asystenta i usługi). */
export function penaltyPoints(licence: DocumentDef): { points: number; max: number; probation: boolean } {
  const value = (label: string) => licence.fields.find((f) => f.label === label)?.value;
  const probation = Boolean(value('Okres próbny do'));
  return { points: Number(value('Punkty karne') ?? 0), max: probation ? 20 : 24, probation };
}

export function mPrawoJazdy(i: DrivingInput): DocumentDef {
  return {
    id: 'prawo-jazdy',
    kind: 'prawo-jazdy',
    title: 'mPrawo jazdy',
    holder: i.holder,
    status: i.status ?? { tone: 'ok', text: i.validUntil === 'bezterminowo' ? 'Ważne bezterminowo' : `Ważne do ${i.validUntil}` },
    fields: [
      { label: 'Kategorie', value: i.categories },
      { label: 'Ważne do', value: i.validUntil },
      { label: 'Numer prawa jazdy', value: i.number },
      { label: 'Numer blankietu', value: i.blank },
      { label: 'Data wydania', value: i.issued },
      { label: 'Organ wydający', value: i.authority },
      { label: 'Uprawnienia od', value: i.since },
      ...(i.extra ?? []),
      { label: 'Punkty karne', value: String(i.points) },
    ],
    shortcuts: DRIVER_SHORTCUTS,
    relatedCaseIds: i.relatedCaseIds ?? [],
  };
}
