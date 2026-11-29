import { replyText } from '../domain/cases/helpers';
import { speechNumbers } from './speechNumbers';
import type { Answer, Answers, AttachmentsStep, StepDef } from '../domain/types';
import { translate, type Lang } from '../i18n';
import { fillTemplate } from '../lib/template';
import { formatPLN, normalize } from '../lib/text';

const words = (s: string) => normalize(s).replace(/[^\p{L}\d ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const yes = /^(?:tak|tak oczywiscie|zgadza sie|potwierdzam|oczywiscie|yes|correct|так|підтверджую)$/u;

function decisionRequest(text: string) {
  return text
    .replace(/ (?:i |a potem |potem )?(?:kontynuuj(?: dalej)?|przejdz dalej|pokaz(?: mi)? (?:tresc(?: odpowiedzi)?|szkic))$/u, '')
    .replace(/^(?:(?:tak|ok|okej|dobra|dobrze|oczywiscie|prosze|no to) )+/u, '')
    .replace(/^(?:chce )?zebys (?:dolaczyl|dolaczyla) /u, 'dolacz ')
    .replace(/^chce /u, '')
    .replace(/ prosze$/u, '');
}

function choiceWords(text: string) {
  return words(text.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/gu, '$1').replace(/(\d)[,.]00(?=\s|$)/gu, '$1'))
    .replace(/\bblikiem\b/gu, 'blik').replace(/\bprzelewem\b/gu, 'przelew');
}

export function requestsSend(raw: string) {
  return !raw.includes('?') && /^(?:(?:tak|ok|dobrze|prosze|w porzadku|tak jest w porzadku) )?(?:(?:podpisz i|juz) )?(?:wyslij(?: to| odpowiedz| pismo| do urzedu| juz)*|send(?: it| now)?|надішли(?: це)?)$/u.test(words(raw));
}

/** Na prośbę o odczyt podajemy dane z bieżącego kroku, także w trakcie edycji szkicu. */
export function readStep(raw: string, step: StepDef, answers: Answers, pending: Answer | undefined, now: Date, lang: Lang) {
  const tr = (s: string) => fillTemplate(translate(lang, s), now, lang);
  const question = words(raw);
  if (/^(?:dlaczego|po co|po co to|dlaczego o to pytasz|why|why do you ask|чому|навіщо)$/u.test(question)) return tr(step.why);
  const options = /^(?:jakie (?:sa |mam )?opcje|co (?:moge|mam) wybrac|what are my options|які є варіанти)$/u.test(question);
  if (options && step.kind === 'confirm') return [tr(step.yes), tr(step.no)].join(' · ');
  if (!options && !/^(?:(?:i (?:don t|dont|cannot|can t|cant) see|show me|read)(?: the| this)? (?:content|text|card)|(?:nie widze|pokaz|przeczytaj)(?: mi)?(?: tej| te| ta)? (?:tresci|tresc|karte|karty)|(?:не бачу|покажи|прочитай)(?: мені)? (?:текст|тексту|картку|вміст))$/u.test(question)) return;
  switch (step.kind) {
    case 'confirm': return step.facts.map(f => tr(f.label) + ': ' + tr(f.value)).join('\n');
    case 'text': return replyText(step, answers, now, pending ?? answers[step.id]);
    case 'choice': return step.options.map(o => '• ' + [tr(o.title), o.meta && tr(o.meta)].filter(Boolean).join(' — ')).join('\n');
    case 'attachments': return step.items.map(i => '• ' + [tr(i.title), tr(i.meta), i.amount !== undefined && formatPLN(i.amount), i.flag && tr(i.flag)].filter(Boolean).join(' — ')).join('\n');
    case 'upload': return tr(step.description);
  }
}

/** Rozpoznajemy tylko decyzje pasujące do pytania, które osoba widzi na karcie. */
export function guideAnswer(step: StepDef, raw: string, answers: Answers, lang: Lang, pending?: Answer): Answer | undefined {
  const text = words(raw);
  const politeRequest = /^(?:czy (?:mozesz|moglbys|moglabys)|mozesz|moglbys|moglabys) (?:mi )?(?=(?:dolaczyc|zalaczyc|dodac) )/u;
  if (raw.includes('?') && !(step.kind === 'attachments' && politeRequest.test(text))) return;
  const label = (s: string) => [s, translate(lang, s)].some(v => words(v) === text);
  const negative = text === 'nie' || text === 'ні' || (lang === 'en' && text === 'no');
  if (pending?.kind === step.kind && /^(?:dalej|next|далі)$/u.test(text)) return pending;
  const request = decisionRequest(step.kind === 'attachments' ? text.replace(politeRequest, '') : text);
  const labelWithoutYes = (s: string) => decisionRequest(words(translate(lang, s)));
  switch (step.kind) {
    case 'confirm':
      if (step.facts.some(f => f.label === 'Adres')) {
        if (/^(?:moj )?adres (?:sie zmienil|zmienil sie|jest nieaktualny)$/u.test(text)) return { kind: 'confirm', value: false };
        if (/^(?:jednak )?(?:(?:moj )?adres (?:sie nie zmienil|nie zmienil sie|jest aktualny|jest poprawny)|dane (?:sa aktualne|sie zgadzaja)|(?:nie trzeba|nie musze) zmieniac adresu)$/u.test(text)) return { kind: 'confirm', value: true };
      }
      if (label(step.yes) || yes.test(text) || yes.test(request) || (request && labelWithoutYes(step.yes) === request) || /^(?:(?:tak )?(?:to moja sprawa|to moje pismo|(?:to pismo )?dotyczy mnie(?: i (?:tej|mojej) ulgi)?|to (?:jest )?moja ulga))$/u.test(text)) return { kind: 'confirm', value: true };
      if (label(step.no) || words(translate(lang, step.no)) === request || negative) return { kind: 'confirm', value: false };
      break;
    case 'attachments': {
      const all = step.items.map(i => i.id);
      const decision = step.decision;
      const choice = request.replace(/^(?:dolacz|dolaczyc|zalacz(?:yc)?|dodaj|dodac|wyslij|wybieram)(?: mi)?(?: |$)/u, '');
      const selection = /^(?:(wszystkie|tylko) )?(\d+|trzy|dwie|dwa|oba|obie)(?: (?:faktury|zalaczniki))?$/u.exec(choice);
      const count = selection?.[2] === 'trzy' ? 3 : /^(?:dwie|dwa|oba|obie)$/u.test(selection?.[2] ?? '') ? 2 : Number(selection?.[2]);
      const omitFlagged = /^(?:nie dolaczaj|nie zalaczaj|pomin)(?: jej| ja| te fakture)?$/u.test(text);
      if (decision && (label(decision.no) || negative || omitFlagged || (selection?.[1] !== 'wszystkie' && count === all.length - 1))) {
        return { kind: 'attachments', selected: all.filter(id => id !== decision.itemId) };
      }
      const includeFlagged = /^(?:dolacz(?:yc)?|zalacz(?:yc)?|dodaj|dodac)(?: |$)/u.test(request) && (choice === '' || /^(?:ja|te fakture|ta fakture|te trzecia(?: fakture)?|rowniez ja|takze ja|tez ja)(?: tez| rowniez| do pozostalych)?$/u.test(choice));
      const includeAll = /^(?:wszystko|wszystkie|komplet)(?: faktury| faktur| zalaczniki)?$/u.test(choice);
      if ((decision && (label(decision.yes) || yes.test(text) || includeFlagged)) || includeAll || count === all.length) {
        return { kind: 'attachments', selected: all };
      }
      if (!decision) {
        if (/^(?:dalej bez zalacznikow|bez zalacznikow|nic nie dolaczaj|no attachments|without attachments|без вкладень)$/u.test(text)) {
          return { kind: 'attachments', selected: [] };
        }
        const named = choice.replace(/^tylko /u, '').split(/ (?:i|oraz|and|та) /u);
        const selected = named.map(name => step.items.find(item => [item.title, translate(lang, item.title)].some(v => words(v) === name)));
        if (selected.every(item => item !== undefined)) return { kind: 'attachments', selected: [...new Set(selected.map(item => item!.id))] };
      }
      break;
    }
    case 'choice': {
      const spoken = decisionRequest(choiceWords(raw).replace(/^(?:jednak|a jednak|actually) /u, '')).replace(/^(?:wybieram|wybierz|poprosze|zaplac|place|zaplace|wole|choose|select|обираю) /u, '');
      // Skrót musi jednoznacznie wskazywać jedną opcję na aktualnej karcie.
      const matchesTitle = (title: string) => {
        const name = choiceWords(title);
        return name === spoken || (spoken.length >= 3 && !/^(?:jak|lub|czy|nie|the|and|for)$/u.test(spoken) && (' ' + name + ' ').includes(' ' + spoken + ' '));
      };
      const matches = step.options.filter(option => [option.title, translate(lang, option.title)].some(title => {
        if (matchesTitle(title)) return true;
        // Transkrypcja może zapisać tę samą kwotę cyframi albo słownie.
        if (!/\d/u.test(title) || /\d/u.test(spoken)) return false;
        const [amount] = title.split(/\s+[–—-]\s+/u);
        return [amount!, title].some(label => choiceWords(speechNumbers(label, lang)) === spoken);
      }));
      if (matches.length === 1 && !matches[0]!.defer) return { kind: 'choice', optionId: matches[0]!.id };
      break;
    }
    case 'upload': {
      const photo = /\.(?:jpe?g|png|heic)$/iu.test(step.sampleFileName);
      const addLabel = photo ? 'Dodaj zdjęcie' : 'Dodaj plik';
      if ([step.question, translate(lang, step.question), addLabel, translate(lang, addLabel)].some(s => words(s) === request)) {
        return { kind: 'upload', fileName: step.sampleFileName };
      }
      break;
    }
    case 'text':
      if (label(step.keep) || words(translate(lang, step.keep)) === request || yes.test(request) || yes.test(text) || requestsSend(raw) || /^(?:tak )?(?:jest (?:w )?porzadku|w porzadku|akceptuje(?: tresc)?|zatwierdzam(?: tresc)?|tresc jest dobra|looks good|все добре|ok)$/u.test(text)) {
        const current = pending ?? answers[step.id];
        return current?.kind === 'text' ? current : { kind: 'text', value: step.draft(answers), edited: false };
      }
  }
}

// Prośba może zawierać zgodę i od razu wybór z kolejnej karty.
export function confirmationTurn(step: StepDef, next: StepDef | undefined, raw: string, answers: Answers, lang: Lang) {
  if (step.kind !== 'confirm' || !next || !['attachments', 'choice', 'upload'].includes(next.kind) || raw.includes('?')) return;
  const text = words(raw);
  const match = /(?:^| )((?:nie dolaczaj|nie zalaczaj|pomin|dolacz|zalacz|dodaj|wybieram|wybierz|place|attach|include|choose|select|додай|обираю) .+)$/u.exec(text);
  if (!match) return;
  const followUp = match[1]!;
  if (!guideAnswer(next, followUp, answers, lang)) return;
  const prefix = text.slice(0, text.length - followUp.length).trim().replace(/(?:^| )(?:i|oraz|ale|potem|and|but|та)$/u, '').trim();
  if (!prefix || /^(?:prosze|jednak|please)$/u.test(prefix)) return { followUp };
  const confirm = guideAnswer(step, prefix, answers, lang);
  if (confirm?.kind === 'confirm') return { confirm, followUp };
}

export function guideLabels(step: StepDef): string[] {
  switch (step.kind) {
    case 'confirm': return [step.yes, step.no];
    case 'attachments': return step.decision ? [step.decision.yes, step.decision.no] : step.items.map(item => item.title);
    case 'choice': return step.options.filter(option => !option.defer).map(option => option.title);
    case 'upload': return [step.question];
    case 'text': return [step.keep];
  }
}

/** Korekta przed podpisem zachowuje pozostałe zaznaczenia. Niejasny wybór otwiera kartę plików. */
export function reviewAttachments(step: AttachmentsStep, saved: Answer, raw: string, lang: Lang) {
  if (saved.kind !== 'attachments') return;
  const request = words(raw).replace(/^(?:(?:a|tak|prosze|jednak|jeszcze|to|teraz|chce|chcialbym|chcialabym|zeby(?:s)?|czy mozesz|mozesz|mi|please) )+/u, '');
  const verb = /^(dolacz(?:yc|yl|yla)?|dodaj|dodac|dodal|dodala|wez|zalacz|attach|include|add|додай|usun|odlacz|pomin|remove|omit|прибери|nie dolaczaj) (.+)$/u.exec(request);
  if (!verb) return;
  const target = verb[2]!;
  const adding = !/^(usun|odlacz|pomin|remove|omit|прибери|nie)/u.test(verb[1]!);
  const named = step.items.filter(item => [item.title, translate(lang, item.title), item.flag].some(label => label && target.includes(words(label))));
  if (!named.length && !/faktur|zalacznik|plik|invoice|attachment|рахунок|вкладення|trzecia|brakujac|pominiet|^ja$|^it$/u.test(target)) return;
  let items = named;
  if (/^(?:wszystkie|all|усі)(?: (?:trzy|3|faktury|pliki|zalaczniki|invoices|attachments))*$/u.test(target)) items = step.items;
  else if (!items.length && /trzeci|third/u.test(target)) items = step.items.slice(2, 3);
  else if (!items.length && /brakujac|pominiet|pozostal|missing|^ja$|^it$|^(?:(?:tez|jeszcze) )?(?:ta|te|tamta) fakture(?: o ktorej|$)/u.test(target)) {
    const candidates = step.items.filter(i => saved.selected.includes(i.id) !== adding);
    if (candidates.length === 1) items = candidates;
  }
  if (!items.length || /oprocz|except|zamiast|instead| albo | lub | jesli | jezeli | unless | if /u.test(target)) return { edit: true as const };
  const selected = step.items.filter(i => items.includes(i) ? adding : saved.selected.includes(i.id)).map(i => i.id);
  return { answer: { kind: 'attachments' as const, selected } };
}

/** W podsumowaniu rozważamy tylko jednoznaczny wybór z pól dostępnych do edycji. */
export function reviewChoice(steps: StepDef[], raw: string, lang: Lang) {
  const phrase = normalize(raw).replace(/^(?:a )?(?:jednak |actually )?(?:zmien(?: mi)?(?: sposob platnosci| platnosc| urzad| kwote| rodzica| odbior)? na |switch to |change to |зміни на )/u, '');
  if (raw.includes('?')) return;
  const explicit = phrase !== normalize(raw) || /^(?:(?:a )?jednak |actually |wybieram |wybierz |wole |place |zaplace |choose |select |обираю )/u.test(phrase);
  const matches = steps.flatMap(step => {
    if (step.kind !== 'choice') return [];
    const answer = guideAnswer(step, phrase, {}, lang);
    if (answer?.kind !== 'choice') return [];
    const option = step.options.find(o => o.id === answer.optionId)!;
    if (!explicit && ![option.title, translate(lang, option.title)].some(title => words(title) === words(raw))) return [];
    return [{ step, answer, title: option.title }];
  });
  if (matches.length === 1) return matches[0];
}

export function defersChoice(step: StepDef, raw: string, lang: Lang) {
  return step.kind === 'choice' && step.options.some(o => o.defer &&
    ([o.title, translate(lang, o.title)].some(title => words(title) === words(raw)) ||
      /^(?:musze (?:to )?sprawdzic|sprawdze pozniej|i need to check|перевірю пізніше)$/u.test(words(raw))));
}

/** Wycofanie odmowy może ponownie otworzyć pytanie; dopiero jawne potwierdzenie zapisuje odpowiedź. */
export function exitCorrection(step: StepDef, raw: string, lang: Lang, previousUserText?: string) {
  if (step.kind !== 'confirm' || raw.includes('?')) return;
  const text = words(raw);
  const corrected = text.replace(/^(?:nie jednak |a jednak |jednak |w sumie jednak )/u, '');
  const answer = guideAnswer(step, corrected, {}, lang);
  if (answer?.kind === 'confirm' && answer.value && !yes.test(corrected)) return 'confirm';
  if (/^(?:a |nie )?jednak nie trzeba$/u.test(text) && step.facts.some(f => f.label === 'Adres')
    && /\badres\w*\b/u.test(words(previousUserText ?? ''))) return 'confirm';
  if (/^(?:jednak tak|jednak nie trzeba|jednak nie|pomylka|pomylilem sie|pomylilam sie|cofam to|wroc(?:my)? do pytania|wroc|go back|back to the question|повернись до питання)$/u.test(text) ||
    words(translate(lang, 'Wróć do pytania')) === text) return 'reopen';
}
