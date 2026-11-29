import { createContext, useContext, useMemo } from 'react';
import { useLang } from '../state/AppProvider';
import { translate, type Lang, type Vars } from './index';

export type T = ((key: string, vars?: Vars) => string) & { lang: Lang };

export const ConversationLanguage = createContext<Lang | undefined>(undefined);

/** Funkcja tłumacząca dla bieżącego języka: t('Wkrótce'), t('Krok {n} z {total}', { n, total }). */
export function useT(): T {
  const appLang = useLang();
  const lang = useContext(ConversationLanguage) ?? appLang;
  return useMemo(() => Object.assign((key: string, vars?: Vars) => translate(lang, key, vars), { lang }), [lang]);
}
