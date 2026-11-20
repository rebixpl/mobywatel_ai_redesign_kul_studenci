import { useEffect, useRef } from 'react';
import { SERVICES } from '../domain/services';
import { useT } from '../i18n/useT';
import { Button } from '../ui/Button';
import { Callout } from '../ui/Callout';
import { NavBar } from '../ui/NavBar';
import { useNav } from './useNav';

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
        <Callout kind="info">
          <p>{t('Ta usługa nie działa w prototypie.')} {t('Ten prototyp pokazuje jedną sprawę dla każdej osoby.')}</p>
        </Callout>
      </div>
      <div className="grow" />
      <div className="n-end">
        <Button variant="tint" onClick={nav.pop}>{t('Wróć do usług')}</Button>
      </div>
    </div>
  );
}
