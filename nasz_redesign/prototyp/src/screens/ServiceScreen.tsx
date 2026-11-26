import { useEffect, useRef } from 'react';
import { ExtractList } from './ExtractsScreen';
import { CASES } from '../domain/cases';
import { SERVICES } from '../domain/services';
import { penaltyPoints } from '../domain/personas/shared';
import type { DocumentDef } from '../domain/types';
import { fillTemplate } from '../lib/template';
import { Icon } from '../ui/Icon';
import { useApp } from '../state/AppProvider';
import { useOpenService } from '../state/effects';
import { Group } from '../ui/Group';
import { Row } from '../ui/Row';
import { useT } from '../i18n/useT';
import { Button } from '../ui/Button';
import { NavBar } from '../ui/NavBar';
import { useNav } from './useNav';
import { CrashSteps, PeselLock } from './sheets/DocActionSheet';
import { DOC_ICON } from '../ui/DocCard';

/** Kategoria Rodzina jak w mObywatelu: lista usług zamiast ekranu „nie działa w prototypie”. */
function FamilyServices() {
  const { persona } = useApp();
  const nav = useNav();
  const open = useOpenService();
  const t = useT();
  const kdr = persona.documents.find((d) => d.kind === 'kdr');
  return (
    <Group label={t('Załatw sprawę')}>
      <Row icon={{ name: 'stroller', tint: 'blue' }} title={t('Zgłoś urodzenie dziecka')} subtitle={t('PESEL i zameldowanie dla noworodka')}
        chevron onClick={() => open('zglos-urodzenie')} />
      <Row icon={{ name: 'passport', tint: 'blue' }} title={t('Paszport dla dziecka')} subtitle={t('Wniosek dla dziecka do 12 lat')}
        chevron onClick={() => open('paszport')} />
      {kdr ? (
        <Row icon={{ name: 'fam', tint: 'violet' }} title={t('Karta Dużej Rodziny')} subtitle={t('W Twoich dokumentach')}
          chevron onClick={() => nav.push({ name: 'document', documentId: kdr.id })} />
      ) : null}
    </Group>
  );
}

/**
 * Auta osoby z Usług (sprawdzanie cudzego auta po VIN nie działa w pokazie):
 * „Historia pojazdu” otwiera historię auta, „Sprawdź OC” dokument pojazdu z polisą.
 */
function VehicleList({ oc }: { oc?: boolean }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const value = (d: DocumentDef, label: string) => d.fields.find((f) => f.label === label)?.value;
  return (
    <Group label={t('Twoje pojazdy')}>
      {persona.documents.filter((d) => (oc ? d.kind === 'pojazd' : d.history)).map((d) => (
        <Row key={d.id} icon={{ name: 'car', tint: 'amber' }} title={value(d, 'Marka i model') ?? d.title}
          subtitle={oc
            ? t('OC do {date}', { date: fillTemplate(value(d, 'OC ważne do') ?? '', now, t.lang) })
            : <span lang="pl">{value(d, 'Numer rejestracyjny')}</span>}
          chevron onClick={() => nav.push(oc ? { name: 'document', documentId: d.id } : { name: 'vehicleHistory', documentId: d.id })} />
      ))}
    </Group>
  );
}

/** „Zastrzeż dokument”: dokumenty osoby, każdy otwiera ten sam arkusz co kółko „Zgubiony?” pod kartą. */
function LostDocuments() {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  return (
    <Group label={t('Który dokument?')}>
      {persona.documents.map((d) => (
        <Row key={d.id} icon={{ name: DOC_ICON[d.kind], tint: 'violet' }} title={t(d.title)} chevron
          onClick={() => nav.sheet({ name: 'docAction', documentId: d.id, action: 'lost' })} />
      ))}
    </Group>
  );
}

/** Punkty karne z ewidencji kierowców; karta prawa jazdy ich nie pokazuje. */
function PenaltyPoints({ licence }: { licence: DocumentDef }) {
  const t = useT();
  const { points, max, probation } = penaltyPoints(licence);
  return (
    <>
      <Group>
        <Row icon={{ name: 'gauge', tint: 'amber' }} title={`${points} ${t('z {max} punktów', { max })}`} subtitle={t('Ewidencja kierowców')} />
      </Group>
      {probation ? <p className="svc-note">{t('W okresie próbnym limit to 20 punktów.')}</p> : null}
    </>
  );
}

export function ServiceScreen({ serviceId }: { serviceId: string }) {
  const nav = useNav();
  const t = useT();
  const { persona, now } = useApp();
  const ref = useRef<HTMLHeadingElement>(null);
  const service = SERVICES.find((s) => s.id === serviceId);
  const hero = CASES[persona.heroCaseId];
  const licence = persona.documents.find((d) => d.kind === 'prawo-jazdy');
  // Usługi z własną treścią; pozostałe mówią, że są niedostępne, i prowadzą do sprawy osoby.
  const own = serviceId === 'wyciagi' ? <ExtractList />
    : serviceId === 'rodzina' ? <FamilyServices />
    : serviceId === 'historia-pojazdu' ? <VehicleList />
    : serviceId === 'sprawdz-oc' && persona.documents.some((d) => d.kind === 'pojazd') ? <VehicleList oc />
    : serviceId === 'punkty-karne' && licence ? <PenaltyPoints licence={licence} />
    : serviceId === 'zastrzez-pesel' ? <PeselLock />
    : serviceId === 'mstluczka' ? <CrashSteps />
    : serviceId === 'zastrzez-dokument' ? <LostDocuments />
    : null;
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div className="screen">
      <NavBar title={t('Usługi')} onBack={nav.pop} />
      <div className="n-pad">
        {service ? <span className={`n-ic ${service.tint} svc-tile`}><Icon name={service.icon} /></span> : null}
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t(service?.title ?? 'Usługa')}</h1>
        {service ? <p className="svc-lead">{t(service.description)}</p> : null}
        {own ?? (
          <p className="svc-note">
            {t('Ta usługa jest teraz niedostępna.')}
            {hero ? ` ${t('Możesz przejść do swojej sprawy „{title}”.', { title: fillTemplate(t(hero.title), now, t.lang) })}` : null}
          </p>
        )}
      </div>
      {own ? null : (
        <>
          <div className="grow" />
          <div className="n-end">
            {/* Pusty stan z drogą dalej: powrót daje strzałka u góry. */}
            {hero ? <Button onClick={() => nav.push({ name: 'case', caseId: hero.id })}>{t('Przejdź do sprawy')}</Button> : null}
          </div>
        </>
      )}
    </div>
  );
}
