import { StrictMode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { TabBar } from './TabBar';

// Przyciski stoją obok siebie po 100 px; pasek zaczyna się na x = 0.
function layout() {
  const labels = ['Dziś', 'Dokumenty', 'Usługi', 'Kod QR'];
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const i = labels.indexOf(this.textContent ?? '');
    const left = i >= 0 && this.tagName === 'BUTTON' ? i * 100 : 0;
    return { left, width: i >= 0 ? 100 : 400, top: 0, height: 60, right: left + 100, bottom: 60, x: left, y: 0, toJSON: () => ({}) } as DOMRect;
  });
}
afterEach(() => vi.restoreAllMocks());

// jsdom nie ma PointerEvent; bez niego zdarzenia nie niosą clientX, button ani pointerId.
beforeAll(() => {
  if (typeof window.PointerEvent === 'function') return;
  class FakePointerEvent extends MouseEvent {
    pointerId: number;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
    }
  }
  window.PointerEvent = FakePointerEvent as unknown as typeof PointerEvent;
});

test('przeciągnięcie palcem po pasku z Dziś na Kod QR wybiera Kod QR, raz', () => {
  layout();
  const onTab = vi.fn();
  const { container } = render(<TabBar tab="today" onTab={onTab} onAssistant={() => {}} />);
  const cap = container.querySelector('.n-cap')!;
  fireEvent.pointerDown(screen.getByRole('button', { name: 'Dziś' }), { pointerId: 1, button: 0, clientX: 50 });
  fireEvent.pointerMove(cap, { pointerId: 1, clientX: 200 });
  fireEvent.pointerMove(cap, { pointerId: 1, clientX: 340 });
  fireEvent.pointerUp(cap, { pointerId: 1, clientX: 340 });
  fireEvent.click(screen.getByRole('button', { name: 'Dziś' }));
  expect(onTab).toHaveBeenCalledTimes(1);
  expect(onTab).toHaveBeenCalledWith('qr');
});

test('krótkie stuknięcie nadal działa jak zwykły przycisk', () => {
  layout();
  const onTab = vi.fn();
  render(<TabBar tab="today" onTab={onTab} onAssistant={() => {}} />);
  const b = screen.getByRole('button', { name: 'Usługi' });
  fireEvent.pointerDown(b, { pointerId: 1, button: 0, clientX: 250 });
  fireEvent.pointerMove(b, { pointerId: 1, clientX: 252 });
  fireEvent.pointerUp(b, { pointerId: 1, clientX: 252 });
  fireEvent.click(b);
  expect(onTab).toHaveBeenCalledWith('services');
});

test('powrót na zakładkę nie odtwarza skoku kropli (także w StrictMode)', () => {
  render(<StrictMode><TabBar tab="today" onTab={() => {}} onAssistant={() => {}} /></StrictMode>);
  expect(screen.getByRole('navigation').querySelector('.n-cap')).not.toHaveClass('moved');
});
