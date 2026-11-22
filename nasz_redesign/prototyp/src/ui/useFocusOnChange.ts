import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

/** Gdy `value` się zmieni (nie przy pierwszym renderze), fokus idzie na `ref`: kliknięty przycisk zniknął, więc klawiatura nie spada na początek strony. */
export function useFocusOnChange(value: unknown, ref: RefObject<HTMLElement>) {
  const prev = useRef(value);
  useEffect(() => {
    if (Object.is(prev.current, value)) return;
    prev.current = value;
    ref.current?.focus();
  }, [value, ref]);
}
