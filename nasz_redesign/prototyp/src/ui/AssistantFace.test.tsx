import { render } from '@testing-library/react';
import { AssistantFace, gazeOffset } from './AssistantFace';

test('wzrok idzie w stronę palca, ale nie dalej niż do brzegu oka', () => {
  expect(gazeOffset(0, 0)).toEqual([0, 0]);
  const [x, y] = gazeOffset(-500, 0);
  expect(x).toBeCloseTo(-2.2);
  expect(y).toBeCloseTo(0);
  // blisko kuli oczy przesuwają się mniej
  expect(Math.abs(gazeOffset(40, 0)[0])).toBeLessThan(1);
  const [, down] = gazeOffset(0, 900);
  expect(down).toBeCloseTo(1.8);
});

test('buźka: oczy, oczy „^ ^” i cztery miny ust, ukryta przed czytnikiem', () => {
  const { container } = render(<AssistantFace />);
  const svg = container.querySelector('svg.ai-face')!;
  expect(svg.getAttribute('aria-hidden')).toBe('true');
  expect(svg.querySelectorAll('.f-open rect')).toHaveLength(2);
  expect(svg.querySelectorAll('.f-happy path')).toHaveLength(2);
  for (const m of ['f-smile', 'f-grin', 'f-flat', 'f-o']) expect(svg.querySelector(`.${m}`)).not.toBeNull();
});
