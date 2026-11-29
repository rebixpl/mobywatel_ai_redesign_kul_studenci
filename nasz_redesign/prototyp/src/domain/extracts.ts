import { formatPLN } from '../lib/text';
import { optionTitle } from './cases/helpers';
import type { CaseDef, CaseState, Persona } from './types';

/**
 * Wyciągi i zaświadczenia z rejestrów (wzór: „Витяги” w Diia), zamawiane krótko: dane z rejestrów, opłata, PDF od razu.
 * Opłaty skarbowe i z cenników (sprawdzone 26.11.2026): zaświadczenie z urzędu gminy i skarbowe 17 zł, niezaleganie
 * w podatkach 21 zł, odpis skrócony aktu stanu cywilnego 22 zł, odpis zwykły KW przez internet 20 zł; ZUS i CEIDG bez opłat.
 * Uproszczenie: wydanie od ręki i treść PDF to wzór; prawdziwe zaświadczenia wydają systemy urzędów (US do 7 dni).
 */
export interface PdfSection { title: string; rows?: [string, string][]; text?: string; boxed?: boolean }
/** Strona PDF: nagłówek urzędu (dwie kolumny), tytuł, numer, sekcje i stopka z datą wydania. */
export interface PdfDoc { file: string; issuer: [string, string]; title: string; number: string; sections: PdfSection[]; /** Gdzie wydano, z przyimkiem („w Krakowie”). */ place: string; note: string }

export interface ExtractDef {
  id: string; title: string; authority: string; fee: number;
  /** Do czego się przydaje (lista w Usługach, ekran zamawiania). */
  use: string;
  /** Słowa (po `normalize`), po których asystent rozpoznaje ten wyciąg. */
  words: string[];
  available: (p: Persona) => boolean;
  pdf: (p: Persona, issued: Date) => PdfDoc;
}

const IN: Record<string, string> = { Warszawa: 'Warszawie', Kraków: 'Krakowie', Lublin: 'Lublinie', Gdańsk: 'Gdańsku', Poznań: 'Poznaniu', Wrocław: 'Wrocławiu' };
const inCity = (p: Persona) => `w ${IN[p.city] ?? p.city}`;
const field = (p: Persona, label: string) => p.documents.find((d) => d.kind === 'mdowod')?.fields.find((f) => f.label === label)?.value ?? '–';
const res = (p: Persona, label: string) => p.residence.find((f) => f.label === label)?.value ?? '–';
const fullName = (p: Persona) => `${p.firstName} ${p.lastName}`;
const adult = (p: Persona) => p.age >= 18;
// Numer pisma: stały dla osoby i wyciągu, żeby PDF nie zmieniał się przy każdym otwarciu.
const num = (p: Persona, prefix: string, year: number) => `${prefix}/${year}/${String(([...p.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 900000) + 100000)}`;
const who = (p: Persona): [string, string][] => [['Imię i nazwisko', fullName(p)], ['PESEL', field(p, 'PESEL')], ['Data urodzenia', field(p, 'Data urodzenia')]];
const file = (slug: string, n: string) => `${slug}-${n.replace(/\//gu, '-')}.pdf`;
const SIGNED = 'Dokument elektroniczny opatrzony kwalifikowaną pieczęcią elektroniczną.';

export const EXTRACTS: ExtractDef[] = [
  {
    id: 'zameldowanie', title: 'Zaświadczenie o zameldowaniu', authority: 'Urząd gminy', fee: 17,
    use: 'Potwierdza adres zameldowania, np. dla banku, szkoły albo pracodawcy.',
    words: ['zameldowan', 'meldunk', 'meldunek'],
    available: () => true,
    pdf: (p, d) => {
      const n = num(p, 'ZM', d.getFullYear());
      return { file: file('zameldowanie', n), issuer: ['Rzeczpospolita Polska', `Gmina ${res(p, 'Gmina')}`], title: 'Zaświadczenie o zameldowaniu na pobyt stały', number: n, place: inCity(p), note: SIGNED,
        sections: [
          { title: '1. Dane osoby', rows: who(p) },
          { title: '2. Adres zameldowania', rows: [['Adres', res(p, 'Adres')], ['Kod i miejscowość', res(p, 'Kod pocztowy i miejscowość')], ['Zameldowanie od', res(p, 'Zameldowanie od')]] },
          { title: '3. Treść', text: 'Osoba jest zameldowana na pobyt stały pod wskazanym adresem. Zaświadczenie wydano na podstawie danych z rejestru PESEL.', boxed: true },
        ] };
    },
  },
  {
    id: 'akt-urodzenia', title: 'Odpis skrócony aktu urodzenia', authority: 'Urząd Stanu Cywilnego', fee: 22,
    use: 'Np. do ślubu, spraw spadkowych albo za granicą.',
    words: ['akt urodzenia', 'aktu urodzenia', 'akcie urodzenia'],
    available: () => true,
    pdf: (p, d) => {
      const birth = field(p, 'Data urodzenia');
      const n = `${birth.slice(-4)}/AU/${num(p, 'USC', d.getFullYear()).slice(-6)}`;
      return { file: file('odpis-aktu-urodzenia', n), issuer: ['Rzeczpospolita Polska', `Kierownik Urzędu Stanu Cywilnego ${inCity(p)}`], title: 'Odpis skrócony aktu urodzenia', number: n, place: inCity(p), note: SIGNED,
        sections: [
          { title: '1. Dane dziecka', rows: [['Nazwisko', p.lastName], ['Imię (imiona)', p.firstName], ['Płeć', p.gender === 'f' ? 'kobieta' : 'mężczyzna'], ['Data urodzenia', birth], ['Miejsce urodzenia', p.city], ['PESEL', field(p, 'PESEL')]] },
          { title: '2. Dane rodziców', rows: [['Imię ojca', field(p, 'Imię ojca')], ['Imię matki', field(p, 'Imię matki')]] },
        ] };
    },
  },
  {
    id: 'akt-malzenstwa', title: 'Odpis skrócony aktu małżeństwa', authority: 'Urząd Stanu Cywilnego', fee: 22,
    use: 'Np. do zmiany nazwiska w dokumentach albo spraw majątkowych.',
    words: ['akt malzenstwa', 'aktu malzenstwa', 'akcie malzenstwa'],
    available: (p) => Boolean(p.registry?.spouse),
    pdf: (p, d) => {
      const s = p.registry!.spouse!;
      const n = `${s.date.slice(-4)}/AM/${num(p, 'USC', d.getFullYear()).slice(-6)}`;
      return { file: file('odpis-aktu-malzenstwa', n), issuer: ['Rzeczpospolita Polska', `Kierownik Urzędu Stanu Cywilnego w ${IN[s.place] ?? s.place}`], title: 'Odpis skrócony aktu małżeństwa', number: n, place: inCity(p), note: SIGNED,
        sections: [
          { title: '1. Małżonkowie', rows: [[p.gender === 'f' ? 'Żona' : 'Mąż', fullName(p)], [p.gender === 'f' ? 'Mąż' : 'Żona', s.name]] },
          { title: '2. Zawarcie małżeństwa', rows: [['Data', s.date], ['Miejsce', s.place]] },
        ] };
    },
  },
  {
    id: 'dochody', title: 'Zaświadczenie o dochodach', authority: 'Urząd skarbowy', fee: 17,
    use: 'Do kredytu, stypendium albo zasiłku.',
    words: ['o dochodach', 'o dochodzie', 'zaswiadczenie o dochod', 'zaswiadczenia o dochod', 'wysokosci dochodu'],
    available: (p) => Boolean(p.registry?.income),
    pdf: (p, d) => {
      const { year, amount } = p.registry!.income!;
      const n = num(p, 'ZD', d.getFullYear());
      return { file: file('zaswiadczenie-o-dochodach', n), issuer: ['Krajowa Administracja Skarbowa', `Naczelnik: ${p.registry!.taxOffice ?? 'Urząd Skarbowy'}`], title: 'Zaświadczenie o wysokości dochodu', number: n, place: inCity(p), note: SIGNED,
        sections: [
          { title: '1. Podatnik', rows: [['Imię i nazwisko', fullName(p)], ['PESEL', field(p, 'PESEL')], ['Adres', p.address]] },
          { title: `2. Dochód za ${year} r.`, rows: [['Dochód', formatPLN(amount, { decimals: true })], ['Podatek należny', formatPLN(Math.round(amount * 0.09), { decimals: true })]] },
          { title: '3. Podstawa', text: `Zaświadczenie wydano na podstawie zeznania podatkowego za ${year} r. złożonego w urzędzie skarbowym.` },
        ] };
    },
  },
  {
    id: 'niezaleganie-podatki', title: 'Zaświadczenie o niezaleganiu w podatkach', authority: 'Urząd skarbowy', fee: 21,
    use: 'Do przetargu, dotacji albo koncesji.',
    words: ['niezalegan', 'zaleglosci podatk', 'nie zalegam'],
    available: adult,
    pdf: (p, d) => {
      const n = num(p, 'ZN', d.getFullYear());
      return { file: file('niezaleganie-w-podatkach', n), issuer: ['Krajowa Administracja Skarbowa', `Naczelnik: ${p.registry?.taxOffice ?? 'Urząd Skarbowy'}`], title: 'Zaświadczenie o niezaleganiu w podatkach', number: n, place: inCity(p), note: SIGNED,
        sections: [
          { title: '1. Podatnik', rows: [['Imię i nazwisko', fullName(p)], ['PESEL', field(p, 'PESEL')], ...(p.registry?.business ? [['NIP', p.registry.business.nip] as [string, string]] : [])] },
          { title: '2. Treść', text: 'Podatnik nie ma zaległości podatkowych wobec urzędu skarbowego.', boxed: true },
        ] };
    },
  },
  {
    id: 'zus', title: 'Zaświadczenie o niezaleganiu w ZUS', authority: 'Zakład Ubezpieczeń Społecznych', fee: 0,
    use: 'Dla firmy: do przetargu, kredytu albo kontrahenta.',
    words: ['zus o niezalegan', 'niezaleganiu w zus', 'zaswiadczenie z zus', 'zaswiadczenia z zus', 'niezalegan w skladk', 'niezaleganiu w oplacaniu skladek'],
    // Zaświadczenie dostaje płatnik składek, czyli tu osoba z firmą.
    available: (p) => Boolean(p.registry?.business),
    pdf: (p, d) => {
      const b = p.registry!.business!;
      const n = num(p, 'ZUS', d.getFullYear());
      return { file: file('zus-niezaleganie', n), issuer: ['Zakład Ubezpieczeń Społecznych', `Oddział ${inCity(p)}`], title: 'Zaświadczenie o niezaleganiu w opłacaniu składek', number: n, place: inCity(p), note: SIGNED,
        sections: [
          { title: '1. Płatnik składek', rows: [['Imię i nazwisko', fullName(p)], ['Firma', b.name], ['NIP', b.nip]] },
          { title: '2. Treść', text: 'Płatnik nie ma zaległości ze składek na ubezpieczenia społeczne, zdrowotne, Fundusz Pracy i Fundusz Solidarnościowy.', boxed: true },
        ] };
    },
  },
  {
    id: 'ksiega-wieczysta', title: 'Odpis z księgi wieczystej', authority: 'Sąd rejonowy, wydział ksiąg wieczystych', fee: 20,
    use: 'Kto jest właścicielem i czy jest hipoteka. Do sprzedaży albo kredytu.',
    words: ['ksiega wieczyst', 'ksiegi wieczyst', 'ksiege wieczyst', 'ksiedze wieczyst', 'hipotek'],
    available: (p) => Boolean(p.registry?.property),
    pdf: (p) => {
      const k = p.registry!.property!;
      return { file: file('odpis-kw', k.kw), issuer: ['Ministerstwo Sprawiedliwości', 'Centralna Informacja Ksiąg Wieczystych'], title: 'Odpis zwykły księgi wieczystej', number: k.kw, place: inCity(p),
        note: 'Wydruk z systemu ksiąg wieczystych ma moc dokumentu wydanego przez sąd.',
        sections: [
          { title: 'Dział I. Oznaczenie nieruchomości', rows: [['Położenie', k.address], ['Obszar', k.area], ['Sposób korzystania', k.use]] },
          { title: 'Dział II. Własność', rows: [['Właściciele', k.owners]] },
          { title: 'Dział III. Prawa i roszczenia', text: 'Brak wpisów.' },
          { title: 'Dział IV. Hipoteka', text: k.mortgage ?? 'Brak wpisów.' },
        ] };
    },
  },
  {
    id: 'ceidg', title: 'Wyciąg z CEIDG', authority: 'Centralna Ewidencja i Informacja o Działalności Gospodarczej', fee: 0,
    use: 'Potwierdza wpis firmy, np. dla kontrahenta albo banku.',
    words: ['ceidg', 'wpis firmy', 'wpisu firmy'],
    available: (p) => Boolean(p.registry?.business),
    pdf: (p, d) => {
      const b = p.registry!.business!;
      const n = num(p, 'CEIDG', d.getFullYear());
      return { file: file('wyciag-ceidg', n), issuer: ['Rzeczpospolita Polska', 'Minister Rozwoju i Technologii'], title: 'Wydruk wpisu z CEIDG', number: n, place: 'w Warszawie',
        note: 'Wydruk z CEIDG ma moc dokumentu urzędowego.',
        sections: [
          { title: '1. Przedsiębiorca', rows: [['Imię i nazwisko', fullName(p)], ['Firma', b.name], ['NIP', b.nip], ['REGON', b.regon]] },
          { title: '2. Działalność', rows: [['Adres', p.address], ['Data rozpoczęcia', b.since], ['Rodzaj (PKD)', b.pkd], ['Status', 'aktywny']] },
        ] };
    },
  },
];

export const extractDef = (id: string) => EXTRACTS.find((e) => e.id === id);
export const feeText = (fee: number) => (fee ? formatPLN(fee) : 'bezpłatnie');

/** Wydane wyciągi osoby: sprzed pokazu (dane osoby) i zamówione w aplikacji (stan), najnowszy pierwszy. */
export function issuedExtracts(p: Persona, ordered: Record<string, string>, now: Date): { def: ExtractDef; at: Date }[] {
  const at = new Map<string, Date>((p.extracts ?? []).map((e) => [e.id, new Date(now.getTime() - e.daysAgo * 86_400_000)]));
  for (const [id, iso] of Object.entries(ordered)) at.set(id, new Date(iso));
  return [...at].flatMap(([id, d]) => { const def = extractDef(id); return def ? [{ def, at: d }] : []; })
    .sort((a, b) => b.at.getTime() - a.at.getTime());
}

/** Zaświadczenie z KRK ze sprawy (dane z mDowodu, cel z odpowiedzi). */
export function krkPdf(p: Persona, def: CaseDef, s: CaseState, fileName: string): PdfDoc {
  const cel = def.steps.find((x) => x.id === 'cel');
  const number = fileName.replace(/^zaswiadczenie-|\.pdf$/gu, '').replace(/-/gu, '/');
  // Uproszczenie: nazwisko rodowe = obecne nazwisko (tak jest u Zuzanny); inna osoba potrzebowałaby go w danych.
  return {
    file: fileName, issuer: ['Rzeczpospolita Polska · Ministerstwo Sprawiedliwości', 'Biuro Informacyjne Krajowego Rejestru Karnego'],
    title: 'Informacja o osobie z Krajowego Rejestru Karnego', number, place: 'w Warszawie',
    note: `${SIGNED} Pracodawca sprawdzi go, skanując kod QR.`,
    sections: [
      { title: '1. Dane osoby, której dotyczy informacja', rows: [['Nazwisko', p.lastName], ['Nazwisko rodowe', p.lastName], ['Imię (imiona)', p.firstName],
        ['Imię ojca', field(p, 'Imię ojca')], ['Imię matki', field(p, 'Imię matki')], ['Data urodzenia', field(p, 'Data urodzenia')], ['PESEL', field(p, 'PESEL')]] },
      { title: '2. Cel uzyskania informacji', text: cel?.kind === 'choice' ? optionTitle(cel, s.answers) : '–' },
      { title: '3. Treść informacji', text: 'Osoba o podanych danych nie figuruje w kartotece karnej Krajowego Rejestru Karnego.', boxed: true },
    ],
  };
}
