import { CASES } from '../domain/cases';
import { EXTRACTS } from '../domain/extracts';
import { normalize } from '../lib/text';
import { guideCaseId } from './guide';
import type { DocKind, Persona, TodayItem } from '../domain/types';
import type { AssistantInput } from './types';

export type RuleId =
  | 'case-start' | 'case-what' | 'case-ignore' | 'case-how' | 'points' | 'oc' | 'inspection' | 'id-valid'
  | 'service' | 'krk' | 'extract' | 'age' | 'student' | 'student-discounts' | 'renew' | 'sell' | 'crash' | 'pesel' | 'kdr-valid' | 'kdr-extend' | 'kdr-discounts' | 'qr' | 'zus-pay' | 'zus' | 'lost' | 'sms' | 'hello' | 'fallback';

/**
 * Słowo kluczowe w tekście po `normalize`. Krótkie słowa („oc", „sms", „zus") tylko jako
 * całe słowa, żeby „oc" nie łapało „pomocy" ani „docieplenia". Dłuższe jako fragment.
 */
export function hasKeyword(text: string, keyword: string): boolean {
  if (keyword.length >= 4) return text.includes(keyword);
  return new RegExp(`(^|[^a-z0-9])${keyword}($|[^a-z0-9])`).test(text);
}

/** Cała wiadomość jest powitaniem; „hej, zapłać mandat” ma własną intencję. */
export function isGreeting(text: string): boolean {
  const words = normalize(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return /^(?:siema|siemka|siemanko|czesc|hej(?:ka)?|witam|dzien dobry|dobry wieczor|hi|hey|hello|good morning|привіт|вітаю|добрий день)$/.test(words);
}

export function asksIdentity(text: string): boolean {
  return /(?:kim jestes|jakim (?:modelem|asystentem) jestes|z jakiego modelu (?:korzystasz|uzywasz)|jakiego modelu uzywasz|who are you|what model are you|which model do you use|хто ти|яка ти модель|яку модель ти використовуєш)/u.test(normalize(text));
}

export function asksCapabilities(text: string): boolean {
  const words = normalize(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return /^(?:(?:hej|siema|a|ok) )?(?:co (?:ty )?(?:mozesz|potrafisz|umiesz)(?: (?:dla mnie )?(?:z\p{L}{3,7}|robic))(?: dla mnie)?|co (?:ty )?(?:mozesz|potrafisz|umiesz)|(?:jak|w czym) mozesz (?:mi )?pomoc|(?:jakie (?:sa|masz) )?(?:twoje )?(?:funkcje|mozliwosci)|what can you do(?: for me)?|how can you help(?: me)?|що ти (?:вмієш|можеш)(?: зробити)?|чим (?:ти )?можеш (?:мені )?допомогти)$/u.test(words);
}

export function wantsBulletList(text: string): boolean {
  const words = normalize(text);
  return /\bw (?:punktach|podpunktach)\b/.test(words) && !/\bkarn/.test(words);
}

const any = (text: string, keywords: string[]) => keywords.some((k) => hasKeyword(text, k));

/** Składki ZUS z „Dziś" (ma je tylko Jan). */
export function zusItem(persona: Persona): TodayItem | undefined {
  return persona.today.find((i) => i.amount !== undefined && normalize(i.title).includes('skladki zus'));
}

/** Pytania podpowiadane w asystencie otwartym z dokumentu; każde ma przygotowaną odpowiedź (test w scripted.test.ts). */
export const DOC_SUGGESTIONS: Record<DocKind, string[]> = {
  mdowod: ['Do kiedy jest ważny mój dowód?', 'Co zrobić, gdy zgubię dowód?'],
  'prawo-jazdy': ['Ile mam punktów karnych?', 'Co zrobić, gdy zgubię prawo jazdy?'],
  pojazd: ['Kiedy kończy się OC?', 'Kiedy mam badanie techniczne?'],
  legitymacja: ['Do kiedy jest ważna legitymacja?', 'Co zrobić, gdy zgubię legitymację?'],
  kdr: ['Do kiedy jest ważna karta?', 'Jak przedłużyć kartę dziecka?', 'Jakie mam zniżki z kartą?'],
};

/** Dokument, o który chodzi: z ekranu, z którego otwarto asystenta, albo z nazwy w treści („dowód rejestracyjny” przed „dowodem”). */
const DOC_WORDS: [DocKind, string[]][] = [
  ['pojazd', ['rejestracyjn']],
  ['prawo-jazdy', ['prawo jazdy', 'prawa jazdy', 'prawem jazdy']],
  ['legitymacja', ['legitymacj']],
  ['kdr', ['karta duzej', 'karty duzej', 'karte duzej', 'kdr']],
  ['mdowod', ['dowod']],
];
export function docKindOf(text: string, input: AssistantInput): DocKind | undefined {
  return input.persona.documents.find((d) => d.id === input.context?.documentId)?.kind
    ?? DOC_WORDS.find(([, words]) => any(text, words))?.[0];
}

/** Pytanie o KDR: z ekranu karty albo z nazwą karty w treści. */
const aboutKdr = (t: string, i: AssistantInput) => i.context?.documentId === 'kdr' || any(t, ['karta duzej', 'karty duzej', 'karte duzej', 'kdr']);

interface Rule { id: RuleId; test: (text: string, input: AssistantInput) => boolean }

/** Kolejność jak w tabeli w tresci-person.md: pierwsza pasująca reguła wygrywa. */
const RULES: Rule[] = [
  // Asystent otwarty z ekranu usługi spoza pokazu: pytanie o to, co tam można załatwić.
  { id: 'service', test: (t, i) => Boolean(i.context?.serviceId) && any(t, ['zalatw', 'uslug', 'co moge']) },
  // Pytanie o zaświadczenie z KRK (ile, czy do sądu, jak pokazać); prośba bez pytania („potrzebuję zaświadczenia”) idzie niżej do sprawy.
  { id: 'krk', test: (t) => (any(t, ['niekaraln', 'rejestr karn', 'krk'])
      || (any(t, ['zaswiadczen']) && any(t, ['sad', 'sadu', 'sadzie', 'pracodaw'])))
    && any(t, ['ile', 'czy', 'jak', 'gdzie', 'kiedy', 'sad', 'sadu', 'pokaz']) },
  // Wyciągi z rejestrów: „pokaż moje wyciągi”, „potrzebuję odpisu aktu urodzenia”, „zaświadczenie o zameldowaniu”.
  { id: 'extract', test: (t) => any(t, ['wyciag', 'odpis']) || EXTRACTS.some((e) => any(t, e.words)) },
  // Prośba o załatwienie własnej sprawy (jeszcze niewysłanej): agent zaczyna ją prowadzić w rozmowie.
  { id: 'case-start', test: (t, i) => startCase(t, i) !== undefined },
  {
    id: 'case-what',
    test: (t, i) =>
      any(t, ['co to za', 'co jest w', 'czego chce', 'o co chodzi', 'czy musze'])
      // Kontekst sprawy: ekran sprawy albo sprawa, którą agent prowadzi w tej rozmowie.
      && (Boolean(i.context?.caseId ?? guideCaseId(i.history)) || any(t, ['pism', 'urzad', 'urzed', 'mandat', 'dowod traci'])),
  },
  { id: 'case-ignore', test: (t) => any(t, ['jesli nie', 'nie odpowiem', 'nie zaplace', 'co bedzie']) },
  { id: 'case-how', test: (t) => any(t, ['jak zaplacic', 'co mam zrobic', 'jak odpowiedziec', 'zlozyc wniosek']) },
  // Kod QR dokumentu: przed regułami dokumentów, bo „kod QR dowodu” to nie pytanie o ważność.
  { id: 'qr', test: (t) => any(t, ['qr']) },
  // Potwierdzenie pełnoletności przy kasie samoobsługowej (kod QR mDowodu, twarz w telefonie).
  { id: 'age', test: (t) => any(t, ['pelnolet', 'potwierdzic wiek', 'potwierdzam wiek', 'samoobslug', 'energetyk', 'alkohol']) },
  // przed regułami dokumentów: „zgubię legitymację” to pytanie o zgubienie, nie o ważność
  { id: 'lost', test: (t) => any(t, ['zgubi', 'portfel', 'ukradl']) },
  // Pytania z przycisku „Zapytaj asystenta” w arkuszach pod dokumentem (docQuestion w domain/docHelp.ts).
  { id: 'pesel', test: (t) => any(t, ['pesel']) && any(t, ['zastrz']) },
  { id: 'renew', test: (t, i) => any(t, ['wymien', 'przedluz', 'odnow', 'nowy dowod', 'nowego dowodu'])
    && ['mdowod', 'prawo-jazdy', 'legitymacja'].includes(docKindOf(t, i) ?? '') },
  { id: 'sell', test: (t) => any(t, ['sprzeda', 'zbyci']) },
  { id: 'crash', test: (t) => any(t, ['stluczk', 'stluczc', 'kolizj']) },
  { id: 'points', test: (t) => !wantsBulletList(t) && any(t, ['punkt']) },
  { id: 'oc', test: (t) => any(t, ['oc', 'ubezpiecz']) },
  { id: 'inspection', test: (t) => any(t, ['badanie', 'przeglad']) },
  { id: 'id-valid', test: (t) => any(t, ['dowod']) && any(t, ['wazn', 'kiedy']) },
  { id: 'student-discounts', test: (t, i) => (any(t, ['legitymacj', 'studenck']) || docKindOf(t, i) === 'legitymacja')
    && any(t, ['ulgi', 'ulga', 'ulgow', 'znizk']) },
  { id: 'student', test: (t) => any(t, ['legitymacj']) },
  { id: 'kdr-extend', test: (t, i) => aboutKdr(t, i) && any(t, ['przedluz']) },
  { id: 'kdr-discounts', test: (t, i) => aboutKdr(t, i) && any(t, ['znizk', 'ulg', 'ulgi', 'ulga', 'ulgam']) },
  { id: 'kdr-valid', test: (t, i) => aboutKdr(t, i) && any(t, ['wazn', 'kiedy']) },
  // Prośba o zapłatę (nie pytanie „ile”, „kiedy”, „jak”): agent przygotowuje przelew na karcie zgody.
  { id: 'zus-pay', test: (t) => any(t, ['zaplac', 'oplac']) && any(t, ['zus', 'skladk']) && !any(t, ['ile', 'kiedy', 'jak']) },
  { id: 'zus', test: (t, i) => any(t, ['zus', 'skladk']) && zusItem(i.persona) !== undefined },
  { id: 'sms', test: (t) => any(t, ['sms', 'oszust', 'dziwn']) },
  { id: 'hello', test: (t) => asksCapabilities(t) || any(t, ['czesc', 'dzien dobry', 'pomoz', 'w czym']) },
];

/**
 * Sprawa osoby, o której załatwienie prosi tekst (po `normalize`): fraza sprawy albo „załatw” w kontekście sprawy.
 * Wysłana też pasuje: odpowiedź mówi wtedy, co dalej.
 */
export function asksToGuide(text: string) {
  const q = normalize(text).replace(/[.,!?]+/gu, ' ').trim().replace(/\s+/gu, ' ');
  if (/\b(?:nie|jak|dlaczego|why|how do i|don t|do not)\b|не хочу/u.test(q)) return false;
  const request = q.replace(/^(?:(?:no|dobra|ok|teraz|to|prosze|please|chce|zebys|czy mozesz|mozesz) )+/u, '');
  const guide = /^(?:dokoncz(?:yc)?|zalatw(?:ic)?|zacznij|rozpocznij|wznow|kontynuuj|zrobmy|pomoz mi (?:z|wypelnic|dokonczyc|zalatwic|zlozyc)|poprowadz mnie|przeprowadz mnie|przejdzmy|start|resume|finish|help me with|walk me through|розпочни|продовж|допоможи завершити) /u;
  const subject = /\b(?:spraw(?:a|e|ie|y)|wnios(?:ek|kiem|ku)|scenariusz|case|application)\b|справу/u;
  return guide.test(request) && subject.test(request);
}

/** Prośba o wymianę dowodu, także w formie pytania „czy możesz mi przedłużyć dowód?”. */
export function requestsIdRenewal(text: string) {
  const q = normalize(text);
  if (/\b(?:nie|jak|kiedy|gdzie|ile|dlaczego|czy moge|czy trzeba)\b/u.test(q)) return false;
  return /\b(?:dowod|dowodu)\b/u.test(q)
    && /\b(?:przedluz(?:yc|enie|enia)?|odnow(?:ic|ienie|ienia|ieniu)?|wymien(?:ic)?|wyrob(?:ic)?)\b/u.test(q)
    && !/\b(?:rejestracyjn|pojazd)/u.test(q);
}

export function startCase(text: string, input: Pick<AssistantInput, 'persona' | 'context'>): string | undefined {
  const own = Object.values(CASES).filter((d) => d.personaId === input.persona.id);
  const fromContext = own.find((d) => d.id === input.context?.caseId);
  if (input.persona.heroCaseId === 'ewa-dowod' && requestsIdRenewal(text)) return input.persona.heroCaseId;
  if (asksToGuide(text)) return fromContext?.id ?? input.persona.heroCaseId;
  if (fromContext && text.includes('zalatw')) return fromContext.id;
  return own.find((d) => d.intents.some((k) => text.includes(k)))?.id;
}

export function matchRule(input: AssistantInput): RuleId {
  const text = normalize(input.text);
  return RULES.find((r) => r.test(text, input))?.id ?? 'fallback';
}
