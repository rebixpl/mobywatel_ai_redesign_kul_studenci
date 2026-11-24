import { render } from '@testing-library/react';
import { Icon, IconSprite } from './Icon';

test('iskra AI jest w zestawie ikon i ma wypełnienie gradientem znaku AI', () => {
  const { container } = render(<><IconSprite /><Icon name="spark" /></>);
  const symbol = container.querySelector('symbol#i-spark');
  expect(symbol).not.toBeNull();
  expect(symbol!.innerHTML).toContain('var(--ai-fill)');
  expect(container.querySelector('linearGradient#ai-grad')).not.toBeNull();
  expect(container.querySelector('use[href="#i-spark"]')).not.toBeNull();
});
