import { renderHook } from '@testing-library/react';
import { useSpeech } from './useSpeech';

afterEach(() => { delete (window as { speechSynthesis?: unknown }).speechSynthesis; });

test('wyjście z ekranu przerywa czytanie na głos', () => {
  const cancel = vi.fn();
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [{ lang: 'pl-PL' }], cancel, speak: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() },
  });
  const { result, unmount } = renderHook(() => useSpeech());
  expect(result.current.available).toBe(true);
  unmount();
  expect(cancel).toHaveBeenCalled();
});
