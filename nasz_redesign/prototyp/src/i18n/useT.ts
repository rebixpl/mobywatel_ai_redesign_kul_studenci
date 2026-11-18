import { useMemo } from 'react';
import { useLang } from '../state/AppProvider';
import { translate, type Lang, type Vars } from './index';

export type T = ((key: string, vars?: Vars) => string) & { lang: Lang };

/** Funkcja tłumacząca dla bieżącego języka: t('Nadchodzi'), t('Krok {n} z {total}', { n, total }). */
export function useT(): T {
  const lang = useLang();
  return useMemo(() => Object.assign((key: string, vars?: Vars) => translate(lang, key, vars), { lang }), [lang]);
}
