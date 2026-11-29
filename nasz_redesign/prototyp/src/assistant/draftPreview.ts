import { CASES } from '../domain/cases';
import { replyText } from '../domain/cases/helpers';
import { translate, type Lang } from '../i18n';
import { normalize } from '../lib/text';
import { guideCaseId } from './guide';
import type { AssistantInput, AssistantReply } from './types';

export function requestsDraft(raw: string) {
  const text = normalize(raw);
  // Odpowiedź wysyłana do urzędu i odpowiedź otrzymana z urzędu to dwa różne dokumenty.
  if (/odpowiedz\S* (?:z urzedu|od urzedu|urzedu)|reply from|відповідь від|\bnie (?:pokazuj|czytaj|pisz)|\bdo not (?:show|read)|не (?:показуй|читай)/u.test(text)) return false;
  const document = /\b(?:szkic\w*|odpowiedz(?:i|ia)?|wyjasnieni\w*|draft|reply)\b|\bpismo do urzedu\b|чернетк|відповід/u;
  const read = /\b(?:pokaz\w*|odczyta\w*|przeczyta\w*|napisz\w*|napisal\w*|napisac|przytocz\w*|podyktuj|wyswietl\w*|zobaczyc|uslyszec|jak brzmi|jaka jest tresc|tresc tej|co przygotowal\w*|co napis\w*|show|read|write|display|wording)\b|покажи|прочитай|напиши/u;
  return (document.test(text) && read.test(text)) || /\bco (?:mi |juz )?(?:napisal\w*|przygotowal\w*)\b.*\b(?:do|dla) urzedu\b/u.test(text);
}

export function draftPreview(input: AssistantInput, lang: Lang): AssistantReply {
  const caseId = input.context?.caseId ?? guideCaseId(input.history) ?? input.persona.heroCaseId;
  const def = CASES[caseId];
  const step = def?.personaId === input.persona.id && def.steps.find(s => s.kind === 'text');
  let text: string;
  if (step) {
    const state = input.caseStates[caseId];
    const answers = state?.answers ?? {};
    const saved = input.pendingDraft ?? answers[step.id];
    const missing = step.dependsOn && !answers[step.dependsOn] && saved?.kind !== 'text'
      ? def.steps.find(s => s.id === step.dependsOn) : undefined;
    if (missing) {
      const intro = { pl: 'Treść wyjaśnienia zależy od Twojego wyboru.', en: 'The wording depends on your choice.', uk: 'Текст пояснення залежить від вашого вибору.' };
      const choices = missing.kind === 'choice' ? missing.options.filter(o => !o.defer).map(o => translate(lang, o.title)) : [];
      text = [intro[lang], translate(lang, missing.question), ...choices].join('\n');
    } else {
      const heading = state?.reference || saved?.kind === 'text' ? 'Treść odpowiedzi' : 'Szkic asystenta';
      text = translate(lang, heading) + '\n\n' + replyText(step, answers, input.now, saved);
    }
  } else if (def?.personaId === input.persona.id && def.kind === 'payment') {
    text = { pl: 'Ta sprawa dotyczy płatności. Przed zatwierdzeniem zobaczysz kwotę i odbiorcę.',
      en: 'This case is a payment. You can review the amount and recipient before confirming.',
      uk: 'Ця справа стосується оплати. Перед підтвердженням ви побачите суму й отримувача.' }[lang];
  } else {
    text = { pl: 'W tej sprawie wypełniasz formularz. Przed zatwierdzeniem zobaczysz podsumowanie swoich odpowiedzi.',
      en: 'This case uses a form. You can review your answers before confirming.',
      uk: 'Для цієї справи потрібно заповнити форму. Перед підтвердженням ви побачите свої відповіді.' }[lang];
  }
  return { text, casePreview: true, mode: 'scripted', sources: [], actions: [] };
}
