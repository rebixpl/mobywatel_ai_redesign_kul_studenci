const NBSP = ' ';
const PL: Record<string, string> = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };

/** Małe litery, bez polskich znaków, pojedyncze spacje. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => PL[c] ?? c)
    .replace(/\s+/g, ' ')
    .trim();
}

export function byGender<T>(g: 'f' | 'm', f: T, m: T): T {
  return g === 'f' ? f : m;
}

function groupThousands(int: number): string {
  return String(int).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** "41 300 zł", "1 926,76 zł", "200,00 zł" (spacje niełamiące). */
export function formatPLN(amount: number, opts?: { decimals?: boolean }): string {
  const cents = Math.round(amount * 100);
  const int = Math.trunc(cents / 100);
  const frac = Math.abs(cents % 100);
  const showDecimals = opts?.decimals || frac !== 0;
  const body = showDecimals ? `${groupThousands(int)},${String(frac).padStart(2, '0')}` : groupThousands(int);
  return `${body}${NBSP}zł`;
}

/** Zostawia 4 ostatnie znaki: "••••••• 7765". */
export function maskSensitive(value: string): string {
  return `••••••• ${value.replace(/\s+/g, '').slice(-4)}`;
}

/** Odmiana po liczebniku: 1 → one, 2–4 (bez 12–14) → few, reszta → many. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const d = n % 10;
  const t = n % 100;
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many;
}

/** Nierozdzielny łącznik po literze przed cyfrą („PIT‑37”) i po jednoliterowym przedrostku („e‑Doręczenia”). */
export function keepHyphen(s: string): string {
  return s.replace(/(\p{L})-(\d)/gu, '$1\u2011$2').replace(/(^|[^\p{L}])(\p{L})-(\p{L})/gu, '$1$2\u2011$3');
}
