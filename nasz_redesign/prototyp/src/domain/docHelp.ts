import type { DocKind, IconName, Tint } from './types';

/**
 * Pomoc do kółek pod dokumentem. Jedna treść dla arkusza i dla asystenta, żeby mówiły to samo.
 * Kroki według gov.pl (sprawdzone 26.11.2026): zawieszenie dowodu do 14 dni, unieważnienie zastrzega PESEL;
 * wtórnik prawa jazdy w 30 dni, bez ważnego dokumentu nie wolno prowadzić; dowodu rejestracyjnego nie trzeba wozić od 1.10.2018;
 * duplikat KDR w gminie za 17 zł (od 1.03.2026); sprzedaż auta zgłasza się w 30 dni, ubezpieczycielowi w 14;
 * mStłuczka tylko przy szkodach w autach zarejestrowanych w Polsce, dane z rejestrów, pieczęć Ministerstwa Cyfryzacji.
 */
export type DocAction = 'lost' | 'renew' | 'pesel' | 'crash' | 'sell';
export type HelpStep = { icon: IconName; tint: Tint; title: string; subtitle: string };
export interface DocHelp { title: string; steps: HelpStep[]; note?: string }

/** Podpisy kółek „Zgubiony?” i „Odnów” w rodzaju dokumentu. */
export const LOST_LABEL: Record<DocKind, string> = {
  mdowod: 'Zgubiony?', 'prawo-jazdy': 'Zgubione?', legitymacja: 'Zgubiona?', kdr: 'Zgubiona?', pojazd: 'Zgubiony?',
};
export const RENEW_LABEL: Record<DocKind, string> = {
  mdowod: 'Nowy dowód', 'prawo-jazdy': 'Wymiana', legitymacja: 'Przedłuż', kdr: 'Przedłuż', pojazd: '',
};

const LOST: Record<DocKind, DocHelp> = {
  mdowod: { title: 'Zgubiony dowód', steps: [
    { icon: 'lock', tint: 'amber', title: 'Zawieś dowód', subtitle: 'Gdy może się znaleźć. Na 14 dni, cofniesz w każdej chwili' },
    { icon: 'alert', tint: 'red', title: 'Unieważnij dowód', subtitle: 'Gdy na pewno przepadł. PESEL zastrzeże się sam' },
    { icon: 'id', tint: 'blue', title: 'Złóż wniosek o nowy', subtitle: 'W urzędzie gminy albo tutaj, w mObywatelu' },
  ] },
  'prawo-jazdy': { title: 'Zgubione prawo jazdy', steps: [
    { icon: 'doc', tint: 'blue', title: 'Złóż wniosek o wtórnik w ciągu 30 dni', subtitle: 'Przez internet z profilem zaufanym albo w wydziale komunikacji' },
    { icon: 'lock', tint: 'violet', title: 'Zgłoś utratę w dowolnym banku', subtitle: 'Dokument trafi do rejestru zastrzeżonych. Kradzież zgłoś też na policji' },
    { icon: 'alert', tint: 'amber', title: 'Do czasu wtórnika nie prowadź', subtitle: 'Potwierdzenie złożenia wniosku nie zastępuje prawa jazdy' },
  ] },
  legitymacja: { title: 'Zgubiona legitymacja', steps: [
    { icon: 'cap', tint: 'blue', title: 'Zgłoś to w dziekanacie', subtitle: 'Uczelnia unieważni starą legitymację i wyda duplikat' },
  ] },
  kdr: { title: 'Zgubiona Karta Dużej Rodziny', steps: [
    { icon: 'house', tint: 'blue', title: 'Zgłoś to w urzędzie gminy', subtitle: 'Wydadzą duplikat za 17 zł. Wniosek złożysz też przez Emp@tię' },
  ] },
  pojazd: { title: 'Zgubiony dowód rejestracyjny', steps: [
    { icon: 'check', tint: 'green', title: 'Możesz dalej jeździć', subtitle: 'Dowodu rejestracyjnego nie musisz wozić. Policja sprawdzi auto w CEPiK' },
    { icon: 'doc', tint: 'blue', title: 'Złóż wniosek o wtórnik', subtitle: 'Osobiście w wydziale komunikacji. Na czas czekania weź pozwolenie czasowe' },
  ] },
};

const RENEW: Partial<Record<DocKind, DocHelp>> = {
  mdowod: { title: 'Nowy dowód', steps: [
    { icon: 'id', tint: 'blue', title: 'Wniosek złożysz w mObywatelu', subtitle: 'W ciągu 30 dni oddasz odciski palców w wybranym urzędzie. Tam odbierzesz dowód' },
  ] },
  'prawo-jazdy': { title: 'Wymiana prawa jazdy', steps: [
    { icon: 'doc', tint: 'blue', title: 'Złóż wniosek o wymianę', subtitle: 'Online z profilem zaufanym, wtedy przyjdzie pocztą, albo w wydziale komunikacji' },
  ] },
  legitymacja: { title: 'Przedłużenie legitymacji', steps: [
    { icon: 'cap', tint: 'blue', title: 'Ważność przedłuża uczelnia', subtitle: 'Co semestr. Gdy mLegitymacja się nie odświeży, weź nowy kod z systemu uczelni' },
  ] },
  kdr: { title: 'Przedłużenie karty', steps: [
    { icon: 'fam', tint: 'blue', title: 'Karty dzieci przedłużysz w gminie', subtitle: 'Z zaświadczeniem lub oświadczeniem o nauce, najdłużej do 25 lat' },
  ] },
};

const SELL: DocHelp = { title: 'Sprzedaż pojazdu', steps: [
  { icon: 'doc', tint: 'blue', title: 'Zgłoś sprzedaż w ciągu 30 dni', subtitle: 'Na gov.pl z profilem zaufanym albo w wydziale komunikacji. Za spóźnienie grozi kara' },
  { icon: 'shield', tint: 'amber', title: 'Powiadom ubezpieczyciela w ciągu 14 dni', subtitle: 'OC przechodzi na kupującego' },
] };

const CRASH: DocHelp = { title: 'mStłuczka', steps: [
  { icon: 'qr', tint: 'blue', title: 'Wymieńcie się kodem', subtitle: 'Zeskanujcie kod QR albo przepiszcie kod liczbowy' },
  { icon: 'db', tint: 'teal', title: 'Dane wpiszą się same', subtitle: 'Kierowcy, auta i polisy OC z rejestrów państwowych' },
  { icon: 'doc', tint: 'violet', title: 'Oświadczenie trafi do obu aplikacji', subtitle: 'Z pieczęcią Ministerstwa Cyfryzacji, ważne jak papierowe' },
], note: 'Tylko gdy uszkodzone są same auta zarejestrowane w Polsce. Gdy ktoś jest ranny, dzwoń pod 112.' };

const PESEL: DocHelp = { title: 'Zastrzeż PESEL', steps: [
  { icon: 'userlock', tint: 'violet', title: 'Bank nie udzieli kredytu na zastrzeżony PESEL', subtitle: 'Cofniesz w każdej chwili, także na chwilę' },
] };

/** Treść pomocy dla kółka; `undefined`, gdy dokument tego kółka nie ma (pojazd nie ma „Odnów”). */
export function docHelp(kind: DocKind, action: DocAction): DocHelp | undefined {
  return action === 'lost' ? LOST[kind] : action === 'renew' ? RENEW[kind] : action === 'sell' ? SELL : action === 'crash' ? CRASH : PESEL;
}

/** Pytanie, z którym przycisk „Zapytaj asystenta” otwiera rozmowę; każde ma przygotowaną odpowiedź (test w scripted.test.ts). */
export function docQuestion(kind: DocKind, action: DocAction | 'discounts'): string {
  if (action === 'sell') return 'Jak zgłosić sprzedaż auta?';
  if (action === 'crash') return 'Jak spisać oświadczenie po stłuczce?';
  if (action === 'pesel') return 'Na czym polega zastrzeżenie PESEL?';
  if (action === 'discounts') return kind === 'kdr' ? 'Jakie mam zniżki z kartą?' : 'Jakie mam ulgi studenckie?';
  const what: Record<DocKind, string> = {
    mdowod: 'dowód', 'prawo-jazdy': 'prawo jazdy', legitymacja: 'legitymację', kdr: 'Kartę Dużej Rodziny', pojazd: 'dowód rejestracyjny',
  };
  if (action === 'lost') return `Co zrobić, gdy zgubię ${what[kind]}?`;
  return kind === 'mdowod' ? 'Jak wyrobić nowy dowód?' : kind === 'prawo-jazdy' ? 'Jak wymienić prawo jazdy?'
    : kind === 'kdr' ? 'Jak przedłużyć kartę dziecka?' : 'Jak przedłużyć legitymację?';
}

/** Ulgi studenckie z ustaw (o ulgowych przejazdach, Prawo o szkolnictwie wyższym, o muzeach). */
export const STUDENT_DISCOUNTS: HelpStep[] = [
  { icon: 'train', tint: 'blue', title: 'Przejazdy koleją', subtitle: 'Bilety 51% taniej, do ukończenia 26 lat' },
  { icon: 'car', tint: 'violet', title: 'Autobusy międzymiastowe', subtitle: 'Bilet miesięczny 51% taniej, do ukończenia 26 lat' },
  { icon: 'ticket', tint: 'teal', title: 'Komunikacja miejska', subtitle: 'Bilety 50% taniej, bez limitu wieku' },
  { icon: 'book', tint: 'green', title: 'Muzea państwowe', subtitle: 'Bilet ulgowy' },
];
