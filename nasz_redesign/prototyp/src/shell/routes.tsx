import type { ReactNode } from 'react';
import type { Screen, SheetState, Tab } from '../state/types';
import { TodayScreen } from '../screens/TodayScreen';
import { SourcesSheet } from '../screens/sheets/SourcesSheet';
import { LargeTitle } from '../ui/LargeTitle';

/** Ekran w budowie (do czasu kolejnych zadań). */
function Placeholder({ title }: { title: string }) {
  return (
    <div className="screen">
      <LargeTitle title={title} subtitle="Ten ekran powstaje w kolejnym kroku." />
    </div>
  );
}

const TAB_TITLES: Record<Tab, string> = { today: 'Dziś', documents: 'Dokumenty', services: 'Usługi', qr: 'Kod QR' };

export function renderTab(tab: Tab): ReactNode {
  switch (tab) {
    case 'today':
      return <TodayScreen />;
    default:
      return <Placeholder title={TAB_TITLES[tab]} />;
  }
}

export function renderScreen(screen: Screen): ReactNode {
  switch (screen.name) {
    default:
      return <Placeholder title="W przygotowaniu" />;
  }
}

export function renderSheet(sheet: SheetState): ReactNode {
  if (!sheet) return null;
  switch (sheet.name) {
    case 'sources':
      return <SourcesSheet itemId={sheet.itemId} />;
    case 'caseSources':
      return <SourcesSheet caseId={sheet.caseId} />;
    default:
      return null;
  }
}

/** Klucz widoku: zmiana oznacza nowy ekran (fokus na tytuł, przewinięcie do góry). */
export function viewKey(tab: Tab, stack: Screen[]): string {
  const top = stack[stack.length - 1];
  return top ? `${stack.length}:${JSON.stringify(top)}` : `tab:${tab}`;
}
