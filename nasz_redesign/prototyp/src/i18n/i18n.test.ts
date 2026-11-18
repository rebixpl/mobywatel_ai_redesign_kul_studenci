import { DICT, plural, translate } from './index';
import { addDays, countdown, formatLong, formatShort, greeting, monthShort, relativeAgo, relativeDue } from '../lib/dates';
import { fillTemplate } from '../lib/template';

const now = new Date(2026, 10, 17, 9, 41); // wt. 17.11.2026

test('translate: polski zwraca klucz, inne języki słownik, brak tłumaczenia wraca do polskiego', () => {
  expect(translate('pl', 'Nadchodzi')).toBe('Nadchodzi');
  expect(translate('en', 'Nadchodzi')).toBe('Coming up');
  expect(translate('uk', 'Nadchodzi')).toBe('Незабаром');
  expect(translate('en', 'Tego klucza nie ma')).toBe('Tego klucza nie ma');
  expect(translate('en', 'Krok {n} z {total}: {stage}', { n: 2, total: 5, stage: 'Reply' })).toBe('Step 2 of 5: Reply');
  expect(translate('pl', 'Krok {n} z {total}: {stage}', { n: 2, total: 5, stage: 'Odpowiedź' })).toBe('Krok 2 z 5: Odpowiedź');
});

test('plural wybiera formę według reguł języka', () => {
  const forms = { pl: ['dzień', 'dni', 'dni'], uk: ['день', 'дні', 'днів'], en: ['day', 'days', 'days'] } as const;
  expect([1, 2, 5, 22].map((n) => plural('pl', n, forms.pl))).toEqual(['dzień', 'dni', 'dni', 'dni']);
  expect([1, 2, 5, 21].map((n) => plural('uk', n, forms.uk))).toEqual(['день', 'дні', 'днів', 'день']);
  expect([1, 2].map((n) => plural('en', n, forms.en))).toEqual(['day', 'days']);
});

test('każdy klucz ma tłumaczenie w obu językach z tymi samymi znacznikami', () => {
  const marks = (s: string) => (s.match(/\{[^}]+\}/g) ?? []).sort().join();
  for (const key of new Set([...Object.keys(DICT.uk), ...Object.keys(DICT.en)])) {
    expect(DICT.uk[key], `uk: ${key}`).toBeTruthy();
    expect(DICT.en[key], `en: ${key}`).toBeTruthy();
    expect(marks(DICT.uk[key]!), `uk: ${key}`).toBe(marks(key));
    expect(marks(DICT.en[key]!), `en: ${key}`).toBe(marks(key));
  }
});

test('daty i odliczanie w trzech językach', () => {
  const d = addDays(now, 6);
  expect(formatShort(d, 'en')).toBe('Mon 23.11');
  expect(formatShort(d, 'uk')).toBe('пн 23.11');
  expect(formatLong(d, 'en')).toBe('Monday 23 November');
  expect(monthShort(d, 'en')).toBe('Nov');
  expect(countdown(12, 'en')).toBe('in 12 days');
  expect(countdown(1, 'uk')).toBe('завтра');
  expect(countdown(5, 'uk')).toBe('через 5 днів');
  expect(relativeDue(6, 'en')).toBe('6 days left');
  expect(relativeDue(2, 'uk')).toBe('залишилося 2 дні');
  expect(relativeAgo(7, 'en')).toBe('7 days ago');
  expect(greeting(new Date(2026, 10, 17, 20), 'uk')).toBe('Добрий вечір');
  expect(fillTemplate('do {D+6}', now, 'en')).toBe('do Mon 23.11');
});
