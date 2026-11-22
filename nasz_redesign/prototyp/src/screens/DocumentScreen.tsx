import { useState } from 'react';
import type { Field } from '../domain/types';
import { CASES } from '../domain/cases';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { maskSensitive } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { DocCard } from '../ui/DocCard';
import { Plate, isPlate } from '../ui/Plate';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { NavBar } from '../ui/NavBar';
import { Row } from '../ui/Row';
import { StatusRow } from '../ui/StatusRow';
import { FamilyCardScreen } from './FamilyCardScreen';
import { CardFooter, Shortcuts, statusText } from './docParts';
import { useNav } from './useNav';
import { useOpenService } from '../state/effects';
import { InfoRow } from '../ui/InfoRow';
import { Pill } from '../ui/Pill';

/** Imię i nazwisko wielkimi literami, jak na dowodzie; inne wartości („PZU, do …”) zwykłe. */
const NAME_LABELS = ['Imię', 'Nazwisko', 'Imię i nazwisko'];
const VEHICLE_FACE_LABELS = ['Marka i model', 'Numer rejestracyjny'];

export function DocumentScreen({ documentId, reveal, relative }: { documentId: string; reveal?: boolean; relative?: number }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const openService = useOpenService();
  const t = useT();
  const [shown, setShown] = useState(Boolean(reveal));
  const doc = persona.documents.find((d) => d.id === documentId);
  if (!doc) {
    return (
      <div className="screen">
        <NavBar title={t('Dokument')} onBack={nav.pop} />
        <div className="n-pad"><h1 className="n-h2" tabIndex={-1}>{t('Nie ma takiego dokumentu')}</h1></div>
      </div>
    );
  }
  if (doc.kind === 'kdr') return <FamilyCardScreen key={doc.holder} doc={doc} relative={relative} />;
  const status = statusText(doc, now, t);
  const related = doc.relatedCaseIds.map((id) => CASES[id]).filter((c) => c && c.personaId === persona.id);
  // Na karcie, jak w mObywatelu: osoba (gdy dokument nie ma pól z imieniem) i pierwsze jawne pola; reszta na liście pod kartą.
  const open = doc.fields.filter((f) => !f.sensitive);
  const person = doc.kind !== 'pojazd';
  const face: Field[] = doc.fields.some((f) => f.label === 'Imię') ? open.slice(0, 3)
    : person ? [{ label: 'Imię i nazwisko', value: `${persona.firstName} ${persona.lastName}` }, ...open.slice(0, 2)]
    : open.slice(0, 2);
  // Data ważności, która stoi już w stopce karty, nie powtarza się w danych pod kartą.
  const rest = doc.fields.filter((f) => !face.includes(f) && !(person && /ważn/i.test(f.label) && status.includes(fillTemplate(f.value, now))));
  // W rzędzie mieszczą się 4 kółka (jak przy KDR); usługi ponad to idą jako wiersze pod danymi.
  const room = 4 - (person ? 1 : 0) - 1;
  const circles = doc.shortcuts.slice(0, room);
  const more = doc.shortcuts.slice(room).filter((s) => s.serviceId);
  const hasSensitive = rest.some((f) => f.sensitive);

  return (
    <div className="screen document">
      <NavBar title={t(doc.title)} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="sr-only" tabIndex={-1}>{t(doc.title)}</h1>
        <DocCard doc={doc} front face statusText={status}>
          <div className="n-face">
            <div className="n-face-id">
              {person ? <Avatar initials={persona.initials} photo={persona.photo} /> : doc.photo ? <Avatar initials="" photo={doc.photo} car />
                : <span className="n-av n-face-ic" aria-hidden="true"><Icon name="car" /></span>}
              {person ? <span className="n-flag" aria-hidden="true" /> : null}
            </div>
            <dl className="n-face-data">
              {face.map((f) => (
                <div key={f.label}>
                  <dt className={!person && VEHICLE_FACE_LABELS.includes(f.label) ? 'sr-only' : undefined}>{t(f.label)}</dt>
                  <dd lang="pl" className={NAME_LABELS.includes(f.label) ? 'up' : undefined}>
                    {isPlate(f.value) ? <Plate value={f.value} /> : fillTemplate(f.value, now)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {person ? <CardFooter doc={doc} now={now} /> : null}
        </DocCard>
        {/* Dokument osobisty ma status w stopce karty; osobny wiersz zostaje dla pojazdu i dla ostrzeżeń. */}
        {person && doc.status.tone === 'ok' ? null : <Group>
          <StatusRow tone={doc.status.tone} title={doc.status.tone === 'ok' ? t('Dokument ważny') : status}
            subtitle={doc.status.tone === 'ok' ? status : undefined} />
        </Group>}
      </div>
      <Shortcuts doc={doc} items={circles} onAsk={() => nav.push({ name: 'assistant', context: { documentId: doc.id } })}
        onQr={person ? () => nav.sheet({ name: 'documentQr', documentId: doc.id }) : undefined} />
      {rest.length > 0 ? (
        <Group label={t('Dane dokumentu')} action={hasSensitive ? (
          <Pill pressed={shown} onClick={() => setShown((v) => !v)}>{shown ? t('Ukryj dane') : t('Pokaż dane')}</Pill>
        ) : null}>
          {rest.map((f) => (
            <InfoRow key={f.label} label={t(f.label)} lang="pl" value={f.sensitive && !shown ? maskSensitive(f.value) : fillTemplate(f.value, now)} />
          ))}
        </Group>
      ) : null}
      {more.length > 0 ? (
        <Group label={t('Usługi')}>
          {more.map((s) => <Row key={s.label} icon={{ name: s.icon, tint: 'blue' }} title={t(s.label)} chevron onClick={() => openService(s.serviceId!)} />)}
        </Group>
      ) : null}
      {related.length > 0 ? (
        <Group label={t('Sprawy związane z tym dokumentem')}>
          {related.map((c) => (
            <Row key={c!.id} icon={{ name: 'mail', tint: 'blue' }} title={fillTemplate(t(c!.title), now, t.lang)} subtitle={<span lang="pl">{c!.authority}</span>}
              chevron onClick={() => nav.push({ name: 'case', caseId: c!.id })} />
          ))}
        </Group>
      ) : null}
    </div>
  );
}
