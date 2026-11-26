import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Avatar } from '../../ui/Avatar';
import { Icon } from '../../ui/Icon';
import { Plate, isPlate } from '../../ui/Plate';
import { Sheet } from '../../ui/Sheet';
import { cardIdentity, vehicleDates } from '../docParts';
import { useNav } from '../useNav';

/** „Moje pojazdy” z układów innych niż karuzela: każde auto jako karta (zdjęcie, model, tablica, OC i badanie); dotknięcie otwiera jego ekran. */
export function CarsSheet() {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const cars = persona.documents.filter((d) => d.kind === 'pojazd');
  const go = (documentId: string) => { nav.closeSheet(); nav.push({ name: 'document', documentId }); };
  return (
    <Sheet title={t('Moje pojazdy')} onClose={nav.closeSheet}>
      <div className="n-cars-sheet">
        {cars.map((c) => {
          const car = cardIdentity(c, persona, t);
          return (
            <button key={c.id} type="button" className="n-card n-carcard" data-kind="pojazd" onClick={() => go(c.id)}>
              <span className="n-carhead">
                <span className="n-carname">
                  <b>{car.name}</b>
                  {isPlate(car.sub) ? <Plate value={car.sub} /> : <small>{car.sub}</small>}
                </span>
                <Avatar initials={t(c.title).slice(0, 1)} photo={c.photo} car />
              </span>
              <span className="n-cardates">
                {vehicleDates(c, now).map((x) => (
                  <span key={x.field} className={`n-dstat ${x.tone}`}><Icon name={x.tone === 'ok' ? 'check' : 'alert'} />{t(x.text, { date: x.date })}</span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
