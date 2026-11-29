import { requestsDraft } from './draftPreview';
import { CASES } from '../domain/cases';
import { normalize } from '../lib/text';
import type { PersonaState } from '../state/types';
import type { AssistantAction, AssistantInput, AssistantReply } from './types';
import { replyLanguage } from './language';

type Setting = { key: 'largeText' | 'contrast'; value: boolean };
type Result = AssistantReply & { settings: Setting[]; open?: AssistantAction };

export function referencedLetter(input: AssistantInput): string | undefined {
  if (input.context?.caseId) return CASES[input.context.caseId]?.letterId;
  for (const m of [...input.history].reverse()) {
    if (m.role !== 'assistant') continue;
    const link = m.sources?.find(s => s.link && 'letter' in s.link)?.link;
    if (link && 'letter' in link) return link.letter;
    if (m.actions?.some(a => a.kind === 'openLetter')) return;
    const caseId = m.agent && 'caseId' in m.agent ? m.agent.caseId : m.actions?.find(a => a.kind === 'openCase')?.caseId;
    if (caseId) return CASES[caseId]?.letterId;
  }
}

export function appCommand(input: AssistantInput, state: PersonaState): Result | undefined {
  const lang = replyLanguage(input);
  const say = (pl: string, uk: string, en: string) => ({ pl, uk, en })[lang];
  const text = normalize(input.text).replace(/[.!?]+$/, '').replace(/^(?:prosze|please|будь ласка)[, ]+/, '');
  const result: Result = { mode: 'scripted', settings: [], text: '', sources: [], actions: [] };
  const parts = text.split(/\s+(?:i|and|і|та)\s+/u);
  const letters = input.persona.inbox.filter(l => !state.deletedLetters.includes(l.id));
  const reference = input.context?.letterId ?? referencedLetter(input);
  const choices = input.history.at(-1)?.actions?.filter(a => a.kind === 'openLetter') ?? [];
  if (choices.length) {
    const order = [
      /^(?:pierwsze|to pierwsze|the first one|first|перший|1)$/u,
      /^(?:drugie|to drugie|the second one|second|другий|2)$/u,
    ];
    const choice = choices.find(a => normalize(a.label) === text) ?? choices[order.findIndex(re => re.test(text))];
    if (choice && letters.some(l => l.id === choice.letterId)) {
      result.text = choice.label;
      result.open = choice;
      result.sources = [{ label: choice.label, link: { letter: choice.letterId } }];
      return result;
    }
  }
  for (const part of parts) {
    if (/^(powieksz|zwieksz|zmniejsz) (tekst|czcionke)$|^(enlarge|increase|decrease) (the )?(text|font)( size)?$|^(збільш|зменш) (текст|шрифт)$/u.test(part)) {
      const value = !/^(zmniejsz|decrease|зменш)/u.test(part);
      result.settings.push({ key: 'largeText', value });
      result.text += value ? say('Większy tekst włączony. ', 'Текст збільшено. ', 'Larger text is on. ') : say('Przywracam zwykły tekst. ', 'Звичайний розмір тексту відновлено. ', 'Standard text size restored. ');
    } else if (/^(?:wlacz|wylacz) (?:wysoki )?kontrast$|^(?:enable|disable|turn on|turn off) high contrast$|^(?:увімкни|вимкни) високий контраст$/u.test(part)) {
      const value = !/^(wylacz|disable|turn off|вимкни)/u.test(part);
      result.settings.push({ key: 'contrast', value });
      result.text += value ? say('Wysoki kontrast włączony. ', 'Високий контраст увімкнено. ', 'High contrast is on. ') : say('Wysoki kontrast wyłączony. ', 'Високий контраст вимкнено. ', 'High contrast is off. ');
    } else if (/^(?:pokaz|otworz)(?: mi)?(?: moj)? (?:m?dowod)(?: osobisty)?$|^(?:open|show)(?: me)?(?: my)? id(?: card)?$|^(?:покажи|відкрий)(?: мені)?(?: моє)? (?:посвідчення|mdowód|mdowod)$/u.test(part)) {
      const doc = input.persona.documents.find(d => d.kind === 'mdowod');
      if (!doc) return;
      result.open = { kind: 'openDocument', documentId: doc.id, label: doc.title };
      result.text += say('Otwieram mDowód.', 'Відкриваю mDowód.', 'Opening mDowód.');
    } else if (!requestsDraft(part) && /^(pokaz|otworz|show|open|відкрий|покажи) .*?(pismo|list|letter|лист)(?:\s|$)/u.test(part)) {
      const latest = /ostatni|najnowsz|latest|last |most recent|останн|найновіш/u.test(part);
      let matches = latest ? letters.filter(l => !state.archivedLetters.includes(l.id)) : letters;
      const filter = part.split(/(?:pismo|list|letter|лист)\s+(?:od|z|from|від|з)\s+/u)[1];
      if (filter) {
        const terms = filter.replace(/^us$/, 'urzad skarbowy').replace(/urzedu/g, 'urzad').split(' ').map(w => w.slice(0, 5));
        matches = matches.filter(l => terms.every(w => normalize(l.from + ' ' + l.subject).includes(w)));
      }
      if (latest) {
        const days = Math.min(...matches.map(l => l.receivedDaysAgo));
        matches = matches.filter(l => l.receivedDaysAgo === days);
      } else if (!filter && reference && /(?:\bto |\bten |that |this |цей |цього )/u.test(part)) {
        matches = matches.filter(l => l.id === reference);
      }
      const options = matches.map(l => ({ kind: 'openLetter' as const, letterId: l.id, label: l.subject }));
      if (options.length === 1) {
        result.open = options[0];
        result.sources = [{ label: matches[0]!.subject, link: { letter: matches[0]!.id } }];
        result.text += say('Otwieram pismo', 'Відкриваю лист', 'Opening the letter') + ' „' + matches[0]!.subject + '”.';
      } else {
        result.actions = options;
        result.text += options.length ? say('Które pismo otworzyć?', 'Який лист відкрити?', 'Which letter should I open?') : say('Brak pasujących pism.', 'Відповідних листів немає.', 'No matching letters.');
      }
    } else if (reference && /(?:faktur|invoice|рахунк)/u.test(part) && /(?:brak|missing|бракує)/u.test(part)) {
      const letter = letters.find(l => l.id === reference);
      const step = letter?.caseId && CASES[letter.caseId]?.steps.find(s => s.kind === 'attachments');
      if (!letter) return;
      if (!letter.caseId || !step || step.kind !== 'attachments') {
        result.text += say('To pismo nie zawiera listy faktur.', 'У цьому листі немає переліку рахунків.', 'This letter has no invoice list.');
        result.sources = [{ label: letter.subject, link: { letter: letter.id } }];
        continue;
      }
      const answer = input.caseStates[letter.caseId]?.answers[step.id];
      const omitted = answer?.kind === 'attachments' ? step.items.filter(i => !answer.selected.includes(i.id)) : [];
      const flagged = step.items.find(i => i.flag);
      result.text += omitted.length ? say('Poza zestawem załączników', 'Не вибрано для додавання', 'Not selected for attachment') + ' — ' + omitted.map(i => i.title).join(', ') + '.' :
        say('W plikach są wszystkie faktury.', 'У файлах є всі рахунки.', 'All invoices are on file.') + (flagged ? ' ' + flagged.title + ' — ' + flagged.flag + '.' : '');
      result.sources = [{ label: letter.subject, link: { letter: letter.id } }];
    } else return;
  }
  result.text = result.text.trim();
  return result;
}
