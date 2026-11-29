import { toCardinal as plNumber, toCurrency as plMoney } from 'n2words/pl';
import { toCardinal as ukNumber, toCurrency as ukMoney } from 'n2words/uk';
import { toCardinal as enNumber, toCurrency as enMoney, currencyValues } from 'n2words/en';
import type { Lang } from '../i18n';

const cardinal = { pl: plNumber, uk: ukNumber, en: enNumber };

const symbols: Record<string, string> = { 'zł': 'PLN', '€': 'EUR', '$': 'USD', '£': 'GBP', '₴': 'UAH' };
const codes = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('currency') : ['PLN', 'EUR', 'USD', 'GBP', 'CHF', 'JPY', 'UAH', 'CAD'];
const currency = '(?:' + codes.join('|') + '|pln|eur|usd|gbp|[zZ][łŁ]|[€$£₴])';
const space = '[ \\u00a0\\u202f]';
const digits = '[+−-]?\\d+(?:(?:[.,]|' + space + '(?=\\d{3}(?!\\d)))\\d+)*';
const money = new RegExp('(?<![\\p{L}\\d/])(?:(' + digits + ')' + space + '*(' + currency + ')(?!\\p{L})|(' + currency + ')' + space + '*(' + digits + '))(?![\\p{L}\\d])', 'gu');

function numberValue(raw: string, lang: Lang): string | undefined {
  const compact = raw.replace(/\s/g, '').replace('−', '-');
  const separator = compact.match(/[.,](?=\d+$)/)?.[0];
  let value = compact;
  if (separator) {
    const at = compact.lastIndexOf(separator);
    // Jednoznaczne grupowanie tysięcy, np. 1,234.50 lub 1.234,50.
    const groups = compact.slice(0, at);
    const fraction = compact.slice(at + 1);
    const isGroup = fraction.length === 3 && separator === (lang === 'en' ? ',' : '.') && !groups.includes(separator === '.' ? ',' : '.') && !/^[-+]?0$/u.test(groups);
    const integer = isGroup ? compact : groups;
    if (/[.,]/.test(integer) && !/^[+-]?\d{1,3}([.,])\d{3}(?:\1\d{3})*$/u.test(integer)) return;
    if (!isGroup && groups.includes(separator)) return;
    value = integer.replace(/[.,]/g, '') + (isGroup ? '' : '.' + fraction);
  }
  return value.replace(/\D/g, '').length <= 15 ? value : undefined;
}

function currencyAmount(raw: string, code: string, lang: Lang): string | undefined {
  const value = numberValue(raw, lang);
  if (value === undefined) return;
  const sign = value.startsWith('+') ? (lang === 'uk' ? 'плюс ' : 'plus ') : '';
  const amount = value.replace(/^\+/u, '');
  const formatter = new Intl.NumberFormat(lang, { style: 'currency', currency: code, currencyDisplay: 'name', useGrouping: false });
  const precision = formatter.resolvedOptions().maximumFractionDigits ?? 2;
  if ((amount.split('.')[1]?.length ?? 0) <= precision) {
    if (lang === 'pl' && code === 'PLN') return sign + plMoney(amount, { currency: code });
    if (lang === 'uk' && code === 'UAH') return sign + ukMoney(amount, { currency: code });
    const englishUnit = lang === 'en' && currencyValues.currency.find(unit => unit === code);
    if (englishUnit) return sign + enMoney(amount, { currency: englishUnit });
  }
  const unit = new Intl.NumberFormat(lang, { style: 'currency', currency: code, currencyDisplay: 'name',
    minimumFractionDigits: 0, maximumFractionDigits: 15 }).formatToParts(Number(amount)).find(part => part.type === 'currency')!;
  return sign + cardinal[lang](Number(amount)) + ' ' + unit.value;
}

/** Tekst dla lektora. Na ekranie i w historii pozostaje oryginalny zapis. */
export function speechNumbers(text: string, lang: Lang): string {
  // Poza kwotami rozwijaj liczby samodzielne i ilości. Numery spraw oraz daty zachowują swój zapis.
  const quantityUnit = /^\s*(?:%|(?:złot(?:y|e|ych|ego)|grosz(?:e|y)?|euro|dolar(?:y|ów|a)?|dollars?|euros?|pounds?|грив(?:ня|ні|ень)|osób|osoby|dni|punktów|punkty|km|kg|days|points|people|днів|людей)(?!\p{L}))/u;
  return text.replace(money, (match, before, suffix, prefix, after) => {
    const unit: string = suffix ?? prefix;
    return currencyAmount(before ?? after, symbols[unit.toLowerCase()] ?? unit.toUpperCase(), lang) ?? match;
  }).replace(/(?<![\p{L}\d/.:−-])[−-]?\d+(?:[ \u00a0\u202f]\d{3}(?!\d))*(?:[.,]\d+)?(?![\p{L}\d/]|[.:]\d)/gu, (raw, at, source) => {
    if (/^0\d|^\d{3}\s\d{3}\s\d{3}$/u.test(raw)) return raw;
    if (!/\s/u.test(raw) && raw !== source.trim() && !quantityUnit.test(source.slice(at + raw.length))) return raw;
    const value = numberValue(raw, lang);
    return value === undefined ? raw : cardinal[lang](value);
  });
}
