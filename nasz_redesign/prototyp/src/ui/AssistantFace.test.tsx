import { render } from '@testing-library/react';
import { AssistantFace } from './AssistantFace';

test('buźka wita się tylko raz w sesji: przy pierwszym pokazaniu, nie po każdym powrocie', () => {
  const first = render(<AssistantFace />);
  expect(first.container.querySelector('svg.ai-face')).toHaveClass('greet');
  first.unmount();
  const again = render(<AssistantFace />);
  expect(again.container.querySelector('svg.ai-face')).not.toHaveClass('greet');
});

test('buźka: spokojne oczy i uśmiech, do powitania oczy „^ ^”; bez pętli min, ukryta przed czytnikiem', () => {
  const { container } = render(<AssistantFace />);
  const svg = container.querySelector('svg.ai-face')!;
  expect(svg.getAttribute('aria-hidden')).toBe('true');
  expect(svg.querySelectorAll('.f-open rect')).toHaveLength(2);
  expect(svg.querySelectorAll('.f-happy path')).toHaveLength(2);
  expect(svg.querySelector('.f-smile')).not.toBeNull();
  expect(svg.querySelector('.f-grin')).not.toBeNull();
  // bez śledzenia palca, puszczania oka, „myśli” i „dziwi się”
  for (const gone of ['.f-gaze', '.f-flat', '.f-o']) expect(svg.querySelector(gone)).toBeNull();
});
