import { CASES } from '../domain/cases';
import type { CaseDef, DocumentDef, Persona, Source } from '../domain/types';
import { addDays, formatShort, relativeDue } from '../lib/dates';
import { fillTemplate } from '../lib/template';
import { formatPLN, plural } from '../lib/text';
import { matchRule, zusItem } from './rules';
import type { RuleId } from './rules';
import type { AssistantAction, AssistantInput, AssistantProvider, AssistantReply } from './types';

export { matchRule };

type Draft = Omit<AssistantReply, 'mode'>;

const NO_ANSWER =
  'Na to pytanie nie mam przygotowanej odpowiedzi w tej wersji. Zobacz Usługi albo zapytaj o swoją sprawę, dokumenty lub terminy.';

const showDocument = (documentId: string): AssistantAction => ({ kind: 'openDocument', documentId, label: 'Pokaż dokument' });

function doc(persona: Persona, id: string): DocumentDef | undefined {
  return persona.documents.find((d) => d.id === id);
}

function field(d: DocumentDef | undefined, label: string): string | undefined {
  return d?.fields.find((f) => f.label === label)?.value;
}

/** Sprawa z kontekstu rozmowy, a bez niego sprawa główna osoby. */
function caseFor(input: AssistantInput): CaseDef {
  const fromContext = input.context?.caseId ? CASES[input.context.caseId] : undefined;
  return fromContext?.personaId === input.persona.id ? fromContext : CASES[input.persona.heroCaseId]!;
}

/** Po wysłaniu termin przestaje być ważny: mówimy, co dalej. */
function afterSend(def: CaseDef, input: AssistantInput): string | null {
  const status = input.caseStates[def.id]?.status;
  if (status === 'delivered') return `${def.deliveredLabel}. ${def.deliveredNote}`;
  return status === 'sent' ? `${def.sentTitle}. ${def.afterNote}` : null;
}

/** „pon. 23.11" bez łamania wiersza po skrócie dnia. */
function day(now: Date, days: number): string {
  return formatShort(addDays(now, days)).replace(' ', '\u00a0');
}

function deadline(def: CaseDef, now: Date): string {
  return `${day(now, def.deadlineInDays)}, ${relativeDue(def.deadlineInDays)}`;
}

function caseReply(rule: 'case-what' | 'case-ignore' | 'case-how', input: AssistantInput): Draft {
  const def = caseFor(input);
  const fill = (s: string) => fillTemplate(s, input.now);
  const open: AssistantAction[] = [{ kind: 'openCase', caseId: def.id, label: 'Otwórz sprawę' }];
  const sources = def.sources.map((s) => ({ ...s, label: fill(s.label) }));
  const done = afterSend(def, input);
  if (rule === 'case-what') {
    const status = done ?? `Termin: ${deadline(def, input.now)}.`;
    return { text: `${fill(def.summary)} ${status}`, sources, actions: open };
  }
  if (rule === 'case-ignore') {
    const text = done
      ?? `Termin mija ${day(input.now, def.deadlineInDays)}. Nie wiem, co urząd zrobi po terminie w Twojej sprawie, więc nie będę zgadywać. Najbezpieczniej odpowiedzieć przed terminem.`;
    return { text, sources, actions: open };
  }
  const text = done ?? 'Przeprowadzę Cię przez to w kilku pytaniach. Na końcu wszystko sprawdzisz przed wysłaniem.';
  return { text, sources: [], actions: open };
}

function pointsReply(input: AssistantInput): Draft {
  const licence = doc(input.persona, 'prawo-jazdy');
  if (!licence) return { text: 'Nie widzę prawa jazdy w Twoich dokumentach.', sources: [], actions: [] };
  const n = Number(field(licence, 'Punkty karne') ?? 0);
  const count = n === 0
    ? 'Nie masz punktów karnych.'
    : `Masz ${n} ${plural(n, 'punkt karny', 'punkty karne', 'punktów karnych')}.`;
  const probation = field(licence, 'Okres próbny do') ? ' W okresie próbnym limit to 20 punktów.' : '';
  return { text: count + probation, sources: [{ label: 'mPrawo jazdy' }], actions: [showDocument(licence.id)] };
}

/** „Toyota Corolla 1.8 Hybrid (WX 4521K)" albo pusty tekst, gdy dokument opisuje kilka pojazdów. */
function vehicleName(d: DocumentDef): string {
  const model = field(d, 'Marka i model');
  const plate = field(d, 'Numer rejestracyjny');
  return model ? `${model}${plate ? ` (${plate})` : ''}` : '';
}

function vehicleReply(rule: 'oc' | 'inspection', input: AssistantInput): Draft {
  const vehicle = doc(input.persona, 'pojazd');
  const fill = (s: string) => fillTemplate(s, input.now);
  const name = vehicle ? vehicleName(vehicle) : '';
  const lines = (vehicle?.fields ?? [])
    .filter((f) => (rule === 'oc' ? /\bOC\b/.test(f.label) : f.label.startsWith('Badanie')))
    .map((f) => {
      const value = fill(f.value);
      if (rule === 'inspection') return `Badanie techniczne${name ? ` pojazdu ${name}` : ''} jest ważne do ${value}.`;
      return f.label === 'Ubezpieczenie OC' && name ? `OC pojazdu ${name}: ${value}.` : `${f.label}: ${value}.`;
    });
  if (!vehicle || lines.length === 0) {
    const what = rule === 'oc' ? 'ubezpieczenia OC' : 'daty badania technicznego';
    return { text: `Nie widzę ${what} w Twoich dokumentach.`, sources: [], actions: [] };
  }
  const source: Source = { label: rule === 'oc' ? 'Rejestr pojazdów (UFG)' : 'Rejestr pojazdów' };
  return { text: lines.join('\n'), sources: [source], actions: [showDocument(vehicle.id)] };
}

function idReply(input: AssistantInput): Draft {
  const id = doc(input.persona, 'mdowod');
  const until = field(id, 'Dowód ważny do');
  if (!id || !until) return { text: 'Nie widzę dowodu osobistego w Twoich dokumentach.', sources: [], actions: [] };
  return {
    text: `Twój dowód osobisty jest ważny do ${fillTemplate(until, input.now)}.`,
    sources: [{ label: 'mDowód' }],
    actions: [showDocument(id.id)],
  };
}

function studentReply(input: AssistantInput): Draft {
  const card = doc(input.persona, 'legitymacja');
  const until = field(card, 'Ważna do');
  if (!card || !until) return { text: 'Nie widzę legitymacji studenckiej w Twoich dokumentach.', sources: [], actions: [] };
  return {
    text: `Twoja legitymacja studencka jest ważna do ${fillTemplate(until, input.now)}.`,
    sources: [{ label: 'mLegitymacja' }],
    actions: [showDocument(card.id)],
  };
}

function zusReply(input: AssistantInput): Draft {
  const item = zusItem(input.persona)!;
  const days = item.dueInDays ?? 0;
  const when = `${day(input.now, days)}, ${relativeDue(days)}`;
  return {
    text: `${fillTemplate(item.title, input.now)}: ${formatPLN(item.amount ?? 0)}. Termin: ${when}.`,
    sources: item.sources.map((s) => ({ ...s, label: fillTemplate(s.label, input.now) })),
    actions: [],
  };
}

function build(rule: RuleId, input: AssistantInput): Draft {
  switch (rule) {
    case 'case-what':
    case 'case-ignore':
    case 'case-how':
      return caseReply(rule, input);
    case 'points':
      return pointsReply(input);
    case 'oc':
    case 'inspection':
      return vehicleReply(rule, input);
    case 'id-valid':
      return idReply(input);
    case 'student':
      return studentReply(input);
    case 'zus':
      return zusReply(input);
    case 'lost':
      return {
        text: 'Najpierw warto zastrzec dokument i PESEL. W prototypie te usługi są tylko pokazane.',
        sources: [],
        actions: [{ kind: 'openService', serviceId: 'zastrzez-dokument', label: 'Przejdź do usługi: Zastrzeż dokument' }],
      };
    case 'sms':
      return {
        text: 'Nie klikaj linków z wiadomości. Podejrzany SMS możesz zgłosić w usłudze Bezpiecznie w sieci.',
        sources: [],
        actions: [{ kind: 'openService', serviceId: 'bezpiecznie-w-sieci', label: 'Przejdź do usługi: Bezpiecznie w sieci' }],
      };
    case 'hello':
      return {
        text: ['Mogę pomóc na przykład w takich sprawach:', ...input.persona.assistantSuggestions.map((s) => `• ${s}`)].join('\n'),
        sources: [],
        actions: [],
      };
    case 'fallback':
      return { text: NO_ANSWER, sources: [], actions: [{ kind: 'openTab', tab: 'services', label: 'Otwórz Usługi' }] };
  }
}

export const scriptedProvider: AssistantProvider = {
  id: 'scripted',
  label: 'Przygotowane odpowiedzi',
  reply(input) {
    return Promise.resolve({ ...build(matchRule(input), input), mode: 'scripted' });
  },
};
