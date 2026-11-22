import { useId } from 'react';
import type { CSSProperties } from 'react';
import { useApp } from '../state/AppProvider';
import type { Theme } from '../state/types';

const THEMES: [Theme, string][] = [['auto', 'Auto'], ['light', 'Jasny'], ['dark', 'Ciemny']];

/** Wybór motywu: w profilu (z tłumaczeniem) i w Panelu demonstracji (po polsku). */
export function ThemeRow({ t = (s: string) => s }: { t?: (s: string) => string }) {
  const { state, dispatch } = useApp();
  const id = useId();
  return (
    <div className="n-r theme-row">
      <b id={id}>{t('Motyw')}</b>
      <div className="seg" role="radiogroup" aria-labelledby={id}
        style={{ '--i': THEMES.findIndex(([v]) => v === state.settings.theme) } as CSSProperties}>
        <i className="seg-thumb" aria-hidden="true" />
        {THEMES.map(([value, label]) => (
          <button key={value} type="button" role="radio" aria-checked={state.settings.theme === value}
            onClick={() => dispatch({ type: 'setTheme', theme: value })}>
            {t(label)}
          </button>
        ))}
      </div>
    </div>
  );
}
