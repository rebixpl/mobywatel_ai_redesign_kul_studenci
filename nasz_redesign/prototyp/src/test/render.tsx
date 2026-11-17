import { render } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { AppProvider } from '../state/AppProvider';
import type { PersonaId } from '../domain/types';

type UserEvent = ReturnType<typeof userEvent.setup>;

export const TEST_NOW = new Date(2026, 10, 17, 9, 41);

/** Pamięć zgodna z interfejsem Storage, trzymana w Map. */
export function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
    key: (i: number) => Array.from(m.keys())[i] ?? null,
    get length() { return m.size; },
  } as Storage;
}

export function renderWithApp(
  ui: ReactElement,
  opts: { persona?: PersonaId; now?: Date; storage?: Storage | null } = {},
): RenderResult & { user: UserEvent; storage: Storage } {
  const storage = opts.storage ?? memoryStorage();
  const now = opts.now ?? TEST_NOW;
  const user = userEvent.setup();
  const result = render(
    <AppProvider storage={storage} now={() => now} initialPersona={opts.persona}>
      {ui}
    </AppProvider>,
  );
  return { ...result, user, storage };
}
