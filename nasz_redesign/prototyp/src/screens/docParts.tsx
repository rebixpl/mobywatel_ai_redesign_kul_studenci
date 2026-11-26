import { Children, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { DocShortcut, DocumentDef, IconName, Persona, Tone } from '../domain/types';
import { localeOf, plural } from '../i18n';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { penaltyPoints } from '../domain/personas/shared';
import { ageOn, daysUntil, relativeDue, yearsText } from '../lib/dates';
import { fillTemplate } from '../lib/template';
import { byGender } from '../lib/text';
import { useOpenService } from '../state/effects';
import { useApp } from '../state/AppProvider';
import { serviceWorks } from '../domain/services';
import { Icon } from '../ui/Icon';
import type { DocLayout } from '../state/types';

/** Układy Dokumentów do wyboru w „Dostosuj widok”; karuzela jest domyślna. */
export const DOC_LAYOUTS: { id: DocLayout; title: string; sub: string }[] = [
  { id: 'karuzela', title: 'Karuzela', sub: 'Duża karta przewijana w bok' },
  { id: 'stos', title: 'Stos', sub: 'Karty jedna na drugiej, jak w portfelu' },
  { id: 'lista', title: 'Lista ze statusem', sub: 'Nazwa i stan w jednym wierszu' },
  { id: 'siatka', title: 'Siatka 2×2', sub: 'Wszystkie dokumenty naraz' },
];

/** Główna linia przedniej karty: osoba albo (dla pojazdu) model i numer rejestracyjny. */
/** Dokumenty w kolejności ustawionej przez osobę; nieznane id i nowe dokumenty zostają w kolejności z danych. */
export function orderedDocs(docs: DocumentDef[], order: string[]): DocumentDef[] {
  const at = (d: DocumentDef) => (order.includes(d.id) ? order.indexOf(d.id) : order.length + docs.indexOf(d));
  return [...docs].sort((a, b) => at(a) - at(b));
}

/** Karty w Dokumentach: każdy dokument osobno, a wszystkie pojazdy razem na jednej karcie „Moje pojazdy” (w miejscu pierwszego z nich). */
export function docGroups(docs: DocumentDef[]): DocumentDef[][] {
  const cars = docs.filter((d) => d.kind === 'pojazd');
  return docs.filter((d) => d.kind !== 'pojazd' || d === cars[0]).map((d) => (d.kind === 'pojazd' ? cars : [d]));
}

/** Dwa terminy pojazdu, jak dwa wskaźniki na kafelku w „Moich pojazdach”: po terminie czerwony, do 30 dni bursztynowy. */
const VEHICLE_DATES = [
  { short: 'OC', text: 'OC do {date}', field: 'OC ważne do' },
  { short: 'Badanie', text: 'Badanie do {date}', field: 'Badanie techniczne do' },
] as const;
export function vehicleDates(doc: DocumentDef, now: Date) {
  return VEHICLE_DATES.flatMap(({ short, text, field }) => {
    const value = doc.fields.find((f) => f.label === field)?.value;
    if (doc.kind !== 'pojazd' || !value) return [];
    const date = fillTemplate(value, now);
    const days = daysUntil(date, now);
    if (days === undefined) return [];
    const tone: Tone = days < 0 ? 'alert' : days <= 30 ? 'warn' : 'ok';
    return [{ field, short, text, date, days, tone }];
  });
}

/** Co stoi na karcie obok zdjęcia (do trzech pól); reszta jest w „Pełnej informacji”. */
export const CARD_FIELDS: Partial<Record<DocumentDef['kind'], string[]>> = {
  mdowod: ['Data urodzenia', 'PESEL', 'Seria i numer dowodu'],
  'prawo-jazdy': ['Numer prawa jazdy', 'Data wydania', 'Numer blankietu'],
  kdr: ['Numer karty', 'PESEL'],
  legitymacja: ['Uczelnia', 'Numer albumu', 'Data wydania'],
};

export function cardIdentity(doc: DocumentDef, persona: Persona, t: T): { name: string; sub: string } {
  if (doc.kind === 'kdr') return { name: doc.holder, sub: '' };
  if (doc.kind === 'pojazd') {
    const model = doc.fields.find((f) => f.label === 'Marka i model')?.value;
    const reg = doc.fields.find((f) => f.label === 'Numer rejestracyjny')?.value;
    if (model && reg) return { name: model, sub: reg };
    return { name: doc.fields[0]?.label ?? doc.holder, sub: doc.fields[0]?.value ?? '' };
  }
  // Pod nazwiskiem pierwsze pole, które nie powtarza ważności (karty z numerami pokazują je same, zob. DocumentsScreen).
  const info = doc.fields.find((f) => !/^Ważn/.test(f.label));
  return { name: `${persona.firstName} ${persona.lastName}`, sub: info ? `${t(info.label)}: ${info.value}` : '' };
}

/** Status dokumentu w języku interfejsu. Stała data (dd.mm.rrrr) idzie do klucza jako {date}. */
export function statusText(doc: DocumentDef, now: Date, t: T): string {
  const date = doc.status.text.match(/\d{2}\.\d{2}\.\d{4}/)?.[0];
  const text = date ? t(doc.status.text.replace(date, '{date}'), { date }) : t(doc.status.text);
  return fillTemplate(text, now, t.lang);
}

const CATEGORIES = ['AM', 'A', 'B', 'BE', 'C', 'CE', 'D', 'T'];
const PEOPLE = { pl: ['osoba', 'osoby', 'osób'], uk: ['особа', 'особи', 'осіб'], en: ['person', 'people', 'people'] } as const;

/** Blok pod zdjęciem karty: to, po co się ją pokazuje. Prawo jazdy: kategorie i punkty; mDowód: pełnoletność; KDR: rodzina i zniżki. */
export function CardUse({ doc, persona, now }: { doc: DocumentDef; persona: Persona; now: Date }) {
  const t = useT();
  const value = (label: string) => doc.fields.find((f) => f.label === label)?.value ?? '';
  if (doc.kind === 'prawo-jazdy') {
    const held = value('Kategorie').split(/[,\s]+/).filter(Boolean);
    const [cat, since] = (value('Uprawnienia od').split(',')[0] ?? '').split(':').map((s) => s.trim());
    const { points, max } = penaltyPoints(doc);
    return (
      <div className="n-use">
        <p className="n-use-l">{t('Kategorie')}<span className="sr-only">: {held.join(', ')}</span></p>
        <p className="n-cats" aria-hidden="true">
          {[...CATEGORIES, ...held.filter((c) => !CATEGORIES.includes(c))].map((c) => <span key={c} className={held.includes(c) ? 'on' : undefined}>{c}</span>)}
        </p>
        <p className="n-use-row">
          {since ? <span>{cat} {t('od')} <b>{since}</b></span> : null}
          <span>{t('Punkty karne')} <b>{t('{n} z {max}', { n: points, max })}</b></span>
        </p>
      </div>
    );
  }
  if (doc.kind === 'mdowod') {
    const birth = value('Data urodzenia');
    const age = birth ? ageOn(birth, now) : 0;
    if (age < 18) {
      // Niepełnoletni: liczba lat i dzień 18. urodzin (to samo sprawdza kasa samoobsługowa).
      const adult = birth.replace(/\d{4}$/, (y) => String(Number(y) + 18));
      return (
        <div className="n-use">
          <p className="n-tile minor">
            <i>{age}</i>
            <span>
              <b>{t(byGender(persona.gender, 'Niepełnoletnia', 'Niepełnoletni'))}</b>
              <small>{t('18 lat skończy {date}', { date: adult })}</small>
            </span>
          </p>
        </div>
      );
    }
    const citizenship = value('Obywatelstwo');
    return (
      <div className="n-use">
        <p className="n-tile">
          <i>18+</i>
          <span>
            <b>{t(byGender(persona.gender, 'Pełnoletnia', 'Pełnoletni'))}</b>
            <small>{yearsText(age, t.lang)}{citizenship ? <> · {t('obywatelstwo')} <span lang="pl">{citizenship.toLowerCase()}</span></> : null}</small>
          </span>
        </p>
      </div>
    );
  }
  if (doc.kind === 'legitymacja') {
    // Główna ulga z arkusza „Ulgi studenckie” (reszta tam); druga linijka nie mieściła się w 3:4 na 393 px.
    return (
      <div className="n-use">
        <p className="n-use-l">{t('Ulgi studenckie')}</p>
        <p className="n-tile">
          <i>−51%</i>
          <span><b>{t('Przejazdy koleją')}</b><small>{t('do ukończenia 26 lat')}</small></span>
        </p>
      </div>
    );
  }
  if (doc.kind === 'pojazd') {
    const dates = vehicleDates(doc, now);
    if (!dates.length) return null;
    // Terminy, które trzeba pilnować: data i (w ostatnim roku) dni do końca; blisko terminu na żółto.
    return (
      <div className="n-use n-terms">
        {dates.map((d) => (
          <p key={d.field} className={d.tone === 'ok' ? 'n-term' : 'n-term warn'}>
            <span>{t(d.short)}</span><b>{d.date}</b>{d.days <= 365 ? <small>{relativeDue(d.days, t.lang)}</small> : null}
          </p>
        ))}
      </div>
    );
  }
  const family = doc.kind === 'kdr' ? doc.relatives ?? [] : [];
  if (!family.length) return null;
  return (
    <div className="n-use">
      <p className="n-use-l">{t('Rodzina na karcie')}</p>
      <p className="n-fam">
        <span aria-hidden="true">{family.filter((r) => r.photo).map((r) => <img key={r.number} src={r.photo} alt="" />)}</span>
        <b>{t('Ty i {who}', { who: `${family.length} ${plural(t.lang, family.length, PEOPLE[t.lang])}` })}</b>
      </p>
      {/* Te same ulgi co w arkuszu „Zniżki dla rodziny” (posiadacz karty to rodzic). */}
      <p className="n-use-row"><span>{t('Koleją')} <b>{t('37% taniej')}</b></span><span>{t('Parki narodowe')} <b>{t('za darmo')}</b></span></p>
    </div>
  );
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
