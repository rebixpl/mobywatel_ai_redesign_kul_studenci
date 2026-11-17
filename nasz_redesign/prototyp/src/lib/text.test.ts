import { normalize, byGender, formatPLN, maskSensitive } from './text';

const plain = (s: string) => s.replace(/ /g, ' ');

test('normalize', () => expect(normalize('  Zgubiłam  PORTFEL – żółć ')).toBe('zgubilam portfel – zolc'));

test('byGender', () => {
  expect(byGender('f', 'wysłałam', 'wysłałem')).toBe('wysłałam');
  expect(byGender('m', 'wysłałam', 'wysłałem')).toBe('wysłałem');
});

test('formatPLN', () => {
  expect(plain(formatPLN(210))).toBe('210 zł');
  expect(plain(formatPLN(41300))).toBe('41 300 zł');
  expect(plain(formatPLN(1926.76))).toBe('1 926,76 zł');
  expect(plain(formatPLN(200, { decimals: true }))).toBe('200,00 zł');
  expect(formatPLN(41300)).toContain(' ');
});

test('maskSensitive', () => expect(maskSensitive('91071427765')).toBe('••••••• 7765'));
