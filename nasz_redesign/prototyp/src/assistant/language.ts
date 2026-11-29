import { DICT, LANGS, type Lang } from '../i18n';
import { normalize } from '../lib/text';
import type { AssistantAction, AssistantInput } from './types';

const ukrainianPrompts = new Set(Object.values(DICT.uk));
const englishPrompts = new Set(Object.values(DICT.en));
const spokenLanguages: Record<Lang, RegExp> = {
  pl: /\b(?:in polish|po polsku)\b|польською/u,
  en: /\b(?:in english|po angielsku)\b|англійською/u,
  uk: /\b(?:in ukrainian|po ukrainsku)\b|українською/u,
};

const speechVerb = /(?:^|\s)(?:gadaj|pisz|mow|rozmawiaj|rozmawiajmy|odpisuj|odpowiadaj|odpowiedz|speak|talk|write|respond|reply|answer|відповідай|пиши|говори)(?=$|[\s,.!?])/u;

function conversationPreference(text: string): Lang | undefined {
  const words = normalize(text).replace(/[!.?]+$/, '');
  if (/\b(?:nie|don't|not)\b|не\s/u.test(words)) return;
  const ask = speechVerb.test(words);
  for (const lang of ['pl', 'en', 'uk'] as const) {
    const phrase = words.match(spokenLanguages[lang])?.[0];
    if (phrase && (phrase === words || ask)) return lang;
  }
}

function detected(text: string): Lang | undefined {
  const words = normalize(text);
  const preference = conversationPreference(text);
  if (preference) return preference;
  if (/^(?:ok|vat|pkk|krk|pesel)[.!? ]*$/i.test(words)) return;
  if (aboutInterface(words) && /\b(?:apka|aplikacja|jezyk|dalej|nadal)\b/u.test(words)) return 'pl';
  if (ukrainianPrompts.has(text.trim()) || /[іїєґ]/iu.test(text) || /(?:вже|не можу|відмов|чим|можеш|допомогти|покажи|привіт|дякую|добрий|що|можу|документ|термін|хто|так)/iu.test(text) && /\p{Script=Cyrillic}/u.test(text)) return 'uk';
  if (englishPrompts.has(text.trim()) || /\b(?:hi|hello|hey|called|unable|understand|speak|dont|cannot|thanks|what|when|where|which|why|please|can|my|how|yes|thank|help|tell|explain|you|show|open|increase|decrease|enlarge|enable|disable|turn|missing)\b/.test(words)) return 'en';
  if (Object.hasOwn(DICT.en, text.trim()) || /[ąćęłńóśźż]/iu.test(text) || /\b(?:siema|hej|czesc|spoko|dzieki|tak|nie|jak|jaki|jakim|co|czy|moj|ile|kiedy|prosze|apka|aplikacja|dalej|zmien|powiedz|wypisz|otworz|powieksz|zwieksz|wlacz|wylacz|zmniejsz|pokaz|pomoz)\b/.test(words)) return 'pl';
}

// Count common words in prose. A Polish office name inside an English answer is not a language switch.
export function proseLanguage(text: string): Lang | undefined {
  const words = normalize(text).match(/\p{L}+/gu) ?? [];
  const markers = {
    en: /^(?:i|you|your|this|the|is|are|have|can|will|we|how|help|need|with|please|understand|thanks|hello|hi|speak|english|dont)$/,
    pl: /^(?:ja|jest|sa|to|sie|w|na|do|nie|jesli|moge|mozesz|pomoc|rozumiem|jak|czesc|twoj|twoje|ci|ze|masz|potrzebujesz|chcesz|prosze|powiedz|mowisz|sprawdz|tez|dla)$/,
    uk: /^(?:ви|ти|що|це|так|як|вам|ваш|можу|можна|мені|будь|ласка|допомогти|привіт|в|не|якщо|для)$/,
  };
  const scores = LANGS.map(({ id }) => ({
    id, score: words.filter(w => markers[id].test(w) || (id === 'uk' && /[іїєґ]/u.test(w))).length,
  })).sort((a, b) => b.score - a.score);
  return scores[0]!.score >= 2 && scores[0]!.score > scores[1]!.score ? scores[0]!.id : undefined;
}

export function languageBarrier(text: string, appLang: Lang = 'pl'): Lang | undefined {
  const words = normalize(text).replace(/[’']/gu, '').replace(/[.!?]+$/, '');
  if (/^(?:i )?(?:dont|do not|cant|cannot) (?:understand|speak|read) polish$/u.test(words)) return 'en';
  if (/^(?:я )?не (?:розумію|знаю) польськ(?:ої|у)(?: мови| мову)?$/u.test(words)) return 'uk';
  if (/^nie (?:(?:rozumiem|znam|umiem) (?:jezyka )?polskiego|(?:mowie|czytam) po polsku)$/u.test(words)) return appLang === 'uk' ? 'uk' : 'en';
}

export function replyLanguage(input: Pick<AssistantInput, 'text' | 'history' | 'lang'>): Lang {
  const current = languageBarrier(input.text, input.lang) ?? detected(input.text) ?? proseLanguage(input.text);
  if (current) return current;
  for (const message of [...input.history].reverse()) {
    if (message.role !== 'user' || message.agent) continue;
    const prior = requestedAppLanguage(message.text) ?? languageBarrier(message.text, input.lang) ?? detected(message.text);
    if (prior) return prior;
  }
  return input.lang ?? 'pl';
}

export const languageNames = { pl: 'polski', uk: 'українська', en: 'English' };
export const languageConfirmation = {
  pl: 'Język aplikacji ustawiony na polski.',
  uk: 'Мову застосунку змінено на українську.',
  en: 'The app language is now English.',
};

export function requestedAppLanguage(text: string): Lang | undefined {
  const command = normalize(text)
    .replace(/^(?:(?:i|a|no|to|dobra|okej|ok|teraz|prosze|please|and|then|so|будь ласка)[,\s]+)+/u, '')
    .replace(/(?:[, ]+(?:prosze|please|будь ласка))?[.!?]*$/u, '').trim();
  const match = command.match(/^(?:ty (?:mi )?)?(?:zmien|przelacz|ustaw|switch|set|change|зміни|змініть|перемкни|переключи|встанови)\s+(?:(?:mi|meni|мені|the|my|мою|в|у|w|aplikacji|aplikacje|apke|apki|apce|jezyk|interfejs|app|application|interface|language|мову|застосунок|застосунку|додаток|додатку|пр[иі]ложуху|na|po|на|по|to|in)\s+)*(polski|polsku|polish|польськ(?:у|ою|і)|angielski|angielsku|english|англійськ(?:у|ою|і)|ukrainski|ukrainsku|ukrainian|українськ(?:у|ою|і|и|ій))$/u);
  if (!match) return;
  if (/^(pol|поль)/u.test(match[1]!)) return 'pl';
  return /^(en|ang|анг)/u.test(match[1]!) ? 'en' : 'uk';
}

export const languageChoices: AssistantAction[] = LANGS.map(l => ({ kind: 'setLanguage', lang: l.id, label: l.native }));

const askLanguage = {
  pl: 'Na jaki język przełączyć aplikację: polski, ukraiński czy angielski?',
  uk: 'Якою мовою показувати застосунок: польською, українською чи англійською?',
  en: 'Which app language would you like: Polish, Ukrainian or English?',
};

function aboutInterface(text: string) {
  const words = normalize(text);
  return /\b(?:apk\w*|apc\w*|aplikac\w*|interfejs\w*|app|interface)\b|застосун|додат/u.test(words)
    && /jezyk|language|мов|polsk|ukrainsk|angielsk|english|polish|ukrainian|українськ|англійськ|польськ/u.test(words);
}

export function interfaceStatus(actual: Lang, reply: Lang) {
  const names = {
    pl: { pl: 'polski', en: 'angielski', uk: 'ukraiński' },
    en: { pl: 'Polish', en: 'English', uk: 'Ukrainian' },
    uk: { pl: 'польська', en: 'англійська', uk: 'українська' },
  };
  const name = names[reply][actual];
  return { pl: `Obecny język aplikacji to ${name}.`, en: `The current app language is ${name}.`, uk: `Поточна мова застосунку — ${name}.` }[reply];
}

export function reportsInterfaceChange(text: string) {
  const words = normalize(text);
  return /(?:jezyk (?:aplikacji|interfejsu)|app(?:lication)? language|мов[ау] (?:застосунку|додатка)).{0,55}(?:ustawion|zmienion|przelaczon|switched|changed|set to|is now|змінено|встановлено)|(?:ustawil[ae]m|zmienil[ae]m|switched|changed|змінив|змінила).{0,30}(?:jezyk|app language|мову)/u.test(words);
}

const offerSwitch = {
  pl: 'Przełączyć też aplikację na polski?',
  en: 'Switch the app to English too?',
  uk: 'Також змінити мову застосунку на українську?',
};

export function interfaceLanguageTurn(input: Pick<AssistantInput, 'text' | 'history' | 'lang'>): { target?: Lang; text: string; actions?: AssistantAction[] } | undefined {
  const words = normalize(input.text).replace(/[.!?]+$/, '');
  const previous = input.history.at(-1);
  const recentUsers = input.history.filter(m => m.role === 'user').slice(-3).reverse();
  const lastUser = recentUsers[0];
  let target = requestedAppLanguage(input.text);
  const preference = conversationPreference(words);
  const directive = preference && normalize(words.replace(spokenLanguages[preference], '').split(/(?:[,;]|\s+(?:bo|poniewaz|jestesmy|because)\s+)/u)[0]!);
  if (preference && directive && speechVerb.test(directive)
    && !directive.replace(speechVerb, ' ').replace(/\b(?:teraz|prosze|ze mna|do mnie|please|now|to me)\b/gu, '').trim()) {
    return { text: { pl: 'Jasne, będę odpowiadać po polsku.', uk: 'Добре, відповідатиму українською.', en: 'Sure, I’ll reply in English.' }[preference] };
  }
  const offered = previous?.role === 'assistant' && (Object.keys(offerSwitch) as Lang[]).find(lang => previous.text === offerSwitch[lang]);
  if (offered && /^(?:tak|tak prosze|yes|please do|так|ty mi zmien|zmien|zrob to|change it|зміни)$/u.test(words)) target = offered;

  if (!target && aboutInterface(words) && /(?:dalej|nadal|wciaz|still|досі)/u.test(words) && !/\b(?:zostaw|keep|pozostaw)\b|залиш/u.test(words)) {
    const preferred = lastUser && conversationPreference(lastUser.text);
    if (preferred && preferred !== input.lang) return { text: offerSwitch[preferred] };
  }
  if (!target && previous?.role === 'assistant' && Object.values(askLanguage).some(question => previous.text.endsWith(question))) {
    target = requestedAppLanguage('set ' + words);
  }
  const inLanguageDiscussion = lastUser && aboutInterface(lastUser.text) || previous && (aboutInterface(previous.text) || Object.values(languageConfirmation).includes(previous.text));
  const correction = /^(?:no chyba nie|chyba nie|jest (?:dalej|nadal) po (?:polsku|angielsku|ukrainsku)|it.s still in (?:polish|english|ukrainian))$/u.test(words);
  if (!target && correction && inLanguageDiscussion) {
    const lang = replyLanguage(input);
    return { text: interfaceStatus(input.lang ?? 'pl', lang) + ' ' + askLanguage[lang], actions: languageChoices };
  }
  if (!target) {
    const followUp = /^(?:(?:to |ty |mi |prosze )*zmien(?: mi| to| jezyk)*|(?:please )?(?:you )?(?:change|switch) it(?: for me)?|(?:ти )?зміни(?: мені)?(?: це)?)$/u.test(words);
    const explicitSetting = aboutInterface(words) && /^(?:(?:ty|to|i|prosze|mi) )*(?:zmien|ustaw|przelacz|change|switch|set|зміни|перемкни) (?:mi |the )?(?:jezyk (?:apki|aplikacji|interfejsu)|app language|мову застосунку)$/u.test(words);
    // Bieżący wygląd aplikacji to opis stanu. Cel zmiany bierzemy z osobno wyrażonej preferencji.
    if (!explicitSetting && !(followUp && lastUser && (aboutInterface(lastUser.text) || aboutInterface(previous?.text ?? '')))) {
      // Swobodnie sformułowaną prośbę można dokończyć wyborem na ekranie.
      if (aboutInterface(words) && /zmien|przelacz|ustaw|switch|chang|змін|перемк/u.test(words))
        return { text: interfaceStatus(input.lang ?? 'pl', replyLanguage(input)), actions: languageChoices };
      return;
    }
    for (const m of recentUsers) {
      target = requestedAppLanguage(m.text) ?? conversationPreference(m.text);
      if (target || !aboutInterface(m.text)) break;
    }
    if (!target || (!explicitSetting && target === input.lang)) return { text: askLanguage[replyLanguage(input)], actions: languageChoices };
  }
  return { target, text: languageConfirmation[target] };
}
