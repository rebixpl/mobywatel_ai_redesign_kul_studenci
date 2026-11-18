import { cardFrames } from './stackFlip';

test('karta jedzie od starej pozycji do nowej', () => {
  expect(cardFrames(300, 240)).toEqual([{ transform: 'translateY(60px)' }, { transform: 'none' }]);
  expect(cardFrames(108, 162)).toEqual([{ transform: 'translateY(-54px)' }, { transform: 'none' }]);
});
