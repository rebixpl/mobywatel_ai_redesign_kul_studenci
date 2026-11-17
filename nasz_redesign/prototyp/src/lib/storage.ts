/** localStorage albo null, gdy przeglądarka go nie udostępnia albo rzuca (tryb prywatny, blokada). */
export function safeLocalStorage(): Storage | null {
  try {
    const s = window.localStorage;
    const probe = '__sdz_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}
