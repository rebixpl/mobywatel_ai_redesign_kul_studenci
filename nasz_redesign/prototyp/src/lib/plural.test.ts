import { plural } from './text';

test('odmiana liczebników', () => {
  const f = (n: number) => plural(n, 'nieprzeczytana', 'nieprzeczytane', 'nieprzeczytanych');
  expect(f(1)).toBe('nieprzeczytana');
  expect(f(2)).toBe('nieprzeczytane');
  expect(f(5)).toBe('nieprzeczytanych');
  expect(f(12)).toBe('nieprzeczytanych');
  expect(f(22)).toBe('nieprzeczytane');
});
