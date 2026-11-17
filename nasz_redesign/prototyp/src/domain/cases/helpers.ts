import { formatPLN } from '../../lib/text';
import type { Answer, Answers, AttachmentItem, ChoiceStep } from '../types';

export const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`;

export function answerOf<K extends Answer['kind']>(a: Answers, stepId: string, kind: K): Extract<Answer, { kind: K }> | undefined {
  const x = a[stepId];
  return x && x.kind === kind ? (x as Extract<Answer, { kind: K }>) : undefined;
}

/** "faktura" / "faktury" / "faktur" */
export function pluralFaktura(n: number): string {
  if (n === 1) return 'faktura';
  const d = n % 10;
  const t = n % 100;
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? 'faktury' : 'faktur';
}

/** "3 faktury, 41 300 zł" */
export function invoicesSummary(items: AttachmentItem[], selected: string[]): string {
  const chosen = items.filter((i) => selected.includes(i.id));
  if (chosen.length === 0) return 'Bez załączników';
  const sum = chosen.reduce((acc, i) => acc + (i.amount ?? 0), 0);
  return `${chosen.length} ${pluralFaktura(chosen.length)}, ${formatPLN(sum)}`;
}

/** Tytuły wybranych załączników, rozdzielone przecinkiem. */
export function attachmentTitles(items: AttachmentItem[], selected: string[]): string {
  const chosen = items.filter((i) => selected.includes(i.id));
  return chosen.length === 0 ? 'Bez załączników' : chosen.map((i) => i.title).join(', ');
}

export function optionTitle(step: ChoiceStep, a: Answers): string {
  const ans = answerOf(a, step.id, 'choice');
  return step.options.find((o) => o.id === ans?.optionId)?.title ?? '–';
}

export const textSource = (a: Answers, stepId: string) =>
  answerOf(a, stepId, 'text')?.edited ? 'Twoja treść' : 'szkic asystenta';

export const textValue = (a: Answers, stepId: string) => answerOf(a, stepId, 'text')?.value ?? '–';
