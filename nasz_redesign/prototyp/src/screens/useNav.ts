import { useMemo } from 'react';
import type { SourceLink } from '../domain/types';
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
    /** Wraca do poprzedniej strony arkusza (wjeżdża z lewej). */
    sheetBack: (sheet: Exclude<SheetState, null>) => dispatch({ type: 'openSheet', sheet: { ...sheet, via: 'pop' } }),
    /** Otwiera źródło: dokument jako ekran, pismo i wniosek jako arkusz, który po zamknięciu wraca do `back`. */
    openSource: (link: SourceLink, back?: Exclude<SheetState, null>) => dispatch(
      'document' in link ? { type: 'push', screen: { name: 'document', documentId: link.document } }
        : { type: 'openSheet', sheet: 'letter' in link ? { name: 'letter', letterId: link.letter, back, via: 'push' } : { name: 'sent', sentId: link.sent, back, via: 'push' } },
    ),
  }), [dispatch]);
}
