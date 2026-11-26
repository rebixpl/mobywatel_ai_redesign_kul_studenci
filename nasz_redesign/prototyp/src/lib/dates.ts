import { localeOf, plural, type Lang } from '../i18n';

const DAYS_SHORT = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'];
const DAYS_LONG = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const MONTHS_NOM = [
  'styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec',
  'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień',
];
const MONTHS_GEN = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Dodaje dni kalendarzowe w czasie lokalnym (zmiana czasu nie przesuwa dnia). */
export function addDays(base: Date, days: number): Date {
  return new Date(
    base.getFullYear(), base.getMonth(), base.getDate() + days,
    base.getHours(), base.getMinutes(), base.getSeconds(),
  );
}

const intl = (lang: Lang, o: Intl.DateTimeFormatOptions) => (d: Date) => new Intl.DateTimeFormat(localeOf(lang), o).format(d);

/** "pon. 23.11", "Mon 23.11", "пн 23.11" */
export function formatShort(d: Date, lang: Lang = 'pl'): string {
  const day = lang === 'pl' ? DAYS_SHORT[d.getDay()] : intl(lang, { weekday: 'short' })(d);
  return `${day} ${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
}

/** "poniedziałek 23 listopada", "Monday 23 November" */
export function formatLong(d: Date, lang: Lang = 'pl'): string {
  if (lang !== 'pl') return intl(lang, { weekday: 'long', day: 'numeric', month: 'long' })(d);
  return `${DAYS_LONG[d.getDay()]} ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}

/** "23.11.2026" */
export function formatNumeric(d: Date): string {
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

const DAY_FORMS = { pl: ['dzień', 'dni', 'dni'], uk: ['день', 'дні', 'днів'], en: ['day', 'days', 'days'] } as const;
const NEAR = {
  pl: { over: 'po terminie', today: 'dziś', tomorrow: 'jutro', yesterday: 'wczoraj' },
  uk: { over: 'термін минув', today: 'сьогодні', tomorrow: 'завтра', yesterday: 'вчора' },
  en: { over: 'overdue', today: 'today', tomorrow: 'tomorrow', yesterday: 'yesterday' },
} as const;
const days = (lang: Lang, n: number) => `${n} ${plural(lang, n, DAY_FORMS[lang])}`;
const YEAR_FORMS = { pl: ['rok', 'lata', 'lat'], uk: ['рік', 'роки', 'років'], en: ['year', 'years', 'years'] } as const;

/** "35 lat", "43 lata", "1 rok" */
export function yearsText(n: number, lang: Lang = 'pl'): string {
  return `${n} ${plural(lang, n, YEAR_FORMS[lang])}`;
}

/** Dni od dziś do daty „dd.mm.rrrr” (data w innej postaci: undefined). */
export function daysUntil(date: string, now: Date): number | undefined {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(date);
  if (!m) return undefined;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime() - start.getTime()) / 86_400_000);
}

/** Wiek w pełnych latach w dniu `now`; data urodzenia jak w dokumencie: dd.mm.rrrr. */
export function ageOn(birth: string, now: Date): number {
  const [d = 1, m = 1, y = now.getFullYear()] = birth.split('.').map(Number);
  const beforeBirthday = now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d);
  return now.getFullYear() - y - (beforeBirthday ? 1 : 0);
}

/** "dziś", "jutro", "za 12 dni", "po terminie" */
export function countdown(n: number, lang: Lang = 'pl'): string {
  const w = NEAR[lang];
  if (n < 0) return w.over;
  if (n === 0) return w.today;
  if (n === 1) return w.tomorrow;
  return lang === 'pl' ? `za ${n} dni` : lang === 'uk' ? `через ${days(lang, n)}` : `in ${days(lang, n)}`;
}

/** "lis", "paź", "Nov", "лист" (do kartki z kalendarza) */
export function monthShort(d: Date, lang: Lang = 'pl'): string {
  if (lang !== 'pl') return intl(lang, { month: 'short' })(d).replace('.', '');
  return MONTHS_GEN[d.getMonth()]!.slice(0, 3);
}

/** "dziś", "jutro", "zostały 2 dni", "zostało 5 dni", "po terminie" */
export function relativeDue(n: number, lang: Lang = 'pl'): string {
  const w = NEAR[lang];
  if (n < 0) return w.over;
  if (n === 0) return w.today;
  if (n === 1) return w.tomorrow;
  if (lang === 'pl') return `${plural('pl', n, ['zostało', 'zostały', 'zostało'])} ${n} dni`;
  if (lang === 'en') return `${days(lang, n)} left`;
  return `${plural(lang, n, ['залишився', 'залишилося', 'залишилося'])} ${days(lang, n)}`;
}

/** "dziś", "wczoraj", "7 dni temu" */
export function relativeAgo(n: number, lang: Lang = 'pl'): string {
  const w = NEAR[lang];
  if (n <= 0) return w.today;
  if (n === 1) return w.yesterday;
  return lang === 'pl' ? `${n} dni temu` : lang === 'uk' ? `${days(lang, n)} тому` : `${days(lang, n)} ago`;
}

/** Od kiedy trwa stan, np. „ZUS rozpatruje” → „od 7 dni”. */
export function relativeSince(n: number, lang: Lang = 'pl'): string {
  if (lang === 'pl') return n <= 0 ? 'od dziś' : n === 1 ? 'od wczoraj' : `od ${n} dni`;
  if (lang === 'uk') return n <= 0 ? 'від сьогодні' : n === 1 ? 'від учора' : `уже ${days(lang, n)}`;
  return n <= 0 ? 'since today' : n === 1 ? 'since yesterday' : `for ${days(lang, n)}`;
}

/** Nazwa miesiąca w mianowniku, małą literą, przesunięta o `offset` miesięcy. */
export function monthName(base: Date, offset: number, lang: Lang = 'pl'): string {
  const index = (((base.getMonth() + offset) % 12) + 12) % 12;
  if (lang !== 'pl') return intl(lang, { month: 'long' })(new Date(base.getFullYear(), index, 1));
  return MONTHS_NOM[index] ?? '';
}

