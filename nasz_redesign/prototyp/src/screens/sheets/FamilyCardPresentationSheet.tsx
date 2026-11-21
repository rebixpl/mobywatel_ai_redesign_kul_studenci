import { useEffect, useState } from 'react';
import { localeOf } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Avatar } from '../../ui/Avatar';
import { Callout } from '../../ui/Callout';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { statusText } from '../docParts';
import { useNav } from '../useNav';

export function FamilyCardPresentationSheet({ documentId }: { documentId: string }) {
  const { persona, now } = useApp();
  const t = useT();
  const nav = useNav();
  const doc = persona.documents.find((item) => item.id === documentId && item.kind === 'kdr');
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!doc) return null;
  const fields = doc.fields.filter((field) => field.label === 'Numer karty' || field.label === 'PESEL');
  return (
    <Sheet title={t(doc.title)} onClose={nav.closeSheet}>
      <Callout kind="warn"><strong>{t('Symulacja okazania karty')}</strong></Callout>
      <div className="n-grp n-kdr-presentation">
        <div className="n-r n-kv n-kdr-present-holder">
          <Avatar initials={persona.initials} photo={persona.photo} />
          <span className="tx"><small>{t('Imię i nazwisko')}</small><b lang="pl">{doc.holder}</b></span>
        </div>
        {fields.map((field) => (
          <div className="n-r n-kv" key={field.label}>
            <span className="tx"><small>{t(field.label)}</small><b>{field.value}</b></span>
          </div>
        ))}
        <div className="n-r n-kv">
          <span className="tx"><small>{t('Ważność karty')}</small><b>{statusText(doc, now, t)}</b></span>
        </div>
        <div className="n-r n-kv">
          <span className="tx">
            <small>{t('Czas okazania')}</small>
            <b><time dateTime={time.toISOString()}>{time.toLocaleTimeString(localeOf(t.lang))}</time></b>
          </span>
        </div>
      </div>
      <div className="n-grp">
        <Row icon={{ name: 'qr', tint: 'violet' }} title={t('Kod QR')}
          subtitle={t('Kod przykładowy. Niczego nie potwierdza.')} />
      </div>
    </Sheet>
  );
}
