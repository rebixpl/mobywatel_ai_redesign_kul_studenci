import { plural } from '../i18n';

test('odmiana liczebników po polsku (jedna funkcja dla całej aplikacji)', () => {
  const f = (n: number) => plural('pl', n, ['nieprzeczytana', 'nieprzeczytane', 'nieprzeczytanych']);
  expect([0, 1, 2, 5, 12, 22, 25, 112].map(f)).toEqual([
    'nieprzeczytanych', 'nieprzeczytana', 'nieprzeczytane', 'nieprzeczytanych', 'nieprzeczytanych', 'nieprzeczytane', 'nieprzeczytanych', 'nieprzeczytanych',
  ]);
});
