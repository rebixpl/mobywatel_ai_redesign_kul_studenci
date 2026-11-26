import { CASES } from '../domain/cases';
import { caseReducer, initialCaseState } from '../domain/caseEngine';
import { PERSONAS } from '../domain/personas';
import type { CaseDef, CaseState } from '../domain/types';
import type { ChatMessage } from '../state/types';
import { happyAnswer } from '../test/render';
import { activeGuideId, guideCaseId, guideIntro, heroQuestions, isGuideAnswer, nextGuideMessage } from './guide';
import type { AgentRef } from './types';

const now = new Date(2026, 10, 17, 9, 41);
const AT = now.toISOString();

const started = (def: CaseDef) => caseReducer(def, initialCaseState(def), { type: 'start', at: AT });
const answer = (def: CaseDef, s: CaseState, i: number) =>
  caseReducer(def, s, { type: 'answer', stepId: def.steps[i]!.id, answer: happyAnswer(def.steps[i]!, s.answers), at: AT });
const allAnswered = (def: CaseDef) => def.steps.reduce((s, _, i) => answer(def, s, i), started(def));
const bot = (agent: AgentRef, id = `m${Math.random()}`): ChatMessage => ({ id, role: 'assistant', text: 'x', at: AT, agent });
const human = (text: string, agent?: AgentRef): ChatMessage => ({ id: `u${Math.random()}`, role: 'user', text, at: AT, agent });

describe.each(Object.values(CASES).map((d) => [d.id, d] as const))('%s', (_id, def) => {
  const persona = PERSONAS[def.personaId];

  test('wstęp: ✓ przy danych z rejestrów, ○ przy każdym pytaniu', () => {
    const text = guideIntro(def, started(def), persona, now, 'pl');
    expect(text.match(/✓/g)?.length ?? 0).toBe(def.review.filter((r) => !r.editStepId).length);
    expect(text.match(/○/g)?.length).toBe(def.steps.length);
  });

  test('po „nie” w potwierdzeniu: wiadomość co dalej, a „Wróć do pytania” pyta jeszcze raz', () => {
    const at = def.steps.findIndex((st) => st.kind === 'confirm');
    expect(at).toBeGreaterThanOrEqual(0);
    const stepId = def.steps[at]!.id;
    let s = started(def);
    for (let i = 0; i < at; i++) s = answer(def, s, i);
    s = caseReducer(def, s, { type: 'answer', stepId, answer: { kind: 'confirm', value: false }, at: AT });
    expect(s.status).toBe('exited');
    const chat = [bot({ kind: 'step', caseId: def.id, stepId }), human('nie', { kind: 'answer', caseId: def.id, stepId })];
    const exit = nextGuideMessage(def, s, chat, now, 'pl');
    expect(exit?.agent).toEqual({ kind: 'exit', caseId: def.id, stepId });
    const withExit = [...chat, bot(exit!.agent, 'e')];
    expect(nextGuideMessage(def, s, withExit, now, 'pl')).toBeNull();
    expect(activeGuideId(withExit, def.id)).toBe('e');
    const back = caseReducer(def, s, { type: 'reopen' });
    expect(nextGuideMessage(def, back, [...withExit, human('Wróć do pytania', { kind: 'answer', caseId: def.id, stepId })], now, 'pl')?.agent)
      .toEqual({ kind: 'step', caseId: def.id, stepId });
  });

  test('kolejne wiadomości: krok po kroku, potem karta zgody', () => {
    let s = started(def);
    const intro = bot({ kind: 'intro', caseId: def.id });
    expect(nextGuideMessage(def, s, [intro], now, 'pl')?.agent).toEqual({ kind: 'step', caseId: def.id, stepId: def.steps[0]!.id });
    const first = bot({ kind: 'step', caseId: def.id, stepId: def.steps[0]!.id });
    expect(nextGuideMessage(def, s, [intro, first], now, 'pl')).toBeNull();
    s = answer(def, s, 0);
    const reply = human('odpowiedź', { kind: 'answer', caseId: def.id, stepId: def.steps[0]!.id });
    const next = nextGuideMessage(def, s, [intro, first, reply], now, 'pl');
    expect(next?.agent).toEqual(def.steps[1]
      ? { kind: 'step', caseId: def.id, stepId: def.steps[1].id }
      : { kind: 'consent', caseId: def.id });
    const done = allAnswered(def);
    expect(nextGuideMessage(def, done, [intro], now, 'pl')?.agent).toEqual({ kind: 'consent', caseId: def.id });
  });

  test('„Zmień” ze sprawdzenia wraca do kroku, a po odpowiedzi znów do karty', () => {
    const last = def.steps.length - 1;
    const consent = bot({ kind: 'consent', caseId: def.id });
    let s = caseReducer(def, allAnswered(def), { type: 'edit', stepId: def.steps[last]!.id });
    expect(nextGuideMessage(def, s, [consent], now, 'pl')?.agent).toEqual({ kind: 'step', caseId: def.id, stepId: def.steps[last]!.id });
    s = answer(def, s, last);
    const again = [consent, bot({ kind: 'step', caseId: def.id, stepId: def.steps[last]!.id }), human('x', { kind: 'answer', caseId: def.id, stepId: def.steps[last]!.id })];
    expect(nextGuideMessage(def, s, again, now, 'pl')?.agent).toEqual({ kind: 'consent', caseId: def.id });
  });

  test('po wysłaniu i przed startem nic nie dopisuje', () => {
    const intro = bot({ kind: 'intro', caseId: def.id });
    expect(nextGuideMessage(def, initialCaseState(def), [intro], now, 'pl')).toBeNull();
    const sent = caseReducer(def, allAnswered(def), { type: 'submit', at: AT, online: true, submissionId: 's', reference: 'R/1' });
    expect(sent.status).toBe('sent');
    expect(nextGuideMessage(def, sent, [intro], now, 'pl')).toBeNull();
  });
});

const jan = CASES['jan-vat']!;

test('zwykła wiadomość człowieka czeka na dostawcę; po jego odpowiedzi krok wraca', () => {
  const s = started(jan);
  const step = bot({ kind: 'step', caseId: jan.id, stepId: jan.steps[0]!.id });
  const asked = human('Co to za sprawa?');
  expect(nextGuideMessage(jan, s, [step, asked], now, 'pl')).toBeNull();
  const reply: ChatMessage = { id: 'r', role: 'assistant', text: 'Odpowiedź', at: AT };
  expect(nextGuideMessage(jan, s, [step, asked, reply], now, 'pl')?.agent).toEqual({ kind: 'step', caseId: jan.id, stepId: jan.steps[0]!.id });
});

test('po odłożeniu kroku prowadzenie stoi do następnej wiadomości człowieka', () => {
  const s = started(jan);
  const paused = bot({ kind: 'paused', caseId: jan.id });
  expect(nextGuideMessage(jan, s, [paused], now, 'pl')).toBeNull();
  const chat = [paused, human('wracam'), { id: 'r', role: 'assistant' as const, text: 'ok', at: AT }];
  expect(nextGuideMessage(jan, s, chat, now, 'pl')?.agent).toEqual({ kind: 'step', caseId: jan.id, stepId: jan.steps[0]!.id });
});

test('po odłożeniu przycisk „Wracam do pytania” wraca do bieżącego kroku bez pisania', () => {
  const s = started(jan);
  const paused = bot({ kind: 'paused', caseId: jan.id });
  const back = human('Wracam do pytania', { kind: 'answer', caseId: jan.id, stepId: jan.steps[0]!.id });
  expect(nextGuideMessage(jan, s, [paused, back], now, 'pl')?.agent).toEqual({ kind: 'step', caseId: jan.id, stepId: jan.steps[0]!.id });
});

test('ten sam stan i czat dają to samo id', () => {
  const s = started(jan);
  const chat = [bot({ kind: 'intro', caseId: jan.id }, 'i')];
  expect(nextGuideMessage(jan, s, chat, now, 'pl')!.id).toBe(nextGuideMessage(jan, s, chat, now, 'pl')!.id);
});

test('activeGuideId: z dwóch dymków tego samego kroku aktywny jest nowszy', () => {
  const a = bot({ kind: 'step', caseId: jan.id, stepId: jan.steps[0]!.id }, 'a');
  const b = bot({ kind: 'step', caseId: jan.id, stepId: jan.steps[0]!.id }, 'b');
  expect(activeGuideId([a, human('?'), b], jan.id)).toBe('b');
});

test('guideCaseId i isGuideAnswer', () => {
  expect(guideCaseId([])).toBeUndefined();
  const chat = [bot({ kind: 'intro', caseId: jan.id }), human('pytanie'), { id: 'r', role: 'assistant' as const, text: 'ok', at: AT }];
  expect(guideCaseId(chat)).toBe(jan.id);
  expect(isGuideAnswer(human('x', { kind: 'answer', caseId: jan.id, stepId: 's' }))).toBe(true);
  expect(isGuideAnswer(human('x'))).toBe(false);
});

test('activeGuideId: po odłożeniu sprawy aktywna jest tylko wiadomość o szkicu', () => {
  const a = bot({ kind: 'step', caseId: jan.id, stepId: jan.steps[0]!.id }, 'a');
  expect(activeGuideId([a, bot({ kind: 'paused', caseId: jan.id }, 'p')], jan.id)).toBe('p');
});

describe('heroQuestions', () => {
  test('Jan przed startem: ile pytań zostało i ile to potrwa', () =>
    expect(heroQuestions(jan, initialCaseState(jan), 'pl')).toBe('Zostały 4 pytania · ok. 2 min'));
  test('po odpowiedzi liczba pytań spada, odmiana też', () => {
    expect(heroQuestions(jan, answer(jan, started(jan), 0), 'pl')).toBe('Zostały 3 pytania · ok. 2 min');
    const oneLeft = [0, 1, 2].reduce((s, i) => answer(jan, s, i), started(jan));
    expect(heroQuestions(jan, oneLeft, 'pl')).toBe('Zostało 1 pytanie · ok. 1 min');
  });
  test('po wysłaniu nic', () => {
    const sent = caseReducer(jan, allAnswered(jan), { type: 'submit', at: AT, online: true, submissionId: 's', reference: 'R/1' });
    expect(heroQuestions(jan, sent, 'pl')).toBeNull();
  });
  test('po angielsku przetłumaczone', () =>
    expect(heroQuestions(jan, initialCaseState(jan), 'en')).toBe('4 questions left · about 2 min'));
});
