import { useEffect, useState } from 'react';
import type { DocumentDef } from '../domain/types';
import { localeOf } from '../i18n';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DocCard } from '../ui/DocCard';
import { Icon } from '../ui/Icon';
import { statusText } from './docParts';

/** Lico Karty Dużej Rodziny według wzoru karty elektronicznej; zegar w stopce pokazuje, że to żywy dokument, a nie zrzut ekranu. */
export function FamilyCardFace({ doc, person }: { doc: DocumentDef; person?: { initials: string; photo?: string } }) {
  const { persona, now } = useApp();
  const t = useT();
  const number = doc.fields.find((field) => field.label === 'Numer karty')?.value;
  const pesel = doc.fields.find((field) => field.label === 'PESEL')?.value;
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <DocCard doc={doc} front face>
      <p className="n-kdr-rp" lang="pl">RZECZPOSPOLITA POLSKA</p>
      {/* W prawdziwej karcie jest tu hologram z orłem; w prototypie bez godła, tylko mieniący się znak. */}
      <span className="n-holo" aria-hidden="true" />
      <div className="n-face">
        <div className="n-face-id"><Avatar {...(person ?? { initials: persona.initials, photo: persona.photo })} /></div>
        <dl className="n-face-data">
          <div>
            <dt className="sr-only">{t('Imię i nazwisko')}</dt>
            <dd lang="pl">{doc.holder}</dd>
          </div>
          {number ? (
            <div className="n-kdr-number">
              <dt>{t('Numer karty')}</dt>
              <dd>{number}</dd>
            </div>
          ) : null}
          {pesel ? (
            <div className="n-kdr-number">
              <dt>PESEL</dt>
              <dd>{pesel}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="n-kdr-footer">
        <span className="n-kdr-valid">
          <Icon name={doc.status.tone === 'ok' ? 'check' : 'info'} />{statusText(doc, now, t)}
        </span>
        <time className="n-kdr-clock" dateTime={clock.toISOString()}>{clock.toLocaleTimeString(localeOf(t.lang))}</time>
      </div>
    </DocCard>
  );
}
