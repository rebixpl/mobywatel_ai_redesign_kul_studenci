import { plural } from '../../i18n';
import { fillTemplate } from '../../lib/template';
import { formatPLN } from '../../lib/text';
import type { Answer, Answers, AttachmentItem, ChoiceStep, TextStep } from '../types';

export const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`;

export function answerOf<K extends Answer['kind']>(a: Answers, stepId: string, kind: K): Extract<Answer, { kind: K }> | undefined {
  const x = a[stepId];
  return x && x.kind === kind ? (x as Extract<Answer, { kind: K }>) : undefined;
}

/** "3 faktury, 41 300 zł" */
export function invoicesSummary(items: AttachmentItem[], selected: string[]): string {
  const chosen = items.filter((i) => selected.includes(i.id));
  if (chosen.length === 0) return 'Bez załączników';
  const sum = chosen.reduce((acc, i) => acc + (i.amount ?? 0), 0);
  return `${chosen.length} ${plural('pl', chosen.length, ['faktura', 'faktury', 'faktur'])}, ${formatPLN(sum)}`;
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

/** Użytkownik może edytować tekst dosłownie. Znaczniki dat rozwijamy tylko w szablonie. */
export function replyText(step: TextStep, answers: Answers, now: Date, answer = answers[step.id]) {
  if (answer?.kind === 'text' && answer.edited) return answer.value;
  return fillTemplate(answer?.kind === 'text' ? answer.value : step.draft(answers), now);
}
