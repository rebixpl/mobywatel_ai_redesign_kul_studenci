import { Children, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { DocShortcut, DocumentDef, IconName, Persona } from '../domain/types';
import { localeOf } from '../i18n';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useOpenService } from '../state/effects';
import { useApp } from '../state/AppProvider';
import { serviceWorks } from '../domain/services';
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
    <div className="n-face-foot">
      <span className="n-face-valid">
        <Icon name={doc.status.tone === 'ok' ? 'check' : 'info'} />{statusText(doc, now, t)}
      </span>
      <time className="n-face-clock" dateTime={clock.toISOString()}>{clock.toLocaleTimeString(localeOf(t.lang))}</time>
    </div>
  );
}

/** Okrągły skrót pod kartą dokumentu. Bez `onClick` jest nieaktywny (usługi nie ma w pokazie). */
export function ShortcutButton({ icon, label, onClick }: { icon: IconName; label: string; onClick?: () => void }) {
  const body = <><i className="glass"><Icon name={icon} /></i>{label}</>;
  return onClick
    ? <button type="button" onClick={onClick}>{body}</button>
    : <span className="off" aria-disabled="true">{body}</span>;
}

/** Rząd skrótów dokumentu: Kod QR (gdy jest), skróty ekranu (`children`), usługi dokumentu. Asystent ma pole na dole ekranu. */
export function Shortcuts({ doc, items = doc.shortcuts, onQr, children }: {
  doc: DocumentDef; items?: DocShortcut[]; onQr?: () => void; children?: ReactNode;
}) {
  const open = useOpenService();
  const { persona } = useApp();
  const t = useT();
  // Bez kółek, które kończą się na „Ta usługa jest teraz niedostępna”.
  const services = items.filter((s) => s.serviceId && serviceWorks(s.serviceId, persona));
  const screenShortcuts = Children.toArray(children);
  if (!onQr && !screenShortcuts.length && !services.length) return null;
  return (
    <div className="n-short">
      {onQr ? <ShortcutButton icon="qr" label={t('Kod QR')} onClick={onQr} /> : null}
      {screenShortcuts}
      {services.map((s) => (
        <ShortcutButton key={s.label} icon={s.icon} label={t(s.label)} onClick={() => open(s.serviceId!)} />
      ))}
    </div>
  );
}
