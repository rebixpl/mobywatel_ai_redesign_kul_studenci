import type { DocKind, DocumentDef, Field } from '../domain/types';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DocCard } from '../ui/DocCard';
import { CardFooter } from './docParts';

/** Napis u góry karty, jak na dokumencie (zostaje po polsku). */
const HEADING: Partial<Record<DocKind, string>> = {
  mdowod: 'RZECZPOSPOLITA POLSKA',
  'prawo-jazdy': 'RZECZPOSPOLITA POLSKA',
  kdr: 'RZECZPOSPOLITA POLSKA',
};

/**
 * Lico dokumentu osobistego na ekranie szczegółów (wzór karty KDR): napis dokumentu, mieniący się znak, zdjęcie,
 * imię i nazwisko, podpisane pola i stopka z ważnością oraz zegarem, który pokazuje, że to żywy dokument, a nie zrzut ekranu.
 */
export function DocFace({ doc, name, rows, person }: {
  doc: DocumentDef; name?: string; rows: Field[]; person?: { initials: string; photo?: string };
}) {
  const { persona, now } = useApp();
  const t = useT();
  return (
    <DocCard doc={doc} front face>
      {HEADING[doc.kind] ? <p className="n-face-rp" lang="pl">{HEADING[doc.kind]}</p> : null}
      {/* W prawdziwym dokumencie jest tu hologram z orłem; w prototypie bez godła, tylko mieniący się znak. */}
      <span className="n-holo" aria-hidden="true" />
      <div className="n-face">
        <div className="n-face-id">
          <Avatar {...(person ?? { initials: persona.initials, photo: persona.photo })} />
          {/* flaga pod zdjęciem jak w mDowodzie (bez godła) */}
          {doc.kind === 'mdowod' || doc.kind === 'legitymacja' ? <span className="n-flag" aria-hidden="true" /> : null}
          {/* pole UE z prawa jazdy: 12 gwiazd w kole i „PL” */}
          {doc.kind === 'prawo-jazdy' ? (
            <svg className="n-eu" viewBox="0 0 52 32" aria-hidden="true">
              <rect width="52" height="32" rx="6" fill="#003399" />
              {Array.from({ length: 12 }, (_, i) => (
                <circle key={i} r="1.1" fill="#FFCC00" cx={26 + 11 * Math.sin((i * Math.PI) / 6)} cy={16 - 11 * Math.cos((i * Math.PI) / 6)} />
              ))}
              <text x="26" y="16" textAnchor="middle" dominantBaseline="central" fontSize="8" fontWeight="700" fill="#FFFFFF">PL</text>
            </svg>
          ) : null}
        </div>
        <dl className="n-face-data">
          {name ? (
            <div>
              <dt className="sr-only">{t('Imię i nazwisko')}</dt>
              <dd lang="pl">{name}</dd>
            </div>
          ) : null}
          {rows.map((f) => (
            <div className="n-face-row" key={f.label}>
              <dt>{t(f.label)}</dt>
              <dd lang="pl">{fillTemplate(f.value, now)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <CardFooter doc={doc} now={now} />
    </DocCard>
  );
}
