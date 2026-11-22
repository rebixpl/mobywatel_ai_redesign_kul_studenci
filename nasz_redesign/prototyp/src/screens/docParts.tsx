import { useEffect, useState } from 'react';
import type { DocumentDef, Persona } from '../domain/types';
import { localeOf } from '../i18n';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useOpenService } from '../state/effects';
import { Icon } from '../ui/Icon';

/** Główna linia przedniej karty: osoba albo (dla pojazdu) model i numer rejestracyjny. */
export function cardIdentity(doc: DocumentDef, persona: Persona, t: T): { name: string; sub: string } {
  if (doc.kind === 'kdr') return { name: doc.holder, sub: '' };
  if (doc.kind === 'pojazd') {
    const model = doc.fields.find((f) => f.label === 'Marka i model')?.value;
    const reg = doc.fields.find((f) => f.label === 'Numer rejestracyjny')?.value;
    if (model && reg) return { name: model, sub: reg };
    return { name: doc.fields[0]?.label ?? doc.holder, sub: doc.fields[0]?.value ?? '' };
  }
  // „Dane ukryte” tylko tam, gdzie coś jest ukryte; inne karty pokazują pierwsze pole, które nie powtarza ważności.
  if (doc.fields.some((f) => f.sensitive)) return { name: `${persona.firstName} ${persona.lastName}`, sub: t('Dane ukryte, dopóki ich nie pokażesz') };
  const info = doc.fields.find((f) => !/^Ważn/.test(f.label));
  return { name: `${persona.firstName} ${persona.lastName}`, sub: info ? `${t(info.label)}: ${info.value}` : '' };
}

/** Status dokumentu w języku interfejsu. Stała data (dd.mm.rrrr) idzie do klucza jako {date}. */
export function statusText(doc: DocumentDef, now: Date, t: T): string {
  const date = doc.status.text.match(/\d{2}\.\d{2}\.\d{4}/)?.[0];
  const text = date ? t(doc.status.text.replace(date, '{date}'), { date }) : t(doc.status.text);
  return fillTemplate(text, now, t.lang);
}

/** Stopka lica karty: status i zegar, który pokazuje, że to żywy dokument, a nie zrzut ekranu. */
export function CardFooter({ doc, now }: { doc: DocumentDef; now: Date }) {
  const t = useT();
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="n-kdr-footer">
      <span className="n-kdr-valid">
        <Icon name={doc.status.tone === 'ok' ? 'check' : 'info'} />{statusText(doc, now, t)}
      </span>
      <time className="n-kdr-clock" dateTime={clock.toISOString()}>{clock.toLocaleTimeString(localeOf(t.lang))}</time>
    </div>
  );
}

/** Okrągłe skróty dokumentu: najpierw Kod QR (gdy jest), potem usługi; bez usługi skrót jest nieaktywny. */
export function Shortcuts({ doc, onAsk, onQr }: { doc: DocumentDef; onAsk?: () => void; onQr?: () => void }) {
  const open = useOpenService();
  const t = useT();
  return (
    <div className="n-short">
      {onQr ? (
        <button type="button" onClick={onQr}>
          <i className="glass"><Icon name="qr" /></i>{t('Kod QR')}
        </button>
      ) : null}
      {doc.shortcuts.map((s) =>
        s.serviceId ? (
          <button key={s.label} type="button" onClick={() => open(s.serviceId!)}>
            <i className="glass"><Icon name={s.icon} /></i>{t(s.label)}
          </button>
        ) : (
          <span key={s.label} className="off" aria-disabled="true">
            <i className="glass"><Icon name={s.icon} /></i>{t(s.label)}
          </span>
        ),
      )}
      {onAsk ? <AskShortcut onClick={onAsk} /> : null}
    </div>
  );
}

/** Kółko „Zapytaj” w rzędzie skrótów dokumentu: asystent z pytaniami o ten dokument. */
export function AskShortcut({ onClick }: { onClick: () => void }) {
  const t = useT();
  return (
    <button type="button" onClick={onClick}>
      <i className="glass"><Icon name="assistant" /></i>{t('Zapytaj')}
    </button>
  );
}
