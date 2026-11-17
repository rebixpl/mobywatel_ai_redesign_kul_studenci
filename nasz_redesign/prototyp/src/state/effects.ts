/** Czas symulowanej wysyłki. */
export const SEND_DELAY_MS = 900;

/** "ED-2026-4471": prefiks, rok z `now`, cztery cyfry. */
export function makeReference(prefix: string, now: Date, rand: () => number): string {
  return `${prefix}-${now.getFullYear()}-${1000 + Math.floor(rand() * 9000)}`;
}

export function makeId(rand: () => number): string {
  const part = () => Math.floor(rand() * 36 ** 6).toString(36).padStart(6, '0');
  return `${part()}${part()}`;
}
