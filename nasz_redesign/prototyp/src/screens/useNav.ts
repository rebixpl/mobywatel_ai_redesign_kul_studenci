import { useMemo } from 'react';
import { useApp } from '../state/AppProvider';
import type { Screen, SheetState, Tab } from '../state/types';

/** Skróty nawigacji używane przez ekrany. */
export function useNav() {
  const { dispatch } = useApp();
  return useMemo(() => ({
    push: (screen: Screen) => dispatch({ type: 'push', screen }),
    pop: () => dispatch({ type: 'pop' }),
    popToRoot: () => dispatch({ type: 'popToRoot' }),
    tab: (tab: Tab) => dispatch({ type: 'selectTab', tab }),
    sheet: (sheet: Exclude<SheetState, null>) => dispatch({ type: 'openSheet', sheet }),
    closeSheet: () => dispatch({ type: 'closeSheet' }),
  }), [dispatch]);
}
