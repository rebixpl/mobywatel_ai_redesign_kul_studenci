import type { Field } from '../domain/types';
import { CASES } from '../domain/cases';
import { serviceWorks } from '../domain/services';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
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
import { ShortcutButton, Shortcuts, statusText, vehicleDates } from './docParts';
import { DocFace } from './DocFace';
import { useNav } from './useNav';
import { useOpenService } from '../state/effects';
import { InfoRow } from '../ui/InfoRow';
import { CopyButton } from '../ui/CopyButton';
import { relativeDue } from '../lib/dates';
import { Callout } from '../ui/Callout';
import { AgentNote } from '../ui/AgentNote';
import { LOST_LABEL, RENEW_LABEL, type DocAction } from '../domain/docHelp';

/** Imię i nazwisko stoi na karcie w jednej linii, więc te pola nie powtarzają się niżej. */
const NAME_LABELS = ['Imię', 'Nazwisko', 'Imię i nazwisko'];
/** Karty mDowodu i mPrawa jazdy: te pola, w tej kolejności i z tymi podpisami co w aplikacji mObywatel (podpis, pole w danych).
 * Prawo jazdy bierze dane osobowe z mDowodu, jak aplikacja z rejestru. */
const FACE: Partial<Record<string, [string, string][]>> = {
  mdowod: [['Imię (imiona)', 'Imię'], ['Nazwisko', 'Nazwisko'], ['Obywatelstwo', 'Obywatelstwo'], ['Data urodzenia', 'Data urodzenia'], ['Numer PESEL', 'PESEL']],
  pojazd: [['Marka i model', 'Marka i model'], ['Rodzaj pojazdu', 'Rodzaj pojazdu'], ['Numer rejestracyjny', 'Numer rejestracyjny']],
  legitymacja: [['Imię (imiona)', 'Imię'], ['Nazwisko', 'Nazwisko'], ['Data urodzenia', 'Data urodzenia'], ['Numer PESEL', 'PESEL'],
    ['Data wydania', 'Data wydania'], ['Nazwa uczelni', 'Uczelnia']],
  'prawo-jazdy': [['Imię (imiona)', 'Imię'], ['Nazwisko', 'Nazwisko'], ['Data urodzenia', 'Data urodzenia'], ['Numer PESEL', 'PESEL'], ['Kategorie', 'Kategorie']],
};
/** Punkty karne to osobna usługa (kółko „Punkty karne”), nie dana z dokumentu; zostają w danych dla asystenta. */
const HIDDEN = ['Punkty karne'];
const COPYABLE = /^(PESEL|VIN|Numer |Seria i numer)/;

/** Dane dokumentu są widoczne od razu, jak na karcie; `reveal` zostaje w adresie ekranu dla starych zapisów nawigacji. */
export function DocumentScreen({ documentId, relative }: { documentId: string; reveal?: boolean; relative?: number }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const openService = useOpenService();
  const t = useT();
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
  const person = doc.kind !== 'pojazd';
  // Data ważności, która stoi już w stopce karty, nie powtarza się ani na karcie, ani pod nią.
  const inFooter = (f: Field) => person && /ważn/i.test(f.label) && status.includes(fillTemplate(f.value, now));
  // Na karcie: imię i nazwisko oraz dwa pierwsze jawne pola (pojazd: model i tablica); reszta na liście pod kartą.
  // mDowód ma stały zestaw pól z aplikacji (PESEL widoczny od razu); inne dokumenty: imię i nazwisko oraz dwa pierwsze jawne pola.
  const face = FACE[doc.kind];
  const pool = [...doc.fields, ...(persona.documents.find((d) => d.kind === 'mdowod')?.fields ?? [])];
  const shownFrom = face ? face.map(([, from]) => pool.find((f) => f.label === from)).filter((f): f is Field => Boolean(f))
    : doc.fields.filter((f) => !f.sensitive && !NAME_LABELS.includes(f.label) && !inFooter(f)).slice(0, 2);
  const shown = face ? shownFrom.map((f) => ({ ...f, label: face.find(([, from]) => from === f.label)![0] })) : shownFrom;
  const rest = doc.fields.filter((f) => !shownFrom.includes(f) && !NAME_LABELS.includes(f.label) && !HIDDEN.includes(f.label) && !inFooter(f));
  // Sekcje pod kartą w kolejności pierwszego pola; pola bez sekcji idą do „Dane dokumentu”.
  const groups = [...new Set(rest.map((f) => f.group ?? 'Dane dokumentu'))].map((label) => ({ label, fields: rest.filter((f) => (f.group ?? 'Dane dokumentu') === label) }));
  const reminders = persona.today.filter((i) => i.documentId === doc.id && i.dueInDays !== undefined);
  // Stopka karty pojazdu: dwa terminy (te same co na karcie w Dokumentach).
  const terms = vehicleDates(doc, now).map(({ field, text, date, days, tone }) => (
    { key: field, tone, text: t(text, { date }) + (tone === 'ok' ? '' : `, ${relativeDue(days, t.lang)}`) }));
  // Cztery kółka z tą samą rolą na każdym dokumencie: pokaż, główna usługa, odnów, zgubiony. Inne usługi dokumentu to wiersze pod danymi.
  const more = doc.shortcuts.filter((s) => s.serviceId && serviceWorks(s.serviceId, persona));
  const sheet = (action: DocAction) => () => nav.sheet({ name: 'docAction', documentId: doc.id, action });
  const main = doc.kind === 'mdowod' ? <ShortcutButton icon="userlock" label={t('Zastrzeż PESEL')} onClick={sheet('pesel')} />
    : doc.kind === 'prawo-jazdy' ? <ShortcutButton icon="gauge" label={t('Punkty karne')} onClick={() => openService('punkty-karne')} />
    : <ShortcutButton icon="ticket" label={t('Ulgi studenckie')} onClick={() => nav.sheet({ name: 'discounts', documentId: doc.id })} />;
  // Ewa ma już sprawę nowego dowodu, więc jej „Nowy dowód” otwiera tę sprawę zamiast opisu.
  const renew = doc.kind === 'mdowod' && serviceWorks('dowod-osobisty', persona) ? () => openService('dowod-osobisty') : sheet('renew');

  return (
    <div className="screen document">
      <NavBar title={t(doc.title)} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="sr-only" tabIndex={-1}>{t(doc.title)}</h1>
        {person ? <DocFace doc={doc} name={face ? undefined : `${persona.firstName} ${persona.lastName}`} rows={shown} /> : (
          <DocCard doc={doc} front face statusText={status}>
            <div className="n-face">
              <div className="n-face-id">
                {doc.photo ? <Avatar initials="" photo={doc.photo} car /> : <span className="n-av n-face-ic" aria-hidden="true"><Icon name="car" /></span>}
              </div>
              <dl className="n-face-data">
                {shown.map((f) => (
                  <div key={f.label}>
                    <dt className="sr-only">{t(f.label)}</dt>
                    <dd lang="pl" className={f.label === 'Rodzaj pojazdu' ? 'n-face-type' : undefined}>{isPlate(f.value) ? <Plate value={f.value} /> : fillTemplate(f.value, now)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <ul className="n-face-foot n-face-dates">
              {terms.map((d) => (
                <li key={d.key} className={`n-face-valid ${d.tone}`}><Icon name={d.tone === 'ok' ? 'check' : 'info'} />{d.text}</li>
              ))}
            </ul>
          </DocCard>
        )}
      </div>
      <Shortcuts doc={doc} items={[]}
        onQr={person ? () => nav.sheet({ name: 'documentQr', documentId: doc.id }) : undefined}>
        {person ? <>
          {main}
          <ShortcutButton icon="renew" label={t(RENEW_LABEL[doc.kind])} onClick={renew} />
        </> : <>
          <ShortcutButton icon="history" label={t('Historia pojazdu')} onClick={() => nav.push({ name: 'vehicleHistory', documentId: doc.id })} />
          <ShortcutButton icon="coin" label={t('Sprzedaż')} onClick={sheet('sell')} />
          <ShortcutButton icon="crash" label={t('mStłuczka')} onClick={sheet('crash')} />
        </>}
        <ShortcutButton icon="lost" label={t(LOST_LABEL[doc.kind])} onClick={sheet('lost')} />
      </Shortcuts>
      {/* Okrągłe przyciski zawsze zaraz pod kartą, jak na innych dokumentach; ostrzeżenie, przypomnienie i dopisek agenta pod nimi. */}
      {(person && doc.status.tone !== 'ok') || reminders.length || doc.agentNote ? <div className="n-pad doc-notes">
        {/* Status stoi w stopce karty; osobny wiersz zostaje tylko dla ostrzeżeń dokumentu osobistego. */}
        {!person || doc.status.tone === 'ok' ? null : <Group>
          <StatusRow tone={doc.status.tone} title={status} />
        </Group>}
        {/* Termin z ekranu Dziś stoi w stopce karty; tu tylko, co z nim zrobić (bez arkusza, który odsyłałby do tego samego ekranu). */}
        {reminders.map((i) => (
          <div key={i.id} className="doc-reminder">
            <Callout kind="info">
              <p>{i.detail ? t(i.detail) : `${fillTemplate(t(i.title), now, t.lang)}, ${relativeDue(i.dueInDays!, t.lang)}.`}</p>
            </Callout>
          </div>
        ))}
        {doc.agentNote ? <AgentNote quiet text={fillTemplate(t(doc.agentNote), now, t.lang)} /> : null}
      </div> : null}
      {groups.map((g) => (
        <Group key={g.label} label={t(g.label)}>
          {g.fields.map((f) => (
            <InfoRow key={f.label} label={t(f.label)} lang="pl" value={fillTemplate(f.value, now)}
              // Numery, które przepisuje się do formularzy.
              action={COPYABLE.test(f.label)
                ? <CopyButton value={f.value} label={t('Skopiuj: {label}', { label: t(f.label) })} /> : undefined} />
          ))}
        </Group>
      ))}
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
