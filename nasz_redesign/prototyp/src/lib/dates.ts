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

/** "pon. 23.11" */
export function formatShort(d: Date): string {
  return `${DAYS_SHORT[d.getDay()]} ${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
}

/** "poniedziałek 23 listopada" */
export function formatLong(d: Date): string {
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

/** "dziś", "jutro", "za 12 dni", "po terminie" */
export function countdown(days: number): string {
  return days < 0 ? 'po terminie' : days === 0 ? 'dziś' : days === 1 ? 'jutro' : `za ${days} dni`;
}

/** "lis", "paź" (do kartki z kalendarza) */
export function monthShort(d: Date): string {
  return MONTHS_GEN[d.getMonth()]!.slice(0, 3);
}

/** "dziś", "jutro", "zostały 2 dni", "zostało 5 dni", "po terminie" */
export function relativeDue(days: number): string {
  if (days < 0) return 'po terminie';
  if (days === 0) return 'dziś';
  if (days === 1) return 'jutro';
  return `${daysWord(days)} ${days} dni`;
}

/** "dziś", "wczoraj", "7 dni temu" */
export function relativeAgo(days: number): string {
  if (days <= 0) return 'dziś';
  if (days === 1) return 'wczoraj';
  return `${days} dni temu`;
}

/** Nazwa miesiąca w mianowniku, małą literą, przesunięta o `offset` miesięcy. */
export function monthName(base: Date, offset: number): string {
  const index = (((base.getMonth() + offset) % 12) + 12) % 12;
  return MONTHS_NOM[index] ?? '';
}

export function greeting(now: Date): 'Dzień dobry' | 'Dobry wieczór' {
  const h = now.getHours();
  return h >= 5 && h < 18 ? 'Dzień dobry' : 'Dobry wieczór';
}
