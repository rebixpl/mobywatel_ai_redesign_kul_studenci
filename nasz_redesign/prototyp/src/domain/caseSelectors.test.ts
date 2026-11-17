import { CASES } from './cases';
import { caseReducer as r, initialCaseState } from './caseEngine';
import { heroAction, needsDecision, stageStates, currentStage } from './caseSelectors';
import type { CaseState } from './types';

const at = '2026-11-17T09:41:00.000Z';

test('heroAction w każdym stanie', () => {
  const def = CASES['marta-us']!;
  const base = initialCaseState(def);
  const withStatus = (status: CaseState['status']): CaseState => ({ ...base, status });
  expect(heroAction(def, withStatus('new'))).toBe('start');
  expect(heroAction(def, withStatus('draft'))).toBe('resume');
  expect(heroAction(def, withStatus('exited'))).toBe('resume');
  expect(heroAction(def, withStatus('notSent'))).toBe('resume');
  expect(heroAction(def, withStatus('unknown'))).toBe('check');
  expect(heroAction(def, withStatus('sent'))).toBeNull();
  expect(heroAction(def, withStatus('delivered'))).toBeNull();
  expect(needsDecision(def, withStatus('sent'))).toBe(false);
  expect(needsDecision(def, withStatus('new'))).toBe(true);
});

test('u Ewy po wysłaniu ruch należy do osoby', () => {
  const def = CASES['ewa-dowod']!;
  const sent: CaseState = { ...initialCaseState(def), status: 'sent' };
  expect(heroAction(def, sent)).toBe('details');
  expect(needsDecision(def, sent)).toBe(true);
  expect(currentStage(def, sent)).toBe(2);
});

test('etapy osi: zrobione, teraz, do zrobienia', () => {
  const def = CASES['kacper-mandat']!;
  const s = r(def, initialCaseState(def), { type: 'start', at });
  expect(stageStates(def, s)).toEqual(['done', 'now', 'todo', 'todo']);
  expect(stageStates(def, { ...s, status: 'sent' })).toEqual(['done', 'done', 'now', 'todo']);
});
