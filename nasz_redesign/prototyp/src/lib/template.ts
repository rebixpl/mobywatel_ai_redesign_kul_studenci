import type { Lang } from '../i18n';
import { addDays, formatLong, formatNumeric, formatShort, monthName } from './dates';

const TOKEN = /\{(?:([DM])([+-]\d+)(?::(num|long))?|rok)\}/g;

/**
 * Znaczniki: {D+6} "pon. 23.11", {D-5:num} "12.11.2026", {D+6:long} "poniedziałek 23 listopada",
 * {M-3} "sierpień", {rok} "2026". Nieznane znaczniki zostają bez zmian.
 */
export function fillTemplate(text: string, now: Date, lang: Lang = 'pl'): string {
  return text.replace(TOKEN, (match, unit: string | undefined, offset: string | undefined, fmt: string | undefined) => {
    if (match === '{rok}') return String(now.getFullYear());
    const n = Number(offset);
    if (unit === 'M') return fmt ? match : monthName(now, n, lang);
    const d = addDays(now, n);
    if (fmt === 'num') return formatNumeric(d);
    if (fmt === 'long') return formatLong(d, lang);
    return formatShort(d, lang);
  });
}
