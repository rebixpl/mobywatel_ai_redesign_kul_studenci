import { useState } from 'react';
import { CASES } from '../domain/cases';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { maskSensitive } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { DocCard } from '../ui/DocCard';
import { Group } from '../ui/Group';
import { NavBar } from '../ui/NavBar';
import { Row } from '../ui/Row';
import { StatusRow } from '../ui/StatusRow';
import { Shortcuts, cardIdentity, statusText } from './docParts';
import { useNav } from './useNav';

export function DocumentScreen({ documentId, reveal }: { documentId: string; reveal?: boolean }) {
  const { persona, now } = useApp();
  const nav = useNav();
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
  const who = cardIdentity(doc, persona, t);
  const status = statusText(doc, now, t);
  const related = doc.relatedCaseIds.map((id) => CASES[id]).filter((c) => c && c.personaId === persona.id);
  const hasSensitive = doc.fields.some((f) => f.sensitive);

  return (
    <div className="screen document">
      <NavBar title={t(doc.title)} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="sr-only" tabIndex={-1}>{t(doc.title)}</h1>
        <DocCard doc={doc} front statusText={status}>
          <div className="n-cid">
            {doc.kind === 'pojazd' ? <Avatar initials={t(doc.title).slice(0, 1)} /> : <Avatar initials={persona.initials} photo={persona.photo} />}
            <span><b>{who.name}</b><small lang="pl">{doc.kind === 'pojazd' ? who.sub : persona.address}</small></span>
          </div>
        </DocCard>
        <Group>
          <StatusRow tone={doc.status.tone} title={doc.status.tone === 'ok' ? t('Dokument ważny') : status}
            subtitle={doc.status.tone === 'ok' ? status : undefined} />
        </Group>
      </div>
      <Shortcuts doc={doc} />
      <section className="n-grp-wrap">
        <div className="sec-head">
          <h2 className="n-sec" id="doc-data">{t('Dane dokumentu')}</h2>
          {hasSensitive ? (
            <button type="button" className="n-pill" aria-pressed={shown} onClick={() => setShown((v) => !v)}>
              {shown ? t('Ukryj dane') : t('Pokaż dane')}
            </button>
          ) : null}
        </div>
        <div className="n-grp" role="group" aria-labelledby="doc-data">
          {doc.fields.map((f) => (
            <div className="n-r n-kv" key={f.label}>
              <span className="tx">
                <small>{t(f.label)}</small>
                <b lang="pl">{f.sensitive && !shown ? maskSensitive(f.value) : fillTemplate(f.value, now)}</b>
              </span>
            </div>
          ))}
        </div>
      </section>
      {related.length > 0 ? (
        <Group label={t('Sprawy związane z tym dokumentem')}>
          {related.map((c) => (
            <Row key={c!.id} icon={{ name: 'mail', tint: 'blue' }} title={fillTemplate(t(c!.title), now, t.lang)} subtitle={<span lang="pl">{c!.authority}</span>}
              chevron onClick={() => nav.push({ name: 'case', caseId: c!.id })} />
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
