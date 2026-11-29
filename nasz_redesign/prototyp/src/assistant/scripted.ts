import { profileReply } from './personaFacts';
import { draftPreview, requestsDraft } from './draftPreview';
import { emergencyReply } from './emergency';
import { languageBarrier, replyLanguage } from './language';
import { CASES } from '../domain/cases';
import { SERVICES } from '../domain/services';
import type { CaseDef, DocKind, DocumentDef, Persona, Source, Tone } from '../domain/types';
import { caseDone, deliveredNote, dueTone, sentNote } from '../domain/caseSelectors';
import { EXTRACTS, feeText, issuedExtracts } from '../domain/extracts';
import { DICT, plural, translate, type Lang, type Vars } from '../i18n';
import { addDays, daysUntil, formatNumeric, formatShort, relativeDue } from '../lib/dates';
import { fillTemplate } from '../lib/template';
import { formatPLN } from '../lib/text';
import { wantsBulletList, asksIdentity, docKindOf, hasKeyword, isGreeting, matchRule, startCase, zusItem } from './rules';
import { docHelp, STUDENT_DISCOUNTS, type DocAction } from '../domain/docHelp';
import type { AnswerStat, StatRow } from './types';
import { guideCaseId, guideIntro } from './guide';
import { initialCaseState } from '../domain/caseEngine';
import { penaltyPoints } from '../domain/personas/shared';
import { normalize } from '../lib/text';
import type { RuleId } from './rules';
import type { AssistantAction, AssistantInput, AssistantProvider, AssistantReply } from './types';

type Draft = Omit<AssistantReply, 'mode' | 'simulatedThinkingMs'>;
/** Tłumaczy szablon odpowiedzi na język rozmowy. */
type Tr = (key: string, vars?: Vars) => string;

export const CAPABILITIES = 'Mogę wyjaśnić pismo z urzędu, sprawdzić termin ważności dokumentu albo pomóc Ci przygotować odpowiedź lub wniosek krok po kroku. Przed wysłaniem sprawdzisz treść i zdecydujesz, czy ją zatwierdzić.';

export const NO_ANSWER = 'Na to pytanie nie umiem odpowiedzieć. Zapytaj o swoją sprawę, dokumenty lub terminy albo poszukaj w Usługach.';

const POINT_FORMS: Record<Lang, readonly [string, string, string]> = {
  pl: ['punkt karny', 'punkty karne', 'punktów karnych'],
  uk: ['штрафний бал', 'штрафні бали', 'штрафних балів'],
  en: ['penalty point', 'penalty points', 'penalty points'],
};

/**
 * Reguły szukają polskich słów, więc tekst, który jest tłumaczeniem polskiego klucza
 * (np. kliknięta podpowiedź po ukraińsku), wraca do polskiego oryginału.
 */
export function polishText(lang: Lang, text: string): string {
  if (lang === 'pl') return text;
  const dict = DICT[lang];
  const t = text.trim();
  return Object.keys(dict).find((k) => dict[k] === t) ?? text;
}

const showDocument = (documentId: string, tr: Tr): AssistantAction => ({ kind: 'openDocument', documentId, label: tr('Pokaż dokument') });

function doc(persona: Persona, id: string): DocumentDef | undefined {
  return persona.documents.find((d) => d.id === id);
}

function field(d: DocumentDef | undefined, label: string): string | undefined {
  return d?.fields.find((f) => f.label === label)?.value;
}

/** Sprawa z kontekstu rozmowy, a bez niego sprawa główna osoby. */
function caseFor(input: AssistantInput): CaseDef {
  const id = input.context?.caseId ?? guideCaseId(input.history);
  const fromContext = id ? CASES[id] : undefined;
  return fromContext?.personaId === input.persona.id ? fromContext : CASES[input.persona.heroCaseId]!;
}

/** Po wysłaniu termin przestaje być ważny: mówimy, co dalej. */
function afterSend(def: CaseDef, input: AssistantInput, tr: Tr): string | null {
  const state = input.caseStates[def.id];
  if (state?.status === 'delivered') return `${tr(def.deliveredLabel)}. ${tr(deliveredNote(def, state))}`;
  return state?.status === 'sent' ? `${tr(def.sentTitle)}. ${tr(sentNote(def, state))}` : null;
}

/** „pon. 23.11" bez łamania wiersza po skrócie dnia. */
function day(now: Date, days: number, lang: Lang): string {
  return formatShort(addDays(now, days), lang).replace(' ', ' ');
}

function formatSources(sources: Source[], fill: (text: string) => string): Source[] {
  // `short` jest tylko na kafelki karty sprawy; w wiadomości źródło ma pełną nazwę.
  return sources.map(({ short: _short, ...s }) => ({ ...s, label: fill(s.label), detail: s.detail && fill(s.detail) }));
}

function caseReply(rule: 'case-what' | 'case-ignore' | 'case-how', input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const def = caseFor(input);
  const fill = (s: string) => fillTemplate(tr(s), input.now, lang);
  const open: AssistantAction[] = [{ kind: 'openCase', caseId: def.id, label: tr('Otwórz sprawę') }];
  const sources = formatSources(def.sources, fill);
  const done = afterSend(def, input, tr);
  if (rule === 'case-what') {
    // Termin stoi na karcie nad tekstem (data, dni, kolor), więc zdanie go nie powtarza; po wysłaniu mówimy, co dalej.
    if (done) return { text: `${fill(def.summary)} ${done}`, sources, actions: open };
    return { text: fill(def.summary), sources, actions: open, stat: deadlineFigure(tr('Termin'), input.now, def.deadlineInDays, lang) };
  }
  if (rule === 'case-ignore') {
    const text = done
      ?? tr('Termin mija {date}. Nie wiem, co urząd zrobi po terminie w Twojej sprawie, więc nie będę zgadywać. Najbezpieczniej odpowiedzieć przed terminem.', { date: day(input.now, def.deadlineInDays, lang) });
    const stat = done ? undefined : deadlineFigure(tr('Termin'), input.now, def.deadlineInDays, lang);
    return { text, sources, actions: open, ...(stat ? { stat } : {}) };
  }
  const text = done ?? tr('Przeprowadzę Cię przez to w kilku pytaniach. Na końcu wszystko sprawdzisz przed wysłaniem.');
  return { text, sources: [], actions: open };
}

function pointsReply(input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const licence = doc(input.persona, 'prawo-jazdy');
  if (!licence) return { text: tr('Nie widzę prawa jazdy w Twoich dokumentach.'), sources: [], actions: [] };
  const { points: n, max, probation: onProbation } = penaltyPoints(licence);
  const count = n === 0
    ? tr('Nie masz punktów karnych.')
    : tr('Masz {n} {word}.', { n, word: plural(lang, n, POINT_FORMS[lang]) });
  const probation = onProbation ? ` ${tr('W okresie próbnym limit to 20 punktów.')}` : '';
  const tone = n >= max * 0.75 ? 'alert' : n >= max / 2 ? 'warn' : 'ok';
  return {
    // Liczba jest w ewidencji kierowców i w usłudze „Punkty karne”; karta prawa jazdy jej nie pokazuje.
    text: count + probation, sources: [{ label: tr('Ewidencja kierowców'), icon: 'db' }],
    actions: [{ kind: 'openService', serviceId: 'punkty-karne', label: tr('Przejdź do usługi: Punkty karne') }],
    stat: { kind: 'meter', value: n, max, tone },
  };
}

/** Ważność (dokument, OC, karta): w ciągu 30 dni bursztynowo, do 7 dni czerwono; „zostało X dni” tylko w ostatnim roku. */
function validity(date: string, now: Date, lang: Lang): { days?: number; due?: string; tone?: Tone } {
  const days = daysUntil(date, now);
  if (days === undefined) return {};
  const tone: Tone = days <= 7 ? 'alert' : days <= 30 ? 'warn' : 'ok';
  return days <= 365 ? { days, due: relativeDue(days, lang), tone } : { days, tone };
}

/** Termin w sprawie albo płatności: kolor jak na Dziś (do 7 dni bursztynowo, do 2 czerwono). */
function deadlineFigure(label: string, now: Date, days: number, lang: Lang): AnswerStat {
  return { kind: 'figure', label, value: day(now, days, lang), due: relativeDue(days, lang), tone: dueTone(days) ?? 'ok' };
}

/** Data ważności jako duży napis z kolorem i (w ostatnim roku) dniami do końca. */
function figure(label: string, date: string, now: Date, lang: Lang): AnswerStat {
  const { due, tone } = validity(date, now, lang);
  return { kind: 'figure', label, value: date, ...(due ? { due } : {}), ...(tone ? { tone } : {}) };
}

/** Pojazd na liście w odpowiedzi: model, tablica, data i dni do końca. */
function vehicleRow(v: DocumentDef, date: string, now: Date, lang: Lang): StatRow {
  const plate = field(v, 'Numer rejestracyjny');
  return { title: field(v, 'Marka i model') ?? '', ...(plate ? { detail: plate } : {}), value: date, ...validity(date, now, lang) };
}

/** Każdy pojazd osoby (przy pytaniu z ekranu pojazdu tylko ten). Etykiety i wartości z rejestru zostają po polsku. */
function vehicleReply(rule: 'oc' | 'inspection', input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const all = input.persona.documents.filter((d) => d.kind === 'pojazd');
  const here = all.find((d) => d.id === input.context?.documentId);
  const vehicles = here ? [here] : all;
  const fill = (s: string) => fillTemplate(s, input.now, lang);
  const oc = rule === 'oc';
  const dated = vehicles.flatMap((v) => {
    const date = field(v, oc ? 'OC ważne do' : 'Badanie techniczne do');
    if (!date) return [];
    const row = vehicleRow(v, fill(date), input.now, lang);
    const insurer = oc ? field(v, 'Ubezpieczyciel') : undefined;
    return [insurer ? { ...row, note: insurer } : row];
  });
  const rows: StatRow[] = dated;
  if (rows.length === 0) {
    const text = oc
      ? tr('Nie widzę ubezpieczenia OC w Twoich dokumentach.')
      : tr('Nie widzę daty badania technicznego w Twoich dokumentach.');
    return { text, sources: [], actions: [] };
  }
  // Lista z datami stoi nad tekstem; tekst mówi tylko, co wymaga uwagi (termin w ciągu 30 dni).
  const soon = rows.filter((r) => r.tone && r.tone !== 'ok');
  const lines = soon.map((r) => tr(oc ? 'OC pojazdu {name} kończy się {date} ({due}).' : 'Badanie techniczne pojazdu {name} kończy się {date} ({due}).',
    { name: r.title, date: r.value, due: r.due ?? '' }));
  if (soon.length && soon.length < rows.length) lines.push(tr(oc ? 'Pozostałe pojazdy mają ważne OC.' : 'Pozostałe pojazdy mają ważne badanie techniczne.'));
  if (!soon.length) {
    lines.push(rows.length === 1
      ? tr(oc ? 'OC pojazdu {name} jest ważne do {date}.' : 'Badanie techniczne pojazdu {name} jest ważne do {date}.', { name: rows[0]!.title, date: rows[0]!.value })
      : tr(oc ? 'Wszystkie Twoje pojazdy mają ważne OC.' : 'Wszystkie Twoje pojazdy mają ważne badanie techniczne.'));
  }
  // Przycisk prowadzi do pojazdu, który wymaga uwagi.
  const target = vehicles.find((v) => v.status.tone !== 'ok') ?? vehicles[0]!;
  const source: Source = { label: tr(rule === 'oc' ? 'Rejestr pojazdów (UFG)' : 'Rejestr pojazdów'), icon: 'db' };
  return {
    text: lines.join(' '), sources: [source], actions: [showDocument(target.id, tr)],
    stat: { kind: 'list', label: tr(oc ? 'Ubezpieczenie OC' : 'Badanie techniczne'), rows },
  };
}

function idReply(input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const id = doc(input.persona, 'mdowod');
  const until = field(id, 'Dowód ważny do');
  if (!id || !until) return { text: tr('Nie widzę dowodu osobistego w Twoich dokumentach.'), sources: [], actions: [] };
  return {
    text: tr('Twój dowód osobisty jest ważny do {date}.', { date: fillTemplate(until, input.now, lang) }),
    stat: figure(tr('Ważny do'), fillTemplate(until, input.now, lang), input.now, lang),
    sources: [{ label: 'mDowód', icon: 'cards' }],
    actions: [showDocument(id.id, tr)],
  };
}

function studentReply(input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const card = doc(input.persona, 'legitymacja');
  const until = field(card, 'Ważna do');
  if (!card || !until) return { text: tr('Nie widzę legitymacji studenckiej w Twoich dokumentach.'), sources: [], actions: [] };
  return {
    text: tr('Twoja legitymacja studencka jest ważna do {date}.', { date: fillTemplate(until, input.now, lang) }),
    stat: figure(tr('Ważna do'), fillTemplate(until, input.now, lang), input.now, lang),
    sources: [{ label: 'mLegitymacja', icon: 'cards' }],
    actions: [showDocument(card.id, tr)],
  };
}

/** Imię z „Zofia Kowalska”. */
const firstName = (name: string) => name.split(' ')[0] ?? name;
/** Liczba dni z szablonu „{D+2900:num}”, żeby wskazać kartę, która kończy się najwcześniej. */
const daysOf = (template: string) => Number(/\{D\+(\d+)/.exec(template)?.[1] ?? Infinity);

function kdrReply(rule: 'kdr-valid' | 'kdr-extend' | 'kdr-discounts', input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const card = doc(input.persona, 'kdr');
  if (!card) return { text: tr('Nie widzę Karty Dużej Rodziny w Twoich dokumentach.'), sources: [], actions: [] };
  const actions = [showDocument(card.id, tr)];
  const relatives = card.relatives ?? [];
  if (rule === 'kdr-valid') {
    const own = card.status.text.includes('bezterminowo') ? tr('Twoja karta jest ważna bezterminowo.') : `${tr(card.status.text)}.`;
    // Karty bliskich są listą nad tekstem; tekst mówi o własnej karcie i o tej, która kończy się najwcześniej.
    const rows: StatRow[] = relatives.map((r) => {
      const date = r.validUntil ? fillTemplate(r.validUntil, input.now, lang) : undefined;
      const base = { title: firstName(r.name), ...(r.relation ? { note: tr(r.relation) } : {}) };
      return date ? { ...base, value: date, ...validity(date, input.now, lang) } : { ...base, value: tr('bezterminowo') };
    });
    const first = relatives.filter((r) => r.validUntil).sort((a, b) => daysOf(a.validUntil!) - daysOf(b.validUntil!))[0];
    const soonest = first
      ? ` ${tr('Najwcześniej kończy się karta: {name}, {date}.', { name: firstName(first.name), date: fillTemplate(first.validUntil!, input.now, lang) })}`
      : '';
    return {
      text: own + soonest, sources: [{ label: 'Karta Dużej Rodziny', icon: 'cards' }], actions,
      ...(rows.length ? { stat: { kind: 'list' as const, label: tr('Karty bliskich'), rows } } : {}),
    };
  }
  if (rule === 'kdr-extend') {
    const first = relatives.filter((r) => r.validUntil).sort((a, b) => daysOf(a.validUntil!) - daysOf(b.validUntil!))[0];
    const rule18 = tr('Karta dziecka jest ważna do 18. urodzin. Jeśli dziecko dalej się uczy, kartę można przedłużyć do 25. roku życia: w urzędzie gminy albo przez Emp@tię składasz wniosek z zaświadczeniem ze szkoły lub uczelni.');
    const soonest = first
      ? ` ${tr('Najwcześniej kończy się karta: {name}, {date}.', { name: firstName(first.name), date: fillTemplate(first.validUntil!, input.now, lang) })}`
      : '';
    return { text: rule18 + soonest, sources: [{ label: tr('Ustawa o Karcie Dużej Rodziny'), icon: 'book' }], actions };
  }
  const text = [
    tr('Z ustawy, w całym kraju:'),
    `• ${tr('Kolej: rodzice 37% taniej na bilety jednorazowe, 49% na miesięczne')}`,
    `• ${tr('Paszport: opłata 75% taniej dla dzieci, 50% dla rodziców')}`,
    `• ${tr('Bezpłatny wstęp do parków narodowych')}`,
    tr('Zniżki partnerów są w „Znajdź zniżki” na karcie i w Emp@tii.'),
  ].join('\n');
  return {
    text,
    sources: [{ label: 'Tańsze wakacje z Kartą Dużej Rodziny', icon: 'globe' }],
    actions: [{ kind: 'openDocument', documentId: card.id, label: tr('Znajdź zniżki'), discounts: true }],
  };
}

/** Słowa w prośbie o kod QR, po których poznajemy dokument; bez nich mDowód. */
const QR_DOCS: [DocKind, string[]][] = [
  ['prawo-jazdy', ['prawo jazdy', 'prawa jazdy', 'prawem jazdy']],
  ['legitymacja', ['legitymacj']],
  ['kdr', ['karta duzej', 'karty duzej', 'karte duzej', 'kdr']],
  ['mdowod', ['dowod']],
];

function qrReply(input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const text = normalize(polishText(lang, input.text));
  const kind = QR_DOCS.find(([, words]) => words.some((w) => hasKeyword(text, w)))?.[0];
  const fromContext = doc(input.persona, input.context?.documentId ?? '');
  const d = kind ? input.persona.documents.find((x) => x.kind === kind)
    : fromContext?.kind !== 'pojazd' && fromContext ? fromContext : input.persona.documents.find((x) => x.kind === 'mdowod');
  if (!d || d.kind === 'pojazd') return { text: tr('Nie widzę tego dokumentu w Twoich dokumentach.'), sources: [], actions: [] };
  return {
    text: tr('Kod QR: {name}. Pokaż go osobie, która sprawdza dokument.', { name: tr(d.title) }),
    sources: [],
    actions: [{ kind: 'openQr', documentId: d.id, label: tr('Pokaż kod QR') }],
  };
}

/**
 * Zaświadczenie z KRK: jak je pokazać (z ekranu zaświadczenia albo pytanie o pracodawcę), skąd wziąć nowe, czy trzeba iść do sądu.
 * Osoba, która ma tę sprawę, dostaje przycisk do niej; po wydaniu do zaświadczenia.
 */
function krkReply(input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const text = normalize(polishText(lang, input.text));
  const def = Object.values(CASES).find((d) => d.personaId === input.persona.id && d.serviceId === 'zaswiadczenie-krk');
  const issued = def?.result && caseDone(input.caseStates[def.id], def.result.when);
  const sources = [{ label: tr('Krajowy Rejestr Karny'), icon: 'db' as const }];
  if (def && issued && ['pokaz', 'pracodaw'].some((k) => hasKeyword(text, k))) {
    return {
      text: tr('Zaświadczenie w PDF jest w sprawie i w piśmie z KRK. Prześlij plik pracodawcy: sprawdzi go, skanując kod QR na zaświadczeniu. Ma podpis elektroniczny i moc papierowego.'),
      sources, actions: [{ kind: 'openCase', caseId: def.id, label: tr('Otwórz sprawę') }],
    };
  }
  const how = tr('Dane wezmę z mDowodu i z rejestru PESEL. Elektroniczne kosztuje 20 zł i trafi do aplikacji jako PDF, zwykle tego samego dnia. Papierowe kosztuje 30 zł.');
  const lead = text.includes('now') ? tr('Złóż nowy wniosek w mObywatelu, bez wizyty w sądzie.') : tr('Nie musisz iść do sądu. Wniosek złożysz w mObywatelu.');
  return { text: `${lead} ${how}`, sources, actions: def ? [{ kind: 'openCase', caseId: def.id, label: tr('Otwórz sprawę') }] : [] };
}

/**
 * Wyciągi: o konkretny (jest już, można zamówić albo brak danych w rejestrach) albo lista gotowych osoby.
 * Zaświadczenie z KRK ze sprawy też jest na liście gotowych.
 */
function extractReply(input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const text = normalize(polishText(lang, input.text));
  const ready = issuedExtracts(input.persona, input.extracts ?? {}, input.now);
  const sources = [{ label: tr('Rejestry państwowe'), icon: 'db' as const }];
  const all = { kind: 'openService' as const, serviceId: 'wyciagi', label: tr('Otwórz Wyciągi') };
  const def = EXTRACTS.find((e) => e.words.some((w) => hasKeyword(text, w)));
  if (def) {
    const had = ready.find((r) => r.def.id === def.id);
    const title = tr(def.title);
    if (had) {
      return { text: tr('Masz już: {title}, wydane {date}. Otworzysz je jako PDF albo zamówisz nowe.', { title, date: formatNumeric(had.at) }), sources,
        actions: [{ kind: 'openExtract', extractId: def.id, pdf: true, label: tr('Pokaż PDF') }, { kind: 'openExtract', extractId: def.id, label: tr('Zamów nowe') }] };
    }
    if (!def.available(input.persona)) {
      return { text: tr('Nie widzę w rejestrach danych do tego wyciągu: {title}. Sprawdź listę w Wyciągach.', { title }), sources, actions: [all] };
    }
    return { text: tr('{title}: zamówisz w Wyciągach, opłata {fee}. PDF dostaniesz od razu, bez wizyty w urzędzie.', { title, fee: tr(feeText(def.fee)) }), sources,
      actions: [{ kind: 'openExtract', extractId: def.id, label: tr('Zamów') }] };
  }
  const krk = Object.values(CASES).find((d) => d.personaId === input.persona.id && d.result?.pdf);
  const krkReady = krk && caseDone(input.caseStates[krk.id], krk.result!.when);
  const lines = [...(krkReady ? [`• ${tr('Zaświadczenie o niekaralności')}`] : []), ...ready.map((r) => `• ${tr(r.def.title)}, ${formatNumeric(r.at)}`)];
  if (!lines.length) {
    return { text: tr('Nie masz jeszcze wyciągów. W Wyciągach zamówisz np. zaświadczenie o zameldowaniu albo odpis aktu urodzenia, jako PDF od razu.'), sources, actions: [all] };
  }
  return { text: [tr('Twoje wyciągi:'), ...lines].join('\n'), sources,
    actions: [...ready.slice(0, 2).map((r) => ({ kind: 'openExtract' as const, extractId: r.def.id, pdf: true as const, label: tr(r.def.title) })), all] };
}

/** Odpowiedź z tej samej treści co arkusz pod dokumentem: tytuł i kroki, każdy w jednej linii. */
function helpReply(kind: DocKind, action: DocAction, tr: Tr): Draft {
  const help = docHelp(kind, action);
  if (!help) return { text: tr(NO_ANSWER), sources: [], actions: [] };
  const text = [`${tr(help.title)}:`, ...help.steps.map((s) => `• ${tr(s.title)}. ${tr(s.subtitle)}.`), ...(help.note ? [tr(help.note)] : [])].join('\n');
  return { text, sources: [{ label: 'gov.pl', icon: 'globe' }], actions: [] };
}

/** Prośba o zapłatę składek: karta zgody w czacie, chyba że już zapłacone albo nie ma czego płacić. */
function zusPayReply(input: AssistantInput, tr: Tr): Draft {
  const item = zusItem(input.persona);
  if (!item) return { text: tr('Nie widzę składek ZUS do zapłacenia.'), sources: [], actions: [] };
  if (input.paid?.includes(item.id)) return { text: tr('Składki są zapłacone.'), sources: [], actions: [] };
  return {
    text: tr('Przygotowałem przelew. Sprawdź kwotę i przytrzymaj przycisk, żeby zapłacić.'),
    sources: [], actions: [], agent: { kind: 'payment', itemId: item.id },
  };
}

function zusReply(input: AssistantInput, tr: Tr, lang: Lang): Draft {
  const item = zusItem(input.persona)!;
  if (input.paid?.includes(item.id)) return { text: tr('Składki są zapłacone.'), sources: [], actions: [] };
  const days = item.dueInDays ?? 0;
  const fill = (s: string) => fillTemplate(tr(s), input.now, lang);
  return {
    // Kwota i dni do terminu są na karcie; tekst mówi, za co i do kiedy.
    text: `${fill(item.title)}. ${tr('Termin: {date}.', { date: day(input.now, days, lang) })}`,
    stat: { kind: 'figure', label: tr('Do zapłaty'), value: formatPLN(item.amount ?? 0), due: relativeDue(days, lang), tone: dueTone(days) ?? 'ok' },
    sources: formatSources(item.sources, fill),
    actions: [],
  };
}

function build(rule: RuleId, input: AssistantInput, lang: Lang): Draft {
  const tr: Tr = (key, vars) => translate(lang, key, vars);
  switch (rule) {
    case 'case-start': {
      const def = CASES[startCase(normalize(polishText(lang, input.text)), input)!]!;
      const done = afterSend(def, input, tr);
      if (done) return { text: done, sources: [], actions: [{ kind: 'openCase', caseId: def.id, label: tr('Otwórz sprawę') }] };
      const state = input.caseStates[def.id] ?? initialCaseState(def);
      return { text: guideIntro(def, state, input.persona, input.now, lang), sources: [], actions: [], agent: { kind: 'intro', caseId: def.id } };
    }
    case 'case-what':
    case 'case-ignore':
    case 'case-how':
      return caseReply(rule, input, tr, lang);
    case 'points':
      return pointsReply(input, tr, lang);
    case 'oc':
    case 'inspection':
      return vehicleReply(rule, input, tr, lang);
    case 'id-valid':
      return idReply(input, tr, lang);
    case 'student':
      return studentReply(input, tr, lang);
    case 'krk':
      return krkReply(input, tr, lang);
    case 'extract':
      return extractReply(input, tr, lang);
    case 'age': {
      const id = input.persona.documents.find((d) => d.kind === 'mdowod');
      return {
        text: tr('Pokaż kasie kod QR z mDowodu. Gdy kasa go zeskanuje, telefon sam włączy aparat i sprawdzi, czy to Ty. Kasa dostanie tylko odpowiedź, czy masz 18 lat: bez daty urodzenia i bez zdjęcia.'),
        sources: [{ label: 'mDowód', icon: 'cards' }],
        actions: id ? [{ kind: 'openQr', documentId: id.id, label: tr('Pokaż kod QR') }] : [],
      };
    }
    case 'kdr-valid':
    case 'kdr-extend':
    case 'kdr-discounts':
      return kdrReply(rule, input, tr, lang);
    case 'qr':
      return qrReply(input, tr, lang);
    case 'zus-pay':
      return zusPayReply(input, tr);
    case 'zus':
      return zusReply(input, tr, lang);
    case 'lost': {
      // Bez nazwy dokumentu („zgubiłem portfel”): ogólna rada; z dokumentem te same kroki co w arkuszu „Zgubiony?”.
      const kind = docKindOf(normalize(polishText(lang, input.text)), input);
      if (kind) return helpReply(kind, 'lost', tr);
      return { text: tr('Najpierw zastrzeż dokument i PESEL. Zrobisz to w każdym urzędzie gminy albo w swoim banku.'), sources: [], actions: [] };
    }
    case 'renew':
      return helpReply(docKindOf(normalize(polishText(lang, input.text)), input)!, 'renew', tr);
    case 'sell':
    case 'crash':
    case 'pesel':
      return helpReply('pojazd', rule, tr);
    case 'student-discounts': {
      const card = input.persona.documents.find((d) => d.kind === 'legitymacja');
      return {
        text: [tr('Z ustawy, w całym kraju:'), ...STUDENT_DISCOUNTS.map((s) => `• ${tr(s.title)}: ${tr(s.subtitle)}`)].join('\n'),
        sources: [{ label: tr('Ulgi z ustawy'), icon: 'book' }],
        actions: card ? [{ kind: 'openDocument', documentId: card.id, label: tr('Ulgi studenckie'), discounts: true }] : [],
      };
    }
    case 'sms':
      return { text: tr('Nie klikaj linków z wiadomości. Podejrzany SMS przekaż bezpłatnie na numer 8080, do zespołu CERT Polska.'), sources: [], actions: [] };
    case 'hello':
      return {
        text: tr(CAPABILITIES),
        sources: [],
        actions: [],
      };
    case 'service': {
      // Usługi, które pokazują dane osoby, odpowiadają tymi danymi.
      if (input.context?.serviceId === 'punkty-karne') return pointsReply(input, tr, lang);
      if (input.context?.serviceId === 'sprawdz-oc') return vehicleReply('oc', input, tr, lang);
      const service = SERVICES.find((x) => x.id === input.context?.serviceId);
      const hero = CASES[input.persona.heroCaseId];
      if (!service || !hero) return { text: tr(NO_ANSWER), sources: [], actions: [] };
      // Ekran tych usług sam pokazuje listę (sprawy rodzinne, auta osoby), więc wystarczy opis.
      if (service.id === 'rodzina' || service.id === 'historia-pojazdu') return { text: `${tr(service.title)}: ${tr(service.description)}`, sources: [], actions: [] };
      const works = tr('Możesz przejść do swojej sprawy „{title}”.', { title: fillTemplate(tr(hero.title), input.now, lang) });
      return {
        text: `${tr(service.title)}: ${tr(service.description)} ${tr('Ta usługa jest teraz niedostępna.')} ${works}`,
        sources: [],
        actions: [{ kind: 'openCase', caseId: hero.id, label: tr('Otwórz sprawę') }],
      };
    }
    case 'fallback':
      return { text: tr(NO_ANSWER), sources: [], actions: [{ kind: 'openTab', tab: 'services', label: tr('Otwórz Usługi') }] };
  }
}

const THINKING_MS: Partial<Record<RuleId, number>> = {
  hello: 300,
  fallback: 300,
  'case-what': 800,
  'case-how': 900,
  'case-ignore': 950,
};

export function scriptedReply(input: AssistantInput, lang: Lang): Promise<AssistantReply> {
  if (requestsDraft(input.text)) return Promise.resolve(draftPreview(input, lang));
  const alternative = languageBarrier(input.text, lang);
  if (alternative) return Promise.resolve({
    text: alternative === 'uk' ? 'Можемо продовжити українською. Чим вам допомогти?' : 'We can continue in English. How can I help?',
    mode: 'scripted', sources: [], actions: [],
  });
  if (/^pkk[?.!]*$/i.test(input.text.trim())) return Promise.resolve({
    text: {
      pl: 'PKK to profil kandydata na kierowcę. Szkoła jazdy użyje jego numeru, żeby zapisać Cię na kurs.',
      uk: 'PKK — це профіль кандидата у водії. Автошкола використає його номер, щоб записати вас на курс.',
      en: 'PKK is your driver candidate profile. The driving school uses its number to enrol you on a course.',
    }[lang], mode: 'scripted', sources: [], actions: [],
  });
  if (wantsBulletList(input.text)) {
    const previous = [...input.history].reverse().find(m => m.role === 'assistant');
    if (previous?.text) return Promise.resolve({
      text: previous.text.split(/\n+|(?<=[.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ])/u).filter(Boolean).map(line => '• ' + line.replace(/^[•-]\s*/, '')).join('\n'),
      mode: 'scripted', actions: [], sources: [],
    });
  }
  if (/^(spoko|ok|okej|dzięki)[!. ]*$/i.test(input.text.trim()) )
    return Promise.resolve({ text: { pl: 'Jasne.', uk: 'Гаразд.', en: 'Okay.' }[lang], mode: 'scripted', actions: [], sources: [] });
  if (asksIdentity(input.text)) return Promise.resolve({
    text: translate(lang, 'Jestem asystentem AI w aplikacji mObywatel. W tej rozmowie korzystam z przygotowanych odpowiedzi.'), mode: 'scripted', sources: [], actions: [],
  });
  if (isGreeting(input.text)) return Promise.resolve({
    text: translate(lang, 'Cześć! W czym mogę pomóc?'), mode: 'scripted', sources: [], actions: [],
  });
  const rule = matchRule({ ...input, text: polishText(lang, input.text) });
  return Promise.resolve({ ...build(rule, input, lang), mode: 'scripted', simulatedThinkingMs: THINKING_MS[rule] ?? 500 });
}

export const scriptedProvider: AssistantProvider = {
  id: 'scripted',
  label: 'Przygotowane odpowiedzi',
  reply: async input => {
    const lang = replyLanguage(input);
    return emergencyReply(input) ?? profileReply(input.persona, input.text, lang) ?? scriptedReply(input, lang);
  },
};
