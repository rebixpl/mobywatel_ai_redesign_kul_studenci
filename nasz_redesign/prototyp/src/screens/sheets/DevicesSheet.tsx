import { useState } from 'react';
import { useT } from '../../i18n/useT';
import { addDays, formatNumeric } from '../../lib/dates';
import { useApp } from '../../state/AppProvider';
import { Group } from '../../ui/Group';
import { Icon } from '../../ui/Icon';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

/** Gdzie konto jest zalogowane i jak; obce urządzenie da się wylogować jednym przyciskiem. */
export function DevicesSheet() {
  const { now } = useApp();
  const nav = useNav();
  const t = useT();
  // Uproszczenie: wylogowanie żyje do zamknięcia arkusza (dane urządzeń są stałe); z prawdziwym kontem lista przyjdzie z serwera.
  const [out, setOut] = useState(false);
  const date = (daysAgo: number) => formatNumeric(addDays(now, -daysAgo));
  return (
    <Sheet title={t('Urządzenia')} onClose={nav.closeSheet} onBack={() => nav.sheetBack({ name: 'profile' })}>
      <Group label={t('Zalogowane urządzenia')}>
        <div className="n-r dev">
          <span className="n-ic blue"><Icon name="phone" /></span>
          <span className="tx">
            <b>{t('Ten telefon')}</b>
            <small>{t('Aktywny teraz')}</small>
            <small>{t('Bankowość elektroniczna')}</small>
          </span>
        </div>
        {out ? null : (
          <div className="n-r dev">
            <span className="n-ic violet"><Icon name="phone" /></span>
            <span className="tx">
              <b lang="en">Android 14</b>
              <small>{t('Aktywny {date}', { date: date(3) })}</small>
              <small>{t('Profil zaufany')}</small>
            </span>
            <button type="button" className="n-pill caps danger" onClick={() => setOut(true)}>{t('Wyloguj')}</button>
          </div>
        )}
      </Group>
      <p className="lang-note" role="status">{out ? t('Wylogowano. Na tym urządzeniu trzeba zalogować się od nowa.') : ''}</p>
    </Sheet>
  );
}
