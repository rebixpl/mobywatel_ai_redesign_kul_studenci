import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useT } from '../i18n/useT';
import type { DocKind, DocumentDef, IconName } from '../domain/types';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DocCard } from '../ui/DocCard';
import { Group } from '../ui/Group';
import { Row } from '../ui/Row';
import { Shortcuts, cardIdentity, statusText } from './docParts';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

export const DOC_ICON: Record<DocKind, IconName> = {
  mdowod: 'id', 'prawo-jazdy': 'wheel', kdr: 'fam', pojazd: 'car', legitymacja: 'cap',
};

export function DocumentsScreen() {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const docs = persona.documents;
  const [frontId, setFrontId] = useState(docs[0]?.id);
  const front = docs.find((d) => d.id === frontId) ?? docs[0];
  if (!front) return null;
  const back = docs.filter((d) => d.id !== front.id);
  // Kolejność w drzewie się nie zmienia; karta dostaje tylko nowe miejsce w stosie (CSS przesuwa ją do niego).
  const slotOf = (d: DocumentDef) => (d.id === front.id ? back.length : back.indexOf(d));
  const attention = docs.filter((d) => d.status.tone !== 'ok');

  return (
    <div className="screen documents">
      <TopBar title={t('Dokumenty')} />
      <div className="n-stack" style={{ '--n': back.length } as CSSProperties}>
        {docs.map((d) => {
          const who = cardIdentity(d, persona, t);
          return (
            <DocCard key={d.id} doc={d} front={d.id === front.id} slot={slotOf(d)} statusText={statusText(d, now, t)}
              onClick={() => setFrontId(d.id)}>
              <div className="n-cid">
                {d.kind === 'pojazd' ? <Avatar initials={t(d.title).slice(0, 1)} /> : <Avatar initials={persona.initials} photo={persona.photo} />}
                <span><b>{who.name}</b><small>{who.sub}</small></span>
              </div>
              <div className="n-cacts">
                <button type="button" className="fill" onClick={() => nav.push({ name: 'document', documentId: d.id, reveal: true })}>
                  {t('Pokaż dane')}
                </button>
                <button type="button" onClick={() => nav.push({ name: 'document', documentId: d.id })}>{t('Szczegóły')}</button>
              </div>
            </DocCard>
          );
        })}
      </div>
      {/* Nowy klucz: skróty wymienionej karty pojawiają się łagodnie zamiast podmieniać się w miejscu. */}
      <Shortcuts key={front.id} doc={front} />
      {attention.length > 0 ? (
        <Group label={t('Wymaga uwagi')}>
          {attention.map((d) => (
            <Row key={d.id} icon={{ name: DOC_ICON[d.kind], tint: d.status.tone === 'alert' ? 'red' : 'violet' }}
              title={t(d.title)} subtitle={statusText(d, now, t)} tone={d.status.tone} chevron
              onClick={() => nav.push({ name: 'document', documentId: d.id })} />
          ))}
        </Group>
      ) : null}
    </div>
  );
}
