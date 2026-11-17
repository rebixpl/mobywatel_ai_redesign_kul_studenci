import { useEffect, useRef } from 'react';
import { SERVICES } from '../domain/services';
import { Button } from '../ui/Button';
import { Callout } from '../ui/Callout';
import { NavBar } from '../ui/NavBar';
import { useNav } from './useNav';

export function ServiceScreen({ serviceId }: { serviceId: string }) {
  const nav = useNav();
  const ref = useRef<HTMLHeadingElement>(null);
  const service = SERVICES.find((s) => s.id === serviceId);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div className="screen">
      <NavBar title={service?.title ?? 'Usługa'} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="n-h2" ref={ref} tabIndex={-1}>Poza zakresem prototypu</h1>
        <Callout kind="info">
          <p>Ten prototyp pokazuje jedną sprawę dla każdej osoby. {service?.description ?? ''}</p>
        </Callout>
      </div>
      <div className="grow" />
      <div className="n-end">
        <Button onClick={nav.pop}>Wróć</Button>
      </div>
    </div>
  );
}
