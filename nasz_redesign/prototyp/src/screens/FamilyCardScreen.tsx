import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useApp } from '../state/AppProvider';
import { useOpenService } from '../state/effects';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Group } from '../ui/Group';
import { Row } from '../ui/Row';
import { Icon } from '../ui/Icon';
import { NavBar } from '../ui/NavBar';
import { FamilyCardFace } from './FamilyCardFace';
import { useNav } from './useNav';

const initialsOf = (name: string) => name.split(' ').map((w) => w[0]).join('');

/** Karta Dużej Rodziny; z `relative` to karta członka rodziny z „Moi bliscy”, okazywana tak jak własna. */
export function FamilyCardScreen({ doc: own, relative }: { doc: DocumentDef; relative?: number }) {
  const t = useT();
  const nav = useNav();
  const open = useOpenService();
  const { now } = useApp();
  const r = relative === undefined ? undefined : own.relatives?.[relative];
  const doc: DocumentDef = r ? {
    ...own,
    holder: r.name,
    status: { tone: 'ok', text: r.validUntil ? `Ważna do ${fillTemplate(r.validUntil, now)}` : 'Ważna bezterminowo' },
    fields: [{ label: 'Numer karty', value: r.number }, { label: 'PESEL', value: r.pesel }],
    relatives: undefined,
  } : own;
  const title = r ? r.name : t(doc.title);

  return (
    <div className="screen document">
      <NavBar title={title} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="sr-only" tabIndex={-1}>{r ? `${t(doc.title)}: ${r.name}` : title}</h1>
        <FamilyCardFace doc={doc} person={r ? { initials: initialsOf(r.name), photo: r.photo } : undefined} />
      </div>
      <div className="n-short n-kdr-shortcuts">
        <button type="button" className="n-kdr-present" onClick={() => nav.sheet({ name: 'familyCardPresentation', documentId: doc.id, relative })}>
          <i className="glass"><Icon name="qr" /></i>{t('Kod QR')}
        </button>
        <button type="button" onClick={() => nav.sheet({ name: 'familyCardDiscounts', documentId: doc.id, relative })}>
          <i className="glass"><Icon name="search" /></i>{t('Znajdź zniżki')}
        </button>
        {r ? null : (
          <button type="button" onClick={() => open('rodzina')}>
            <i className="glass"><Icon name="fam" /></i>{t('Rodzina')}
          </button>
        )}
      </div>
      {doc.relatives?.length ? (
        <Group label={t('Moi bliscy')}>
          {doc.relatives.map((p, i) => (
            <Row key={p.name} lead={<Avatar initials={initialsOf(p.name)} photo={p.photo} />} chevron
              title={p.name}
              onClick={() => nav.push({ name: 'document', documentId: doc.id, relative: i })}
              subtitle={p.validUntil
                ? t('{relation}, ważna do {date}', { relation: t(p.relation), date: fillTemplate(p.validUntil, now) })
                : t('{relation}, ważna bezterminowo', { relation: t(p.relation) })} />
          ))}
        </Group>
      ) : null}
      <div className="n-pad doc-ask">
        <Button variant="link" icon="assistant" onClick={() => nav.push({ name: 'assistant', context: { documentId: doc.id } })}>
          {t('Zapytaj o ten dokument')}
        </Button>
      </div>
    </div>
  );
}
