import { CASES } from './cases';
import { caseReducer as r, initialCaseState } from './caseEngine';
import { canSubmit, isReview, reviewRows, currentStage, heroAction } from './caseSelectors';
import { PERSONAS } from './personas';

const def = CASES['marta-us']!;
const at = '2026-11-17T09:41:00.000Z';
const run = (...actions: Parameters<typeof r>[2][]) => actions.reduce((s, a) => r(def, s, a), initialCaseState(def));
const toReview = () => run(
  { type: 'start', at },
  { type: 'answer', stepId: def.steps[0]!.id, answer: { kind: 'confirm', value: true }, at },
  { type: 'answer', stepId: def.steps[1]!.id, answer: { kind: 'attachments', selected: ['sciany', 'okna', 'dach'] }, at },
  { type: 'answer', stepId: def.steps[2]!.id, answer: { kind: 'text', value: 'x', edited: false }, at },
);

test('ścieżka sukcesu', () => {
  const s = toReview();
  expect(isReview(def, s)).toBe(true);
  expect(canSubmit(def, s)).toBe(true);
  const sent = r(def, s, { type: 'submit', at, online: true, submissionId: 'a1', reference: 'ED-2026-4471' });
  expect(sent.status).toBe('sent');
  expect(sent.reference).toBe('ED-2026-4471');
  expect(currentStage(def, sent)).toBe(3);
  expect(heroAction(def, sent)).toBeNull();
});

test('podwójne wysłanie nie tworzy drugiej wysyłki', () => {
  const once = r(def, toReview(), { type: 'submit', at, online: true, submissionId: 'a1', reference: 'R1' });
  const twice = r(def, once, { type: 'submit', at, online: true, submissionId: 'a2', reference: 'R2' });
  expect(twice).toBe(once);
  expect(twice.log.filter((l) => l.type === 'sent')).toHaveLength(1);
  expect(twice.attempts).toBe(1);
});

test('brak połączenia: sprawdzenie, potem jedno ponowienie z tym samym identyfikatorem', () => {
  let s = r(def, toReview(), { type: 'submit', at, online: false, submissionId: 'a1', reference: 'R1' });
  expect(s.status).toBe('unknown');
  expect(heroAction(def, s)).toBe('check');
  expect(r(def, s, { type: 'submit', at, online: true, submissionId: 'a2', reference: 'R2' })).toBe(s);
  s = r(def, s, { type: 'checkStatus', at, online: false });
  expect(s.status).toBe('unknown');
  s = r(def, s, { type: 'checkStatus', at, online: true });
  expect(s.status).toBe('notSent');
  s = r(def, s, { type: 'submit', at, online: true, submissionId: 'a2', reference: 'R2' });
  expect(s.status).toBe('sent');
  expect(s.submissionId).toBe('a1');
  expect(s.log.filter((l) => l.type === 'sent')).toHaveLength(1);
  expect(s.attempts).toBe(2);
});

test('„nie” na potwierdzeniu kończy bez wysyłki i da się wrócić', () => {
  let s = run({ type: 'start', at },
    { type: 'answer', stepId: def.steps[0]!.id, answer: { kind: 'confirm', value: false }, at });
  expect(s.status).toBe('exited');
  expect(canSubmit(def, s)).toBe(false);
  s = r(def, s, { type: 'reopen' });
  expect(s.status).toBe('draft');
  expect(s.answers[def.steps[0]!.id]).toBeUndefined();
});

test('poprawka ze sprawdzenia wraca do sprawdzenia i zmienia podsumowanie', () => {
  const now = new Date(2026, 10, 17);
  let s = toReview();
  expect(reviewRows(def, s, PERSONAS.marta, now).find((x) => x.label === 'Załączniki')!.value)
    .toMatch(/3 faktury, 41.300.zł/);
  s = r(def, s, { type: 'edit', stepId: def.steps[1]!.id });
  expect(s.stepIndex).toBe(1);
  s = r(def, s, { type: 'answer', stepId: def.steps[1]!.id, answer: { kind: 'attachments', selected: ['sciany', 'okna'] }, at });
  expect(isReview(def, s)).toBe(true);
  expect(reviewRows(def, s, PERSONAS.marta, now).find((x) => x.label === 'Załączniki')!.value)
    .toMatch(/2 faktury, 32.600.zł/);
});

test('wstecz zachowuje odpowiedzi i nie schodzi poniżej zera', () => {
  let s = toReview();
  s = r(def, s, { type: 'back' });
  expect(s.stepIndex).toBe(2);
  expect(Object.keys(s.answers)).toHaveLength(3);
  expect(r(def, run({ type: 'start', at }), { type: 'back' }).stepIndex).toBe(0);
});

test('nie da się wysłać niepełnej sprawy', () => {
  const s = run({ type: 'start', at });
  expect(r(def, s, { type: 'submit', at, online: true, submissionId: 'a', reference: 'R' })).toBe(s);
});

test('zapis szkicu, doręczenie i reset', () => {
  let s = run({ type: 'start', at }, { type: 'saveAndExit', at });
  expect(s.status).toBe('draft');
  expect(s.log.map((l) => l.type)).toEqual(['started', 'saved']);
  s = r(def, toReview(), { type: 'submit', at, online: true, submissionId: 'a1', reference: 'R1' });
  s = r(def, s, { type: 'advance', at });
  expect(s.status).toBe('delivered');
  expect(currentStage(def, s)).toBe(4);
  expect(r(def, s, { type: 'reset' })).toEqual(initialCaseState(def));
});

test('zapis szkicu zachowuje niezatwierdzoną odpowiedź bieżącego pytania, bez przejścia dalej', () => {
  const atText = run(
    { type: 'start', at },
    { type: 'answer', stepId: 'potwierdzenie', answer: { kind: 'confirm', value: true }, at },
    { type: 'answer', stepId: 'zalaczniki', answer: { kind: 'attachments', selected: ['sciany', 'okna', 'dach'] }, at },
  );
  const saved = r(def, atText, { type: 'saveAndExit', at, pending: { kind: 'text', value: 'Moja treść', edited: true } });
  expect(saved.stepIndex).toBe(atText.stepIndex);
  expect(saved.answers.tresc).toEqual({ kind: 'text', value: 'Moja treść', edited: true });
  // odpowiedź innego rodzaju niż bieżące pytanie jest pomijana
  const wrong = r(def, atText, { type: 'saveAndExit', at, pending: { kind: 'confirm', value: true } });
  expect(wrong.answers.tresc).toBeUndefined();
});

test('zapis szkicu nie zapisuje opcji „nie wiem” jako odpowiedzi', () => {
  const jan = CASES['jan-vat']!;
  let s = initialCaseState(jan);
  s = r(jan, s, { type: 'start', at });
  s = r(jan, s, { type: 'answer', stepId: 'potwierdzenie', answer: { kind: 'confirm', value: true }, at });
  const deferred = r(jan, s, { type: 'saveAndExit', at, pending: { kind: 'choice', optionId: 'nie-wiem' } });
  expect(deferred.answers.kwota).toBeUndefined();
  const picked = r(jan, s, { type: 'saveAndExit', at, pending: { kind: 'choice', optionId: 'kwota-1230' } });
  expect(picked.answers.kwota).toEqual({ kind: 'choice', optionId: 'kwota-1230' });
  expect(picked.stepIndex).toBe(1);
});

test('wstecz w trakcie poprawki ze sprawdzenia wraca do sprawdzenia, nie do poprzedniego pytania', () => {
  for (const i of [0, 1]) {
    const s = r(def, r(def, toReview(), { type: 'edit', stepId: def.steps[i]!.id }), { type: 'back' });
    expect(isReview(def, s)).toBe(true);
    expect(s.returnToReview).toBe(false);
  }
});
