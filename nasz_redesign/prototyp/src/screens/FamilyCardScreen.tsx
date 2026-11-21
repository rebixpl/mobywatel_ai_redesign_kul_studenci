import { useState } from 'react';
import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { maskSensitive } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { useOpenService } from '../state/effects';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { DocCard } from '../ui/DocCard';
import { Icon } from '../ui/Icon';
import { NavBar } from '../ui/NavBar';
import { statusText } from './docParts';
import { useNav } from './useNav';

export function FamilyCardScreen({ doc }: { doc: DocumentDef }) {
  const { persona, now } = useApp();
  const t = useT();
  const nav = useNav();
  const open = useOpenService();
  const [familyOpen, setFamilyOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const number = doc.fields.find((field) => field.label === 'Numer karty')?.value;
  const pesel = doc.fields.find((field) => field.label === 'PESEL')?.value;
  const familySize = doc.fields.find((field) => field.label === 'Liczba osób w rodzinie')?.value;

  return (
    <div className="screen document">
      <NavBar title={t(doc.title)} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="sr-only" tabIndex={-1}>{t(doc.title)}</h1>
        <DocCard doc={doc} front face>
          <div className="n-face">
            <div className="n-face-id"><Avatar initials={persona.initials} photo={persona.photo} /></div>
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
            </dl>
          </div>
          <div className="n-kdr-footer">
            <span className="n-kdr-valid">
              <Icon name={doc.status.tone === 'ok' ? 'check' : 'info'} />{statusText(doc, now, t)}
            </span>
            <span className="n-badge" aria-hidden="true"><Icon name="fam" /></span>
          </div>
        </DocCard>
      </div>
      <div className="n-short n-kdr-shortcuts">
        <button type="button" className="n-kdr-present" onClick={() => nav.sheet({ name: 'familyCardPresentation', documentId: doc.id })}>
          <i className="glass"><Icon name="id" /></i>{t('Okaż kartę')}
        </button>
        <a href="https://empatia.gov.pl/znizki-i-ulgi-partnerow-kdr" target="_blank" rel="noopener noreferrer">
          <i className="glass"><Icon name="search" /></i>{t('Znajdź zniżki')}
        </a>
        <button type="button" aria-expanded={familySize ? familyOpen : undefined}
          aria-controls={familySize ? 'kdr-family' : undefined}
          onClick={() => familySize ? setFamilyOpen((value) => !value) : open('rodzina')}>
          <i className="glass"><Icon name="fam" /></i>{t('Rodzina')}
        </button>
      </div>
      {familySize ? (
        <div className="n-pad n-kdr-family" id="kdr-family" hidden={!familyOpen}>
          <p className="n-grp n-kdr-family-count">{t('Liczba osób w rodzinie')}: {familySize}</p>
        </div>
      ) : null}
      {pesel ? (
        <div className="n-pad n-kdr-data">
          <details className="n-grp" onToggle={(event) => { if (!event.currentTarget.open) setShown(false); }}>
            <summary>{t('Dane dokumentu')}<Icon name="chev" /></summary>
            <div className="n-r n-kv">
              <span className="tx"><small>PESEL</small><b>{shown ? pesel : maskSensitive(pesel)}</b></span>
              <button type="button" className="n-pill" aria-pressed={shown} onClick={() => setShown((value) => !value)}>
                {shown ? t('Ukryj dane') : t('Pokaż dane')}
              </button>
            </div>
          </details>
        </div>
      ) : null}
      <div className="n-pad doc-ask">
        <Button variant="link" icon="assistant" onClick={() => nav.push({ name: 'assistant', context: { documentId: doc.id } })}>
          {t('Zapytaj o ten dokument')}
        </Button>
      </div>
    </div>
  );
}
