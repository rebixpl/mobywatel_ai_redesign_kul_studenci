import { addDays, formatShort, formatLong, formatNumeric, relativeDue, relativeAgo, relativeSince, monthName, countdown, monthShort, ageOn, yearsText, daysUntil } from './dates';

const now = new Date(2026, 10, 17, 9, 41); // wt. 17.11.2026

test('formaty', () => {
  expect(formatShort(addDays(now, 6))).toBe('pon. 23.11');
  expect(formatLong(addDays(now, 6))).toBe('poniedziałek 23 listopada');
  expect(formatNumeric(addDays(now, -5))).toBe('12.11.2026');
});

test('przejście przez koniec miesiąca i roku', () => {
  expect(formatNumeric(addDays(new Date(2026, 11, 28), 6))).toBe('03.01.2027');
  expect(formatShort(addDays(new Date(2027, 1, 26), 3))).toBe('pon. 01.03');
});

test('dni kalendarzowe przy zmianie czasu', () => {
  // 25.10.2026 to zmiana czasu na zimowy w Polsce
  expect(formatNumeric(addDays(new Date(2026, 9, 24, 0, 0), 1))).toBe('25.10.2026');
  expect(formatNumeric(addDays(new Date(2026, 2, 28, 23, 30), 1))).toBe('29.03.2026');
});

test('odmiana terminu', () => {
  expect(relativeDue(0)).toBe('dziś');
  expect(relativeDue(1)).toBe('jutro');
  expect(relativeDue(2)).toBe('zostały 2 dni');
  expect(relativeDue(4)).toBe('zostały 4 dni');
  expect(relativeDue(5)).toBe('zostało 5 dni');
  expect(relativeDue(12)).toBe('zostało 12 dni');
  expect(relativeDue(22)).toBe('zostały 22 dni');
  expect(relativeDue(-1)).toBe('po terminie');
});

test('ile dni temu', () => {
  expect(relativeAgo(0)).toBe('dziś');
  expect(relativeAgo(1)).toBe('wczoraj');
  expect(relativeAgo(7)).toBe('7 dni temu');
});

test('od ilu dni trwa stan („ZUS rozpatruje od 7 dni”)', () => {
  expect(relativeSince(0)).toBe('od dziś');
  expect(relativeSince(1)).toBe('od wczoraj');
  expect(relativeSince(7)).toBe('od 7 dni');
  expect(relativeSince(7, 'en')).toBe('for 7 days');
  expect(relativeSince(1, 'en')).toBe('since yesterday');
});

test('miesiące', () => {
  expect(monthName(now, -3)).toBe('sierpień');
  expect(monthName(new Date(2027, 0, 10), -1)).toBe('grudzień');
  expect(monthName(new Date(2026, 4, 31), -3)).toBe('luty');
});

test('countdown i skrót miesiąca do kartki z kalendarza', () => {
  expect(countdown(-1)).toBe('po terminie');
  expect(countdown(0)).toBe('dziś');
  expect(countdown(1)).toBe('jutro');
  expect(countdown(12)).toBe('za 12 dni');
  expect(monthShort(new Date(2026, 9, 1))).toBe('paź');
  expect(monthShort(new Date(2026, 11, 7))).toBe('gru');
});

test('wiek z daty urodzenia: urodziny w tym roku jeszcze nie minęły albo już minęły; lata z odmianą', () => {
  expect(ageOn('14.07.1991', now)).toBe(35);
  expect(ageOn('18.11.1991', now)).toBe(34);
  expect(ageOn('17.11.2008', now)).toBe(18);
  expect([1, 22, 35, 43].map((n) => yearsText(n))).toEqual(['1 rok', '22 lata', '35 lat', '43 lata']);
  expect(yearsText(35, 'en')).toBe('35 years');
});

test('daysUntil: dni do daty dd.mm.rrrr, inna postać daje undefined', () => {
  const at = new Date(2026, 10, 26, 13, 0);
  expect(daysUntil('26.11.2026', at)).toBe(0);
  expect(daysUntil('01.12.2026', at)).toBe(5);
  expect(daysUntil('20.11.2026', at)).toBe(-6);
  expect(daysUntil('1.12.2026', at)).toBeUndefined();
});
