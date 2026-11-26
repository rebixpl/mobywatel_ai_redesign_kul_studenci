import type { DocumentDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { Group } from '../ui/Group';
import { Row } from '../ui/Row';
import { NavBar } from '../ui/NavBar';
import { ShortcutButton, Shortcuts } from './docParts';
import { DocFace } from './DocFace';
import { useNav } from './useNav';
import { LOST_LABEL, RENEW_LABEL } from '../domain/docHelp';

const initialsOf = (name: string) => name.split(' ').map((w) => w[0]).join('');

/** Karta Dużej Rodziny; z `relative` to karta członka rodziny z „Moi bliscy”, okazywana tak jak własna. */
export function FamilyCardScreen({ doc: own, relative }: { doc: DocumentDef; relative?: number }) {
  const t = useT();
  const nav = useNav();
  const { now } = useApp();
  const r = relative === undefined ? undefined : own.relatives?.[relative];
  const doc: DocumentDef = r ? {
    ...own,
    holder: r.name,
    status: { tone: 'ok', text: r.validUntil ? `Ważna do ${fillTemplate(r.validUntil, now)}` : 'Ważna bezterminowo' },
    fields: [{ label: 'Numer karty', value: r.number }, { label: 'PESEL', value: r.pesel }],
    relatives: undefined,
    shortcuts: [],
  } : own;
  // Nagłówek zawsze nazywa dokument; imię bliskiego stoi na karcie.
  const title = t(doc.title);

  return (
    <div className="screen document">
      <NavBar title={title} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="sr-only" tabIndex={-1}>{r ? `${title}: ${r.name}` : title}</h1>
        <DocFace doc={doc} name={doc.holder} rows={doc.fields.filter((f) => f.label === 'Numer karty' || f.label === 'PESEL')} person={r ? { initials: initialsOf(r.name), photo: r.photo } : undefined} />
      </div>
      <Shortcuts doc={doc} onQr={() => nav.sheet({ name: 'documentQr', documentId: doc.id, relative })}>
        <ShortcutButton icon="search" label={t('Znajdź zniżki')} onClick={() => nav.sheet({ name: 'discounts', documentId: doc.id, relative })} />
        <ShortcutButton icon="renew" label={t(RENEW_LABEL.kdr)} onClick={() => nav.sheet({ name: 'docAction', documentId: doc.id, action: 'renew' })} />
        <ShortcutButton icon="lost" label={t(LOST_LABEL.kdr)} onClick={() => nav.sheet({ name: 'docAction', documentId: doc.id, action: 'lost' })} />
      </Shortcuts>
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
    </div>
  );
}
