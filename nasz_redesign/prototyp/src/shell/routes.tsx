import type { ReactNode } from 'react';
import type { Screen, SheetState, Tab } from '../state/types';
import { TodayScreen } from '../screens/TodayScreen';
import { SentSheet } from '../screens/sheets/SentSheet';
import { SheetVia } from '../ui/Sheet';
import { SourcesSheet } from '../screens/sheets/SourcesSheet';
import { CaseScreen } from '../screens/CaseScreen';
import { LetterSheet } from '../screens/sheets/LetterSheet';
import { HistorySheet } from '../screens/sheets/HistorySheet';
import { FamilyCardDiscountsSheet } from '../screens/sheets/FamilyCardDiscountsSheet';
import { FamilyCardPresentationSheet } from '../screens/sheets/FamilyCardPresentationSheet';
import { FlowScreen } from '../screens/FlowScreen';
import { DocumentsScreen } from '../screens/DocumentsScreen';
import { DocumentScreen } from '../screens/DocumentScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { ServiceScreen } from '../screens/ServiceScreen';
import { QrScreen } from '../screens/QrScreen';
import { InboxScreen } from '../screens/InboxScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { LanguageSheet } from '../screens/sheets/LanguageSheet';
import { ProfileSheet } from '../screens/sheets/ProfileSheet';
import { WhySheet } from '../screens/sheets/WhySheet';
import { AssistantScreen } from '../screens/AssistantScreen';
import { DemoPanel } from './DemoPanel';
import { LargeTitle } from '../ui/LargeTitle';
import { useT } from '../i18n/useT';

/** Ekran w budowie (do czasu kolejnych zadań). */
function Placeholder({ title }: { title: string }) {
  const t = useT();
  return (
    <div className="screen">
      <LargeTitle title={t(title)} subtitle={t('Ten ekran powstaje w kolejnym kroku.')} />
    </div>
  );
}

const TAB_TITLES: Record<Tab, string> = { today: 'Dziś', documents: 'Dokumenty', services: 'Usługi', qr: 'Kod QR' };

export function renderTab(tab: Tab): ReactNode {
  switch (tab) {
    case 'today':
      return <TodayScreen />;
    case 'documents':
      return <DocumentsScreen />;
    case 'services':
      return <ServicesScreen />;
    case 'qr':
      return <QrScreen />;
    default:
      return <Placeholder title={TAB_TITLES[tab]} />;
  }
}

export function renderScreen(screen: Screen): ReactNode {
  switch (screen.name) {
    case 'case':
      return <CaseScreen caseId={screen.caseId} focusStatus={screen.focusStatus} />;
    case 'flow':
      return <FlowScreen caseId={screen.caseId} />;
    case 'service':
      return <ServiceScreen serviceId={screen.serviceId} />;
    case 'inbox':
      return <InboxScreen />;
    case 'about':
      return <AboutScreen />;
    case 'document':
      return <DocumentScreen documentId={screen.documentId} reveal={screen.reveal} relative={screen.relative} />;
    case 'assistant':
      return <AssistantScreen context={screen.context} ask={screen.ask} />;
    case 'demo':
      return <DemoPanel variant="screen" />;
    default:
      return <Placeholder title="W przygotowaniu" />;
  }
}

export function renderSheet(sheet: SheetState): ReactNode {
  if (!sheet) return null;
  return <SheetVia.Provider value={sheet.via}>{sheetBody(sheet)}</SheetVia.Provider>;
}

function sheetBody(sheet: Exclude<SheetState, null>): ReactNode {
  switch (sheet.name) {
    case 'sources':
      return <SourcesSheet itemId={sheet.itemId} />;
    case 'caseSources':
      return <SourcesSheet caseId={sheet.caseId} />;
    case 'letter':
      return <LetterSheet letterId={sheet.letterId} back={sheet.back} />;
    case 'sent':
      return <SentSheet sentId={sheet.sentId} back={sheet.back} />;
    case 'history':
      return <HistorySheet caseId={sheet.caseId} />;
    case 'familyCardPresentation':
      return <FamilyCardPresentationSheet documentId={sheet.documentId} relative={sheet.relative} back={sheet.back} />;
    case 'familyCardDiscounts':
      return <FamilyCardDiscountsSheet documentId={sheet.documentId} relative={sheet.relative} />;
    case 'profile':
      return <ProfileSheet />;
    case 'language':
      return <LanguageSheet fromProfile={sheet.fromProfile} />;
    case 'why':
      return <WhySheet caseId={sheet.caseId} stepId={sheet.stepId} />;
    default:
      return null;
  }
}

/** Klucz widoku: zmiana oznacza nowy ekran (fokus na tytuł, przewinięcie do góry). */
export function viewKey(tab: Tab, stack: Screen[]): string {
  const top = stack[stack.length - 1];
  return top ? `${stack.length}:${JSON.stringify(top)}` : `tab:${tab}`;
}
