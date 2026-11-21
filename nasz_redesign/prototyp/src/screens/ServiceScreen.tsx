import { useEffect, useRef } from 'react';
import { SERVICES } from '../domain/services';
import { useApp } from '../state/AppProvider';
import { useOpenService } from '../state/effects';
import { Group } from '../ui/Group';
import { Row } from '../ui/Row';
import { useT } from '../i18n/useT';
import { Button } from '../ui/Button';
import { Callout } from '../ui/Callout';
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

export function ServiceScreen({ serviceId }: { serviceId: string }) {
  const nav = useNav();
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  const service = SERVICES.find((s) => s.id === serviceId);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div className="screen">
      <NavBar title={t('Usługi')} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t(service?.title ?? 'Usługa')}</h1>
        {service ? <p className="svc-lead">{t(service.description)}</p> : null}
        {serviceId === 'rodzina' ? <FamilyServices /> : (
          <Callout kind="info">
            <p>{t('Ta usługa nie działa w prototypie.')} {t('Ten prototyp pokazuje jedną sprawę dla każdej osoby.')}</p>
          </Callout>
        )}
      </div>
      {serviceId === 'rodzina' ? null : (
        <>
          <div className="grow" />
          <div className="n-end">
            <Button variant="tint" onClick={nav.pop}>{t('Wróć do usług')}</Button>
          </div>
        </>
      )}
    </div>
  );
}
