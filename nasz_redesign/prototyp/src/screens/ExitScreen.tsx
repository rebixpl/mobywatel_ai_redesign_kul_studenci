import { useEffect, useRef } from 'react';
import type { CaseDef, ConfirmStep } from '../domain/types';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Callout } from '../ui/Callout';
import { NavBar } from '../ui/NavBar';

export function ExitScreen(p: { def: CaseDef; step: ConfirmStep; onReopen: () => void; onBack: () => void }) {
  const { dispatch } = useApp();
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const main = ref.current?.closest('main');
    if (main) main.scrollTop = 0;
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="screen flow">
      <NavBar title={t('Sprawa')} onBack={p.onBack} />
      <div className="n-pad">
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t(p.step.exit.title)}</h1>
        <Callout kind="info"><p>{t(p.step.exit.body)}</p></Callout>
      </div>
      <div className="grow" />
      <div className="n-end">
        <Button onClick={p.onReopen}>{t('Wróć do pytania')}</Button>
        <Button variant="secondary" onClick={() => dispatch({ type: 'selectTab', tab: 'today' })}>{t('Wróć do Dziś')}</Button>
      </div>
    </div>
  );
}
