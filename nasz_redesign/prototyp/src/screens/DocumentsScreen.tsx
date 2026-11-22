import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useT } from '../i18n/useT';
import type { DocumentDef } from '../domain/types';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DOC_ICON, DocCard } from '../ui/DocCard';
import { Plate, isPlate } from '../ui/Plate';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { Row } from '../ui/Row';
import { animates } from '../ui/Sheet';
import { Shortcuts, cardIdentity, statusText } from './docParts';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

export function DocumentsScreen() {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const docs = persona.documents;
  const [frontId, setFrontId] = useState(docs[0]?.id);
  const [shownId, setShownId] = useState<string | null>(null);
  const front = docs.find((d) => d.id === frontId) ?? docs[0];
  if (!front) return null;
  const back = docs.filter((d) => d.id !== front.id);
  // Kolejność w drzewie się nie zmienia; karta dostaje tylko nowe miejsce w stosie (CSS przesuwa ją do niego).
  const slotOf = (d: DocumentDef) => (d.id === front.id ? back.length : back.indexOf(d));
  const attention = docs.filter((d) => d.status.tone !== 'ok');

  async function openDetails(documentId: string, button?: HTMLButtonElement) {
    const label = button?.firstElementChild;
    if (button && label && animates() && typeof label.animate === 'function') {
      if (label.getAnimations().length) return;
      await label.animate([
        { transform: 'scale(1)', easing: 'ease-out' },
        { transform: 'scale(.95)', offset: .35, easing: 'ease-out' },
        { transform: 'scale(1)' },
      ], 140).finished.catch(() => {});
      if (!button.isConnected || button.closest('[inert]')) return;
    }
    nav.push({ name: 'document', documentId });
  }

  return (
    <div className="screen documents">
      <TopBar title={t('Dokumenty')} />
      <div className="n-stack" style={{ '--n': back.length } as CSSProperties}>
        {docs.map((d) => {
          const who = cardIdentity(d, persona, t);
          const vehicle = d.kind === 'pojazd';
          const status = statusText(d, now, t);
          const family = d.kind === 'kdr';
          const secret = family ? [] : d.fields.filter((f) => f.sensitive);
          const shown = shownId === d.id;
          return (
            <DocCard key={d.id} doc={d} front={d.id === front.id} slot={slotOf(d)} statusText={status}
              onSelect={() => { setFrontId(d.id); setShownId(null); }}
              onOpen={() => void openDetails(d.id)}>
              <div className="n-cid">
                {vehicle ? <Avatar initials={t(d.title).slice(0, 1)} photo={d.photo} car /> : <Avatar initials={persona.initials} photo={persona.photo} />}
                <span>
                  <b>{who.name}</b>
                  {/* „Pokaż dane” odsłania ukryte pola tu, na karcie; pełny dokument jest pod „Szczegóły”. */}
                  {shown ? secret.map((f) => <small key={f.label}>{t(f.label)}: <span lang="pl">{f.value}</span></small>) : who.sub ? (isPlate(who.sub) ? <Plate value={who.sub} /> : <small>{who.sub}</small>) : null}
                  {family ? <small>{status}</small> : null}
                </span>
              </div>
              <div className={`n-cacts${secret.length ? '' : ' one'}`}>
                {vehicle ? (
                  <span className="n-vehicle-status"><Icon name="cal" />{status}</span>
                ) : null}
                {secret.length ? (
                  <button type="button" className="fill" aria-pressed={shown} onClick={() => setShownId(shown ? null : d.id)}>
                    {shown ? t('Ukryj dane') : t('Pokaż dane')}
                  </button>
                ) : null}
                <button type="button" className={vehicle ? 'n-vehicle-details' : secret.length ? undefined : 'fill'}
                  onClick={(event) => void openDetails(d.id, event.currentTarget)}>
                  {vehicle ? <span>{t('Szczegóły')}<Icon name="chev" /></span> : t('Szczegóły')}
                </button>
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
