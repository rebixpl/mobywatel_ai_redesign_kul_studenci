import { useEffect, useRef } from 'react';
import { CASES } from '../domain/cases';
import { SERVICES } from '../domain/services';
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

/** Historia pojazdu z Usług: wybór jednego z aut osoby (sprawdzanie cudzego auta po VIN nie działa w pokazie). */
function VehicleList() {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  return (
    <Group label={t('Twoje pojazdy')}>
      {persona.documents.filter((d) => d.history).map((d) => (
        <Row key={d.id} icon={{ name: 'car', tint: 'amber' }} title={d.fields.find((f) => f.label === 'Marka i model')?.value ?? d.title}
          subtitle={<span lang="pl">{d.fields.find((f) => f.label === 'Numer rejestracyjny')?.value}</span>}
          chevron onClick={() => nav.push({ name: 'vehicleHistory', documentId: d.id })} />
      ))}
    </Group>
  );
}

export function ServiceScreen({ serviceId }: { serviceId: string }) {
  const nav = useNav();
  const t = useT();
  const { persona, now } = useApp();
  const ref = useRef<HTMLHeadingElement>(null);
  const service = SERVICES.find((s) => s.id === serviceId);
  const hero = CASES[persona.heroCaseId];
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div className="screen">
      <NavBar title={t('Usługi')} onBack={nav.pop} />
      <div className="n-pad">
        {service ? <span className={`n-ic ${service.tint} svc-tile`}><Icon name={service.icon} /></span> : null}
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t(service?.title ?? 'Usługa')}</h1>
        {service ? <p className="svc-lead">{t(service.description)}</p> : null}
        {serviceId === 'rodzina' ? <FamilyServices /> : serviceId === 'historia-pojazdu' ? <VehicleList /> : (
          <p className="svc-note">
            {t('W tym pokazie tej usługi nie da się otworzyć.')}
            {hero ? ` ${t('Działa sprawa „{title}”.', { title: fillTemplate(t(hero.title), now, t.lang) })}` : null}
          </p>
        )}
      </div>
      {serviceId === 'rodzina' || serviceId === 'historia-pojazdu' ? null : (
        <>
          <div className="grow" />
          <div className="n-end">
            {/* Pusty stan z drogą dalej: powrót daje strzałka u góry. */}
            {hero ? <Button onClick={() => nav.push({ name: 'case', caseId: hero.id })}>{t('Przejdź do sprawy')}</Button> : null}
            <Button variant="tint" icon="assistant" onClick={() => nav.push({ name: 'assistant', context: { serviceId }, ask: t('Co mogę tu załatwić?') })}>{t('Zapytaj asystenta')}</Button>
          </div>
        </>
      )}
    </div>
  );
}
