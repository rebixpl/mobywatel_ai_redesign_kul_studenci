import type { ReactNode } from 'react';
import type { IconName, Tint, Tone } from '../domain/types';
import { Icon } from './Icon';

export function Row(p: {
  icon?: { name: IconName; tint: Tint };
  title: string;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  tone?: Tone;
  onClick?: () => void;
  chevron?: boolean;
}) {
  const body = (
    <>
      {p.icon ? (
        <span className={`n-ic ${p.icon.tint}`}><Icon name={p.icon.name} /></span>
      ) : null}
      <span className="tx">
        <b>{p.title}</b>
        {p.subtitle ? <small>{p.subtitle}</small> : null}
      </span>
      {p.trailing !== undefined && p.trailing !== null ? (
        <em className={p.tone === 'alert' ? 'hot' : p.tone === 'warn' ? 'warm' : undefined}>{p.trailing}</em>
      ) : null}
      {p.chevron ? <span className="n-chev"><Icon name="chev" /></span> : null}
    </>
  );
  if (p.onClick) {
    return (
      <button type="button" className="n-r n-r-btn" onClick={p.onClick}>
        {body}
      </button>
    );
  }
  return <div className="n-r">{body}</div>;
}
