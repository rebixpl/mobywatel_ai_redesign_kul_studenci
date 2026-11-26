import { useEffect, useRef } from 'react';
import { CASES } from '../domain/cases';
import { caseDone } from '../domain/caseSelectors';
import { EXTRACTS, extractDef, feeText, issuedExtracts } from '../domain/extracts';
import { serviceWorks } from '../domain/services';
import { useT } from '../i18n/useT';
import { formatNumeric } from '../lib/dates';
import { formatPLN } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Group } from '../ui/Group';
import { HoldButton } from '../ui/HoldButton';
import { InfoRow } from '../ui/InfoRow';
import { NavBar } from '../ui/NavBar';
import { Row } from '../ui/Row';
import { useNav } from './useNav';

/**
 * „Wyciągi” w Usługach (wzór: „Витяги” w Diia): gotowe pliki PDF osoby i wyciągi do zamówienia.
 * Zaświadczenie o niekaralności to osobna sprawa (zuzanna-krk); tu jest jej gotowy PDF i wejście do niej.
 */
export function ExtractList() {
  const { persona, personaState, now } = useApp();
  const nav = useNav();
  const t = useT();
  const ready = issuedExtracts(persona, personaState.extracts, now);
  const krk = Object.values(CASES).find((d) => d.personaId === persona.id && d.serviceId === 'zaswiadczenie-krk');
  const krkDone = krk?.result && caseDone(personaState.cases[krk.id], krk.result.when) ? krk : undefined;
  const krkAt = krkDone && personaState.cases[krkDone.id]?.log.find((e) => e.type === 'delivered')?.at;
  const toOrder = EXTRACTS.filter((e) => e.available(persona));
  return (
    <>
      <h2 className="n-sec">{t('Gotowe')}</h2>
      {ready.length || krkDone ? (
        <Group>
          {krkDone ? <Row icon={{ name: 'doc', tint: 'blue' }} title={t('Zaświadczenie o niekaralności')}
            subtitle={krkAt ? t('Wydane {date}', { date: formatNumeric(new Date(krkAt)) }) : undefined} chevron
            onClick={() => nav.push({ name: 'pdf', caseId: krkDone.id })} /> : null}
          {ready.map(({ def, at }) => (
            <Row key={def.id} icon={{ name: 'doc', tint: 'blue' }} title={t(def.title)} subtitle={t('Wydane {date}', { date: formatNumeric(at) })} chevron
              onClick={() => nav.push({ name: 'pdf', extractId: def.id })} />
          ))}
        </Group>
      ) : <p className="svc-note">{t('Nie masz jeszcze wyciągów. Zamówiony trafi tutaj jako PDF.')}</p>}
      <h2 className="n-sec">{t('Zamów')}</h2>
      <Group>
        {krk && serviceWorks('zaswiadczenie-krk', persona) ? (
          <Row icon={{ name: 'shield', tint: 'blue' }} title={t('Zaświadczenie o niekaralności')} subtitle={t('Krajowy Rejestr Karny · od 20 zł')} chevron
            onClick={() => nav.push({ name: 'case', caseId: krk.id })} />
        ) : null}
        {toOrder.map((e) => (
          <Row key={e.id} icon={{ name: 'docAdd', tint: 'blue' }} title={t(e.title)} subtitle={`${t(e.authority)} · ${t(feeText(e.fee))}`} chevron
            onClick={() => nav.push({ name: 'extract', extractId: e.id })} />
        ))}
      </Group>
    </>
  );
}

/** Zamówienie wyciągu: skąd są dane, ile kosztuje, kiedy będzie; po zapłacie (przytrzymanie) albo pobraniu od razu PDF. */
export function ExtractScreen({ extractId }: { extractId: string }) {
  const { persona, personaState, now, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  const def = extractDef(extractId);
  if (!def) return null;
  const had = issuedExtracts(persona, personaState.extracts, now).find((e) => e.def.id === def.id);
  const preview = def.pdf(persona, now).sections.find((s) => s.rows)?.rows ?? [];
  const issue = () => {
    dispatch({ type: 'issueExtract', extractId: def.id, at: now.toISOString() });
    nav.pop();
    nav.push({ name: 'pdf', extractId: def.id });
  };
  const label = def.fee ? t('Zapłać {kwota} i pobierz', { kwota: formatPLN(def.fee) }) : t('Pobierz PDF');
  return (
    <div className="screen">
      <NavBar title={t('Wyciągi')} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t(def.title)}</h1>
        <p className="svc-lead">{t(def.use)}</p>
        <h2 className="n-sec">{t('Dane z rejestrów')}</h2>
        <Group>{preview.map(([k, v]) => <InfoRow key={k} label={k} value={v} lang="pl" />)}</Group>
        <Group>
          <InfoRow label={t('Wydaje')} value={t(def.authority)} />
          <InfoRow label={t('Opłata')} value={t(feeText(def.fee))} />
          <InfoRow label={t('Kiedy')} value={t('Od razu, jako PDF w aplikacji')} />
        </Group>
        {had ? <p className="svc-note">{t('Masz już ten wyciąg z {date}. Nowy zastąpi go na liście.', { date: formatNumeric(had.at) })}</p> : null}
      </div>
      <div className="grow" />
      <div className="n-end">
        {def.fee ? <HoldButton label={label} holdLabel={t('Przytrzymaj, żeby zapłacić')} onConfirm={issue} />
          : <Button icon="doc" onClick={issue}>{label}</Button>}
        {had ? <Button variant="secondary" onClick={() => nav.push({ name: 'pdf', extractId: def.id })}>{t('Pokaż obecny')}</Button> : null}
      </div>
    </div>
  );
}
