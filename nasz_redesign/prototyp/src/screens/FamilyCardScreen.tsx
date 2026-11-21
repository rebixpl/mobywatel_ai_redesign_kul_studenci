import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { useOpenService } from '../state/effects';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { NavBar } from '../ui/NavBar';
import { FamilyCardFace } from './FamilyCardFace';
import { useNav } from './useNav';

export function FamilyCardScreen({ doc }: { doc: DocumentDef }) {
  const t = useT();
  const nav = useNav();
  const open = useOpenService();
  const familySize = doc.fields.find((field) => field.label === 'Liczba osób w rodzinie')?.value;

  return (
    <div className="screen document">
      <NavBar title={t(doc.title)} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="sr-only" tabIndex={-1}>{t(doc.title)}</h1>
        <FamilyCardFace doc={doc} />
      </div>
      <div className="n-short n-kdr-shortcuts">
        <button type="button" className="n-kdr-present" onClick={() => nav.sheet({ name: 'familyCardPresentation', documentId: doc.id })}>
          <i className="glass"><Icon name="qr" /></i>{t('Kod QR')}
        </button>
        <button type="button" onClick={() => nav.sheet({ name: 'familyCardDiscounts' })}>
          <i className="glass"><Icon name="search" /></i>{t('Znajdź zniżki')}
        </button>
        <button type="button" onClick={() => open('rodzina')}>
          <i className="glass"><Icon name="fam" /></i>{t('Rodzina')}
        </button>
      </div>
      {familySize ? (
        <div className="n-pad n-kdr-data">
          <details className="n-grp">
            <summary>{t('Dane dokumentu')}<Icon name="chev" /></summary>
            <div className="n-r n-kv">
              <span className="tx"><small>{t('Liczba osób w rodzinie')}</small><b>{familySize}</b></span>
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
