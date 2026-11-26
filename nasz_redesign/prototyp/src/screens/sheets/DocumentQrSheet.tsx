import { useState } from 'react';
import { localeOf } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import type { SheetState } from '../../state/types';
import { SampleCode } from '../../ui/SampleCode';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';
import { useQrForKiosk } from '../../state/kiosk';

/** Kod QR dokumentu do weryfikacji; karta z zegarem stoi nad arkuszem, więc arkusz jej nie powtarza. */
export function DocumentQrSheet({ documentId, relative, back }: { documentId: string; relative?: number; back?: Exclude<SheetState, null> }) {
  const { persona } = useApp();
  const t = useT();
  const nav = useNav();
  const doc = persona.documents.find((item) => item.id === documentId && item.kind !== 'pojazd');
  const [generated] = useState(() => new Date());
  // Kod mDowodu (z datą urodzenia) może zeskanować kasa samoobsługowa z panelu demonstracji.
  useQrForKiosk(doc?.kind === 'mdowod');

  if (!doc) return null;
  const number = relative === undefined ? doc.fields.map((field) => field.value).join('') : doc.relatives?.[relative]?.number ?? '';
  return (
    <Sheet title={t('Kod QR')} onClose={nav.closeSheet} onBack={back ? () => nav.sheetBack(back) : undefined} closeGoesBack>
      <div className="qr-panel">
        <SampleCode seed={Number(number.replace(/\D/g, '').slice(-9)) || 1} label={t('Kod QR do weryfikacji')} />
        <p className="n-qr-generated">{t('Wygenerowano o')} {generated.toLocaleTimeString(localeOf(t.lang), { hour: '2-digit', minute: '2-digit' })}</p>
      </div>
    </Sheet>
  );
}
