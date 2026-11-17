import { useState } from 'react';
import type { DocKind, IconName } from '../domain/types';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DocCard } from '../ui/DocCard';
import { Group } from '../ui/Group';
import { LargeTitle } from '../ui/LargeTitle';
import { Row } from '../ui/Row';
import { Shortcuts, cardIdentity, statusText } from './docParts';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

export const DOC_ICON: Record<DocKind, IconName> = {
  mdowod: 'id', 'prawo-jazdy': 'car', kdr: 'fam', pojazd: 'car', legitymacja: 'id',
};

export function DocumentsScreen() {
  const { persona, now } = useApp();
  const nav = useNav();
  const docs = persona.documents;
  const [frontId, setFrontId] = useState(docs[0]?.id);
  const front = docs.find((d) => d.id === frontId) ?? docs[0];
  if (!front) return null;
  const back = docs.filter((d) => d.id !== front.id);
  const who = cardIdentity(front, persona);
  const attention = docs.filter((d) => d.status.tone !== 'ok');

  return (
    <div className="screen documents">
      <TopBar />
      <LargeTitle title="Dokumenty" />
      <div className="n-stack">
        {back.map((d) => (
          <DocCard key={d.id} doc={d} front={false} statusText={statusText(d, now)} onClick={() => setFrontId(d.id)} />
        ))}
        <DocCard doc={front} front statusText={statusText(front, now)}>
          <div className="n-cid">
            <Avatar initials={front.kind === 'pojazd' ? front.title.slice(0, 1) : persona.initials} />
            <span><b>{who.name}</b><small>{who.sub}</small></span>
          </div>
          <div className="n-cacts">
            <button type="button" className="fill" onClick={() => nav.push({ name: 'document', documentId: front.id, reveal: true })}>
              Pokaż dane
            </button>
            <button type="button" onClick={() => nav.push({ name: 'document', documentId: front.id })}>Szczegóły</button>
          </div>
        </DocCard>
      </div>
      <Shortcuts doc={front} />
      {attention.length > 0 ? (
        <Group label="Wymaga uwagi">
          {attention.map((d) => (
            <Row key={d.id} icon={{ name: DOC_ICON[d.kind], tint: d.status.tone === 'alert' ? 'red' : 'violet' }}
              title={d.title} subtitle={statusText(d, now)} tone={d.status.tone} chevron
              onClick={() => nav.push({ name: 'document', documentId: d.id })} />
          ))}
        </Group>
      ) : null}
    </div>
  );
}
