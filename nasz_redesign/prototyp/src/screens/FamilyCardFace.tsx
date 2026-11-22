import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DocCard } from '../ui/DocCard';
import { CardFooter } from './docParts';

/** Lico Karty Dużej Rodziny według wzoru karty elektronicznej; zegar w stopce pokazuje, że to żywy dokument, a nie zrzut ekranu. */
export function FamilyCardFace({ doc, person }: { doc: DocumentDef; person?: { initials: string; photo?: string } }) {
  const { persona, now } = useApp();
  const t = useT();
  const number = doc.fields.find((field) => field.label === 'Numer karty')?.value;
  const pesel = doc.fields.find((field) => field.label === 'PESEL')?.value;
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
      <CardFooter doc={doc} now={now} />
    </DocCard>
  );
}
