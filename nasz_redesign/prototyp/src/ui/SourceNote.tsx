import { useId } from 'react';
import type { Source, SourceLink } from '../domain/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/**
 * Ciche „Na podstawie” pod treścią: skąd aplikacja to wie (arkusz pozycji, odpowiedź asystenta).
 * Źródło z `link` (dokument, pismo, wysłany wniosek) jest przyciskiem, który do niego prowadzi.
 */
export function SourceNote(p: { sources: Source[]; label: (s: Source) => string; onOpen?: (link: SourceLink) => void }) {
  const t = useT();
  const id = useId();
  return (
    <div className="src-note">
      <small id={id}>{t('Na podstawie')}</small>
      <ul aria-labelledby={id}>
        {p.sources.map((s) => {
          const body = <><Icon name={s.icon ?? 'doc'} /><span>{p.label(s)}</span></>;
          return (
            <li key={s.label}>
              {s.link && p.onOpen ? (
                <button type="button" className="src-link" onClick={() => p.onOpen!(s.link!)}>
                  {body}<span className="n-chev"><Icon name="chev" /></span>
                </button>
              ) : body}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
