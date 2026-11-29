import { CASES } from '../domain/cases';
import { caseReducer, initialCaseState } from '../domain/caseEngine';
import type { Answer, StepDef } from '../domain/types';
import { translate, type Lang } from '../i18n';
import { defersChoice, guideAnswer, readStep, reviewChoice } from './guideAnswer';

function variants(step: StepDef, lang: Lang): [string, Partial<Answer>][] {
  const t = (s: string) => translate(lang, s);
  switch (step.kind) {
    case 'confirm': return [[t(step.yes), { value: true }], [t(step.no), { value: false }]];
    case 'choice': return step.options.filter(o => !o.defer).map(o => [t(o.title), { optionId: o.id }]);
    case 'text': return [[t(step.keep), { edited: false }]];
    case 'upload': return [[t(step.question), { fileName: step.sampleFileName }]];
    case 'attachments': {
      if (step.decision) return [[t(step.decision.yes), { selected: step.items.map(i => i.id) }],
        [t(step.decision.no), { selected: step.items.filter(i => i.id !== step.decision!.itemId).map(i => i.id) }]];
      return Array.from({ length: 2 ** step.items.length }, (_, mask) => {
        const items = step.items.filter((_, i) => mask & (1 << i));
        return [items.map(i => t(i.title)).join({ pl: ' i ', en: ' and ', uk: ' та ' }[lang]) ||
          { pl: 'bez załączników', en: 'without attachments', uk: 'без вкладень' }[lang], { selected: items.map(i => i.id) }];
      });
    }
  }
}

for (const def of Object.values(CASES)) {
  test.each(['pl', 'en', 'uk'] as const)(def.id + ' • wszystkie kombinacje wyborów (%s)', lang => {
    const at = '2026-11-29T12:00:00Z';
    let branches = [caseReducer(def, initialCaseState(def), { type: 'start', at })];
    for (const step of def.steps) {
      expect(readStep('Po co to?', step, {}, undefined, new Date(at), lang)).toBeTruthy();
      if (step.kind === 'choice') for (const option of step.options.filter(o => o.defer)) {
        const phrase = translate(lang, option.title);
        expect(defersChoice(step, phrase, lang)).toBe(true);
        expect(guideAnswer(step, phrase, {}, lang)).toBeUndefined();
      }
      const next = [];
      for (const state of branches) {
        expect(guideAnswer(step, 'Nie wiem, co mam wybrać?', state.answers, lang)).toBeUndefined();
        expect(readStep('show me the card', step, state.answers, undefined, new Date(at), lang)).toBeTruthy();
        for (const [text, expected] of variants(step, lang)) {
          const answer = guideAnswer(step, text, state.answers, lang);
          expect(answer, text).toMatchObject(expected);
          const updated = caseReducer(def, state, { type: 'answer', stepId: step.id, answer: answer!, at });
          if (answer?.kind === 'confirm' && !answer.value) expect(updated.status).toBe('exited');
          else next.push(updated);
        }
      }
      branches = next;
    }
    for (const state of branches) {
      expect(state.stepIndex).toBe(def.steps.length);
      expect(state.attempts).toBe(0);
    }
  });
}

test.each([
  ['ewa-dowod', 'Jednak wybieram Filaretów 44', 'filaretow'],
  ['kacper-mandat', 'Zmień sposób płatności na przelew', 'przelew'],
  ['bartek-pkk', 'Zmień na tata', 'tata'],
  ['zuzanna-krk', 'Wolę odbiór w sądzie', 'sad'],
  ['jan-vat', 'Jednak wybieram 1230 zł', 'kwota-1230'],
])('%s • zmiana zdania: %s', (id, text, expected) => {
  expect(reviewChoice(CASES[id]!.steps, text, 'pl')?.answer.optionId).toBe(expected);
});

test.each(['Czy mogę zapłacić blikiem?', 'Nie chcę już BLIKa', 'BLIK albo przelew', 'A co jeśli zmienię zdanie?', 'telefonie'])('dopytanie nie zmienia podsumowania: %s', text => {
  expect(reviewChoice(CASES['kacper-mandat']!.steps, text, 'pl')).toBeUndefined();
});
