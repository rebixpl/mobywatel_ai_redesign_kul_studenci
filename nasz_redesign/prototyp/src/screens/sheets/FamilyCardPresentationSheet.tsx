import { useState } from 'react';
import { localeOf } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import type { SheetState } from '../../state/types';
import { SampleCode } from '../../ui/SampleCode';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

/** Kod QR karty do weryfikacji; karta z zegarem stoi nad arkuszem, więc arkusz jej nie powtarza. */
export function FamilyCardPresentationSheet({ documentId, relative, back }: { documentId: string; relative?: number; back?: Exclude<SheetState, null> }) {
  const { persona } = useApp();
  const t = useT();
  const nav = useNav();
  const doc = persona.documents.find((item) => item.id === documentId && item.kind === 'kdr');
  const [generated] = useState(() => new Date());

  if (!doc) return null;
  const number = (relative === undefined ? doc.fields.find((field) => field.label === 'Numer karty')?.value : doc.relatives?.[relative]?.number) ?? '';
  return (
    <Sheet title={t('Kod QR')} onClose={nav.closeSheet} onBack={back ? () => nav.sheetBack(back) : undefined} closeGoesBack>
      <div className="qr-panel">
        <SampleCode seed={Number(number.replace(/\D/g, '').slice(-9)) || 1} label={t('Kod QR do weryfikacji')} />
        <p className="n-kdr-generated">{t('Wygenerowano o')} {generated.toLocaleTimeString(localeOf(t.lang), { hour: '2-digit', minute: '2-digit' })}</p>
      </div>
    </Sheet>
  );
}
