import { normalize } from '../lib/text';
import type { Persona, TodayItem } from '../domain/types';
import type { AssistantInput } from './types';

export type RuleId =
  | 'case-what' | 'case-ignore' | 'case-how' | 'points' | 'oc' | 'inspection' | 'id-valid'
  | 'student' | 'zus' | 'lost' | 'sms' | 'hello' | 'fallback';

/**
 * Słowo kluczowe w tekście po `normalize`. Krótkie słowa („oc", „sms", „zus") tylko jako
 * całe słowa, żeby „oc" nie łapało „pomocy" ani „docieplenia". Dłuższe jako fragment.
 */
export function hasKeyword(text: string, keyword: string): boolean {
  if (keyword.length >= 4) return text.includes(keyword);
  return new RegExp(`(^|[^a-z0-9])${keyword}($|[^a-z0-9])`).test(text);
}

const any = (text: string, keywords: string[]) => keywords.some((k) => hasKeyword(text, k));

/** Składki ZUS z „Dziś" (ma je tylko Jan). */
export function zusItem(persona: Persona): TodayItem | undefined {
  return persona.today.find((i) => i.amount !== undefined && normalize(i.title).includes('skladki zus'));
}

interface Rule { id: RuleId; test: (text: string, input: AssistantInput) => boolean }

/** Kolejność jak w tabeli w tresci-person.md: pierwsza pasująca reguła wygrywa. */
const RULES: Rule[] = [
  {
    id: 'case-what',
    test: (t, i) =>
      any(t, ['co to za', 'co jest w', 'czego chce', 'o co chodzi', 'czy musze'])
      && (Boolean(i.context?.caseId) || any(t, ['pism', 'urzad', 'urzed', 'mandat', 'dowod traci'])),
  },
  { id: 'case-ignore', test: (t) => any(t, ['jesli nie', 'nie odpowiem', 'nie zaplace', 'co bedzie']) },
  { id: 'case-how', test: (t) => any(t, ['jak zaplacic', 'co mam zrobic', 'jak odpowiedziec', 'zlozyc wniosek']) },
  { id: 'points', test: (t) => any(t, ['punkt']) },
  { id: 'oc', test: (t) => any(t, ['oc', 'ubezpiecz']) },
  { id: 'inspection', test: (t) => any(t, ['badanie', 'przeglad']) },
  { id: 'id-valid', test: (t) => any(t, ['dowod']) && any(t, ['wazn', 'kiedy']) },
  { id: 'student', test: (t) => any(t, ['legitymacj']) },
  { id: 'zus', test: (t, i) => any(t, ['zus', 'skladk']) && zusItem(i.persona) !== undefined },
  { id: 'lost', test: (t) => any(t, ['zgubil', 'portfel', 'ukradl']) },
  { id: 'sms', test: (t) => any(t, ['sms', 'oszust', 'dziwn']) },
  { id: 'hello', test: (t) => any(t, ['czesc', 'dzien dobry', 'pomoz', 'w czym']) },
];

export function matchRule(input: AssistantInput): RuleId {
  const text = normalize(input.text);
  return RULES.find((r) => r.test(text, input))?.id ?? 'fallback';
}
