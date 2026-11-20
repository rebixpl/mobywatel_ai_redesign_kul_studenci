import { useEffect, useRef } from 'react';
import type { CaseState } from '../domain/types';
import { useAnnounce } from '../shell/Shell';
import { Button } from '../ui/Button';
import { Callout } from '../ui/Callout';
import { useT } from '../i18n/useT';

export function SendingView({ label: given }: { label?: string }) {
  const t = useT();
  const label = given ?? t('Wysyłanie…');
  const announce = useAnnounce();
  // Nowy obszar aria-live z gotowym tekstem bywa pomijany; globalny obszar istnieje wcześniej.
  useEffect(() => announce(label, { srOnly: true }), [announce, label]);
  return (
    <div className="n-pad sending">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
      <p className="n-note">{t('Symulacja. Nic nie wychodzi poza tę przeglądarkę.')}</p>
    </div>
  );
}

/** „Nie wiemy, czy dotarło": jedyną akcją jest sprawdzenie statusu. */
export function UnknownView(p: { state: CaseState; checking: boolean; onCheck: () => void }) {
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const main = ref.current?.closest('main');
    if (main) main.scrollTop = 0;
    ref.current?.focus({ preventScroll: true });
  }, []);
  const last = p.state.log[p.state.log.length - 1];
  const stillOffline = last?.type === 'checkedOffline';
  return (
    <>
      <div className="n-pad">
        <h1 className="n-h2" ref={ref} tabIndex={-1}>{t('Nie wiemy, czy dotarło')}</h1>
        <Callout kind="warn">
          <p>{t('Połączenie zostało przerwane w trakcie wysyłania. Zanim spróbujesz ponownie, sprawdzimy, czy wysyłka dotarła do urzędu.')}</p>
        </Callout>
        <p className="n-note" aria-live="polite">
          {p.checking ? t('Sprawdzanie…') : stillOffline ? t('Nadal brak połączenia. Spróbuj za chwilę.') : ''}
        </p>
      </div>
      <div className="grow" />
      <div className="n-end">
        <Button disabled={p.checking} onClick={p.onCheck}>{t('Sprawdź status')}</Button>
      </div>
    </>
  );
}
