import { useLayoutEffect, useRef, useState } from 'react';
import { useT } from '../i18n/useT';
import type { DocKind, IconName } from '../domain/types';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DocCard } from '../ui/DocCard';
import { Group } from '../ui/Group';
import { LargeTitle } from '../ui/LargeTitle';
import { Row } from '../ui/Row';
import { captureStack, playStack, type StackSnapshot } from '../ui/stackFlip';
import { Shortcuts, cardIdentity, statusText } from './docParts';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

export const DOC_ICON: Record<DocKind, IconName> = {
  mdowod: 'id', 'prawo-jazdy': 'car', kdr: 'fam', pojazd: 'car', legitymacja: 'id',
};

export function DocumentsScreen() {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const docs = persona.documents;
  const [frontId, setFrontId] = useState(docs[0]?.id);
  const stackRef = useRef<HTMLDivElement>(null);
  const before = useRef<StackSnapshot | null>(null);
  useLayoutEffect(() => {
    if (before.current && stackRef.current) playStack(stackRef.current, before.current);
    before.current = null;
  }, [frontId]);
  const front = docs.find((d) => d.id === frontId) ?? docs[0];
  if (!front) return null;
  const back = docs.filter((d) => d.id !== front.id);
  const pick = (id: string) => {
    before.current = stackRef.current && captureStack(stackRef.current);
    setFrontId(id);
  };
  const who = cardIdentity(front, persona, t);
  const attention = docs.filter((d) => d.status.tone !== 'ok');

  return (
    <div className="screen documents">
      <TopBar />
      <LargeTitle title={t('Dokumenty')} />
      <div className="n-stack" ref={stackRef}>
        {back.map((d) => (
          <DocCard key={d.id} doc={d} front={false} statusText={statusText(d, now, t)} onClick={() => pick(d.id)} />
        ))}
        <DocCard key={front.id} doc={front} front statusText={statusText(front, now, t)}>
          <div className="n-cid">
            <Avatar initials={front.kind === 'pojazd' ? t(front.title).slice(0, 1) : persona.initials} />
            <span><b>{who.name}</b><small>{who.sub}</small></span>
          </div>
          <div className="n-cacts">
            <button type="button" className="fill" onClick={() => nav.push({ name: 'document', documentId: front.id, reveal: true })}>
              {t('Pokaż dane')}
            </button>
            <button type="button" onClick={() => nav.push({ name: 'document', documentId: front.id })}>{t('Szczegóły')}</button>
          </div>
        </DocCard>
      </div>
      <Shortcuts doc={front} />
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
