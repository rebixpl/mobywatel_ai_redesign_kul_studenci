import { CASES } from './index';
import { PERSONAS } from '../personas';
import { SERVICES } from '../services';
import { caseReducer, initialCaseState } from '../caseEngine';
import { reviewRows } from '../caseSelectors';
import type { CaseAction } from '../types';

const at = '2026-11-17T09:41:00.000Z';

test.each(Object.values(CASES))('$id jest spójna', (c) => {
  expect(PERSONAS[c.personaId].heroCaseId).toBe(c.id);
  expect(c.stages.length).toBeGreaterThanOrEqual(4);
  expect(c.stageAt.before).toBeLessThan(c.stageAt.sent);
  expect(c.stageAt.sent).toBeLessThan(c.stageAt.delivered);
  expect(c.steps[0]!.kind).toBe('confirm');
  expect(c.review.filter((x) => x.editStepId).every((x) => c.steps.some((s) => s.id === x.editStepId))).toBe(true);
  expect(c.steps.filter((s) => s.kind === 'text' && s.dependsOn).every((s) =>
    s.kind === 'text' && c.steps.some((x) => x.id === s.dependsOn))).toBe(true);
  expect(SERVICES.some((s) => s.id === c.serviceId)).toBe(true);
  if (c.letterId) expect(PERSONAS[c.personaId].inbox.some((l) => l.id === c.letterId)).toBe(true);
});

test('każda osoba ma dokładnie jedną sprawę', () => {
  expect(Object.keys(CASES).sort()).toEqual(['bartek-pkk', 'ewa-dowod', 'jan-vat', 'kacper-mandat', 'marta-us', 'zuzanna-krk']);
  for (const p of Object.values(PERSONAS)) expect(Object.values(CASES).filter((c) => c.personaId === p.id).map((c) => c.id)).toEqual([p.heroCaseId]);
});

test('zmiana kwoty u Jana usuwa zależny szkic', () => {
  const d = CASES['jan-vat']!;
  const [q1, q2, q3, q4] = d.steps.map((s) => s.id) as [string, string, string, string];
  const actions: CaseAction[] = [
    { type: 'start', at },
    { type: 'answer', stepId: q1, answer: { kind: 'confirm', value: true }, at },
    { type: 'answer', stepId: q2, answer: { kind: 'choice', optionId: 'kwota-1320' }, at },
    { type: 'answer', stepId: q3, answer: { kind: 'attachments', selected: ['faktura', 'przelew'] }, at },
    { type: 'answer', stepId: q4, answer: { kind: 'text', value: 'a', edited: false }, at },
  ];
  let s = actions.reduce((st, a) => caseReducer(d, st, a), initialCaseState(d));
  s = caseReducer(d, s, { type: 'edit', stepId: q2 });
  s = caseReducer(d, s, { type: 'answer', stepId: q2, answer: { kind: 'choice', optionId: 'kwota-1230' }, at });
  expect(s.answers[q4]).toBeUndefined();
  expect(s.stepIndex).toBe(3); // wraca do pytania o treść, nie do sprawdzenia
});

test('opcja „nie wiem” nie zapisuje odpowiedzi', () => {
  const d = CASES['jan-vat']!;
  const s0 = caseReducer(d, initialCaseState(d), { type: 'start', at });
  const s1 = caseReducer(d, s0, { type: 'answer', stepId: d.steps[1]!.id, answer: { kind: 'choice', optionId: 'nie-wiem' }, at });
  expect(s1).toBe(s0);
});

test('szkic treści Jana zależy od wybranej kwoty', () => {
  const d = CASES['jan-vat']!;
  const text = d.steps.find((s) => s.kind === 'text');
  if (text?.kind !== 'text') throw new Error('brak pytania o treść');
  expect(text.draft({ kwota: { kind: 'choice', optionId: 'kwota-1320' } })).toMatch(/prawidłowa kwota faktury FV 114\/2026 to 1 320,00 zł/);
  expect(text.draft({ kwota: { kind: 'choice', optionId: 'kwota-1230' } })).toMatch(/w moich dokumentach to 1 230,00 zł/);
});

test('sprawdzenie u Kacpra pokazuje kwotę i sposób płatności', () => {
  const d = CASES['kacper-mandat']!;
  const actions: CaseAction[] = [
    { type: 'start', at },
    { type: 'answer', stepId: d.steps[0]!.id, answer: { kind: 'confirm', value: true }, at },
    { type: 'answer', stepId: d.steps[1]!.id, answer: { kind: 'choice', optionId: 'blik' }, at },
  ];
  const s = actions.reduce((st, a) => caseReducer(d, st, a), initialCaseState(d));
  const rows = reviewRows(d, s, PERSONAS.kacper, new Date(2026, 10, 17));
  const plain = (v: string | undefined) => v?.replace(/ /g, ' ');
  expect(plain(rows.find((x) => x.label === 'Kwota')?.value)).toBe('200,00 zł');
  expect(rows.find((x) => x.label === 'Sposób płatności')?.value).toBe('BLIK');
  expect(rows.find((x) => x.label === 'Kto płaci')?.value).toBe('Kacper Zieliński');
  // Mandat wystawia policja, ale pieniądze idą do urzędu skarbowego (podatki.gov.pl).
  expect(rows.find((x) => x.label === 'Kto wystawił')?.value).toBe('Komenda Miejska Policji w Gdańsku');
  expect(rows.find((x) => x.label === 'Odbiorca płatności')?.value).toBe('Pierwszy Urząd Skarbowy w Opolu');
  expect(rows.find((x) => x.label === 'Komu')).toBeUndefined();
});

// Plan w czacie pokazuje wiersze bez „Zmień” jako „Mam już”; nie mogą zależeć od odpowiedzi (np. opłata zależna od formy).
test.each(Object.values(CASES))('$id: wiersze sprawdzenia bez kroku do zmiany nie zależą od odpowiedzi', (c) => {
  const p = PERSONAS[c.personaId];
  const last = Object.fromEntries(c.steps.flatMap((s) => (s.kind === 'choice' ? [[s.id, { kind: 'choice' as const, optionId: s.options.at(-1)!.id }]] : [])));
  for (const row of c.review.filter((r) => !r.editStepId)) expect([row.label, row.value(last, p)]).toEqual([row.label, row.value({}, p)]);
});
