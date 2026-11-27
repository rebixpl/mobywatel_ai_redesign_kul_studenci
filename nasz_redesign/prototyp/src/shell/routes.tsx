import type { ReactNode } from 'react';
import type { Screen, SheetState, Tab } from '../state/types';
import { TodayScreen } from '../screens/TodayScreen';
import { SentSheet } from '../screens/sheets/SentSheet';
import { DevicesSheet } from '../screens/sheets/DevicesSheet';
import { AddressHistorySheet, ContactSheet, PassportSheet, PassportsSheet, ResidenceSheet } from '../screens/sheets/PersonalDataSheets';
import { ActivitySheet, LeaveSheet, NotificationsSheet, PasswordSheet, SignedOut, SupportSheet } from '../screens/sheets/SettingsSheets';
import { DocMenuSheet } from '../screens/sheets/DocMenuSheet';
import { CarsSheet } from '../screens/sheets/CarsSheet';
import { AddDocSheet } from '../screens/sheets/AddDocSheet';
import { DocOrderSheet } from '../screens/sheets/DocOrderSheet';
import { SheetVia } from '../ui/Sheet';
import { SourcesSheet } from '../screens/sheets/SourcesSheet';
import { CaseScreen } from '../screens/CaseScreen';
import { DeleteLetterSheet, LetterSheet } from '../screens/sheets/LetterSheet';
import { HistorySheet } from '../screens/sheets/HistorySheet';
import { CaseSentSheet } from '../screens/sheets/CaseSentSheet';
import { DocActionSheet } from '../screens/sheets/DocActionSheet';
import { DiscountsSheet } from '../screens/sheets/DiscountsSheet';
import { DocumentQrSheet } from '../screens/sheets/DocumentQrSheet';
import { FlowScreen } from '../screens/FlowScreen';
import { DocumentsScreen } from '../screens/DocumentsScreen';
import { DocumentScreen } from '../screens/DocumentScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { ServiceScreen } from '../screens/ServiceScreen';
import { VehicleHistoryScreen } from '../screens/VehicleHistoryScreen';
import { PdfScreen } from '../screens/PdfScreen';
import { ExtractScreen } from '../screens/ExtractsScreen';
import { QrScreen } from '../screens/QrScreen';
import { InboxScreen } from '../screens/InboxScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { LanguageSheet } from '../screens/sheets/LanguageSheet';
import { ProfileSheet } from '../screens/sheets/ProfileSheet';
import { WhySheet } from '../screens/sheets/WhySheet';
import { FlowMenuSheet } from '../screens/sheets/FlowMenuSheet';
import { AssistantScreen } from '../screens/AssistantScreen';
import { DemoPanel } from './DemoPanel';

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
    case 'vehicleHistory':
      return <VehicleHistoryScreen documentId={screen.documentId} />;
    case 'pdf':
      return 'caseId' in screen ? <PdfScreen caseId={screen.caseId} /> : <PdfScreen extractId={screen.extractId} />;
    case 'extract':
      return <ExtractScreen extractId={screen.extractId} />;
    case 'inbox':
      return <InboxScreen archive={screen.archive} />;
    case 'about':
      return <AboutScreen />;
    case 'document':
      return <DocumentScreen documentId={screen.documentId} reveal={screen.reveal} relative={screen.relative} />;
    case 'assistant':
      return <AssistantScreen context={screen.context} ask={screen.ask} start={screen.start} />;
    case 'demo':
      return <DemoPanel variant="screen" />;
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
    case 'deleteLetter':
      return <DeleteLetterSheet letterId={sheet.letterId} />;
    case 'letter':
      return <LetterSheet letterId={sheet.letterId} back={sheet.back} />;
    case 'sent':
      return <SentSheet sentId={sheet.sentId} back={sheet.back} />;
    case 'history':
      return <HistorySheet caseId={sheet.caseId} />;
    case 'docAction':
      return <DocActionSheet documentId={sheet.documentId} action={sheet.action} />;
    case 'caseSent':
      return <CaseSentSheet caseId={sheet.caseId} />;
    case 'documentQr':
      return <DocumentQrSheet documentId={sheet.documentId} relative={sheet.relative} back={sheet.back} />;
    case 'discounts':
      return <DiscountsSheet documentId={sheet.documentId} relative={sheet.relative} />;
    case 'devices':
      return <DevicesSheet />;
    case 'contact':
      return <ContactSheet />;
    case 'residence':
      return <ResidenceSheet />;
    case 'addressHistory':
      return <AddressHistorySheet />;
    case 'passports':
      return <PassportsSheet />;
    case 'passport':
      return <PassportSheet number={sheet.number} />;
    case 'notifications':
      return <NotificationsSheet />;
    case 'password':
      return <PasswordSheet />;
    case 'activity':
      return <ActivitySheet />;
    case 'support':
      return <SupportSheet />;
    case 'leave':
      return <LeaveSheet kind={sheet.kind} />;
    case 'signedOut':
      return <SignedOut kind={sheet.kind} />;
    case 'docMenu':
      return <DocMenuSheet documentId={sheet.documentId} />;
    case 'cars':
      return <CarsSheet />;
    case 'docOrder':
      return <DocOrderSheet documentId={sheet.documentId} />;
    case 'addDoc':
      return <AddDocSheet />;
    case 'profile':
      return <ProfileSheet />;
    case 'language':
      return <LanguageSheet fromProfile={sheet.fromProfile} />;
    case 'why':
      return <WhySheet caseId={sheet.caseId} stepId={sheet.stepId} />;
    case 'flowMenu':
      return <FlowMenuSheet caseId={sheet.caseId} />;
    default:
      return null;
  }
}

/** Klucz widoku: zmiana oznacza nowy ekran (fokus na tytuł, przewinięcie do góry). */
export function viewKey(tab: Tab, stack: Screen[]): string {
  const top = stack[stack.length - 1];
  return top ? `${stack.length}:${JSON.stringify(top)}` : `tab:${tab}`;
}
