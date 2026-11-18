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

function daysWord(n: number): 'zostały' | 'zostało' {
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? 'zostały' : 'zostało';
}

const DAY_FORMS = { pl: ['dzień', 'dni', 'dni'], uk: ['день', 'дні', 'днів'], en: ['day', 'days', 'days'] } as const;
const NEAR = {
  pl: { over: 'po terminie', today: 'dziś', tomorrow: 'jutro', yesterday: 'wczoraj' },
  uk: { over: 'термін минув', today: 'сьогодні', tomorrow: 'завтра', yesterday: 'вчора' },
  en: { over: 'overdue', today: 'today', tomorrow: 'tomorrow', yesterday: 'yesterday' },
} as const;
const days = (lang: Lang, n: number) => `${n} ${plural(lang, n, DAY_FORMS[lang])}`;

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
  if (lang === 'pl') return `${daysWord(n)} ${n} dni`;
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

/** Nazwa miesiąca w mianowniku, małą literą, przesunięta o `offset` miesięcy. */
export function monthName(base: Date, offset: number, lang: Lang = 'pl'): string {
  const index = (((base.getMonth() + offset) % 12) + 12) % 12;
  if (lang !== 'pl') return intl(lang, { month: 'long' })(new Date(base.getFullYear(), index, 1));
  return MONTHS_NOM[index] ?? '';
}

export function greeting(now: Date, lang: Lang = 'pl'): string {
  const h = now.getHours();
  const day = h >= 5 && h < 18;
  if (lang === 'uk') return day ? 'Добрий день' : 'Добрий вечір';
  if (lang === 'en') return h >= 5 && h < 12 ? 'Good morning' : day ? 'Good afternoon' : 'Good evening';
  return day ? 'Dzień dobry' : 'Dobry wieczór';
}
