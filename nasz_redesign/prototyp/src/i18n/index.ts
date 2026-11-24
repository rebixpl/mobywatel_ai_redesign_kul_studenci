import common from './dict/common';
import today from './dict/today';
import screens from './dict/screens';
import cases from './dict/cases';

export type Lang = 'pl' | 'uk' | 'en';
export type Vars = Record<string, string | number>;

export const LANGS: { id: Lang; native: string; locale: string }[] = [
  { id: 'pl', native: 'Polski', locale: 'pl-PL' },
  { id: 'uk', native: 'Українська', locale: 'uk-UA' },
  { id: 'en', native: 'English', locale: 'en-GB' },
];

export const isLang = (v: unknown): v is Lang => v === 'pl' || v === 'uk' || v === 'en';
export const localeOf = (lang: Lang) => LANGS.find((l) => l.id === lang)!.locale;

type Dict = Record<string, string>;
type Part = { uk: Dict; en: Dict };
const merge = (...parts: Part[]): { uk: Dict; en: Dict } => ({
  uk: Object.assign({}, ...parts.map((p) => p.uk)),
  en: Object.assign({}, ...parts.map((p) => p.en)),
});

/** Słowniki: klucz to polski tekst (ze znacznikami {nazwa}), wartość to tłumaczenie. */
export const DICT = merge(common, today, screens, cases);

/** Tłumaczy polski tekst; bez tłumaczenia zostaje polski. Znaczniki {nazwa} wypełnia z `vars`. */
export function translate(lang: Lang, key: string, vars?: Vars): string {
  const text = lang === 'pl' ? key : (DICT[lang][key] ?? key);
  return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
}

/** Forma po liczebniku: [jeden, kilka, wiele] według reguł danego języka (Intl.PluralRules). */
export function plural(lang: Lang, n: number, forms: readonly [string, string, string]): string {
  const rule = new Intl.PluralRules(localeOf(lang)).select(n);
  return rule === 'one' ? forms[0] : rule === 'few' ? forms[1] : forms[2];
}
