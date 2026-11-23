import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useApp } from '../state/AppProvider';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { InfoRow } from '../ui/InfoRow';
import { NavBar } from '../ui/NavBar';
import { Plate } from '../ui/Plate';
import { SourceNote } from '../ui/SourceNote';
import { useNav } from './useNav';

/**
 * „Historia pojazdu” jak w mObywatelu: dane auta, oś czasu z CEP (rejestracje, właściciele, badania z przebiegiem)
 * i szkody istotne z UFG. Zdarzenie, na które warto uważać, jest wyróżnione.
 */
export function VehicleHistoryScreen({ documentId }: { documentId: string }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const doc = persona.documents.find((d) => d.id === documentId);
  const field = (label: string) => doc?.fields.find((f) => f.label === label)?.value ?? '';
  const events = doc?.history?.events ?? [];
  const lastReading = events.find((e) => /\d km$/.test(e.detail ?? ''));
  return (
    <div className="screen vehicle-history">
      <NavBar title={t('Historia pojazdu')} onBack={nav.pop} />
      <div className="n-pad">
        <h1 className="n-h2" tabIndex={-1} lang="pl">{field('Marka i model')}</h1>
        <div className="vh-plate"><Plate value={field('Numer rejestracyjny')} /></div>
      </div>
      {doc?.history ? (
        <>
          <Group>
            <InfoRow label={t('Numer VIN')} value={field('Numer VIN')} lang="pl" />
            <InfoRow label={t('Rok produkcji')} value={field('Rok produkcji')} lang="pl" />
            <InfoRow label={t('Właściciele w Polsce')} value={String(doc.history.owners)} />
            {lastReading ? (
              <InfoRow label={t('Ostatni stan licznika')} lang="pl"
                value={`${lastReading.detail!.split(', ').pop()}, ${fillTemplate(lastReading.date, now)}`} />
            ) : null}
          </Group>
          <Group label={t('Oś czasu')}>
            <ol className="n-tl vh-tl">
              {events.map((e, i) => (
                <li key={i} className={e.flag ? 'flag' : undefined}>
                  <span className="n-dot" aria-hidden="true">{e.flag ? <Icon name="alert" /> : null}</span>
                  <small>{fillTemplate(e.date, now)}</small>
                  <b>{t(e.event)}</b>
                  {e.detail ? <small lang="pl">{e.detail}</small> : null}
                </li>
              ))}
            </ol>
          </Group>
          <div className="n-pad vh-foot">
            <SourceNote heading sources={[
              { label: t('Centralna Ewidencja Pojazdów'), icon: 'db' },
              { label: t('Ubezpieczeniowy Fundusz Gwarancyjny (szkody)'), icon: 'db' },
            ]} />
            <p className="n-kdr-more">
              <a className="n-link" href="https://historiapojazdu.gov.pl" target="_blank" rel="noopener noreferrer">
                <Icon name="globe" />{t('Raport PDF na historiapojazdu.gov.pl')}
              </a>
            </p>
          </div>
        </>
      ) : (
        <div className="n-pad"><p className="svc-note">{t('Nie ma historii tego pojazdu.')}</p></div>
      )}
    </div>
  );
}
