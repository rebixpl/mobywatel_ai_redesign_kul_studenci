import type { ReactNode } from 'react';
import type { IconName, Tint, Tone } from '../domain/types';
import { Icon } from './Icon';

/** Klasa koloru dla tonu: czerwony (hot) albo ostrzeżenie (warm). */
export const toneClass = (tone?: Tone) => (tone === 'alert' ? 'hot' : tone === 'warn' ? 'warm' : undefined);

export function Row(p: {
  icon?: { name: IconName; tint: Tint | 'burgundy' };
  /** Własny element na początku wiersza (np. flaga) zamiast ikony. */
  lead?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  /** Kartka z kalendarza zamiast ikony; kolor bierze z `tone`, `label` czyta czytnik ekranu. */
  cal?: { day: number; month: string; label: string };
  tone?: Tone;
  onClick?: () => void;
  chevron?: boolean;
  /** Wiersz właśnie odpada z listy (wyszukiwanie): zwija się i nie da się go wybrać. `entering`: rozwija się. */
  leaving?: boolean;
  entering?: boolean;
}) {
  const toneCls = toneClass(p.tone);
  const body = (
    <>
      {p.cal ? (
        <span className={toneCls ? `n-cal ${toneCls}` : 'n-cal'}>
          <b aria-hidden="true">{p.cal.day}</b>
          <span aria-hidden="true">{p.cal.month}</span>
          <span className="sr-only">{p.cal.label}</span>
        </span>
      ) : p.lead ? p.lead : p.icon ? (
        <span className={`n-ic ${p.icon.tint}`}><Icon name={p.icon.name} /></span>
      ) : null}
      <span className="tx">
        <b>{p.title}</b>
        {p.subtitle ? <small>{p.subtitle}</small> : null}
      </span>
      {p.trailing !== undefined && p.trailing !== null ? (
        <em className={toneCls}>{p.trailing}</em>
      ) : null}
      {p.chevron ? <span className="n-chev"><Icon name="chev" /></span> : null}
    </>
  );
  if (p.onClick) {
    return (
      <button type="button" className={`n-r n-r-btn${p.leaving ? ' out' : p.entering ? ' in' : ''}`} onClick={p.onClick}
        {...(p.leaving ? { inert: '', 'aria-hidden': true } : {})}>
        {body}
      </button>
    );
  }
  return <div className="n-r">{body}</div>;
}
