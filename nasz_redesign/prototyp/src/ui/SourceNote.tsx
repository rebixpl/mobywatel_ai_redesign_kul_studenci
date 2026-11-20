import { useId } from 'react';
import type { Source, SourceLink } from '../domain/types';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/**
 * Ciche „Na podstawie” pod treścią: skąd aplikacja to wie (arkusz pozycji, odpowiedź asystenta).
 * Źródło z `link` (dokument, pismo, wysłany wniosek) jest przyciskiem, który do niego prowadzi.
 */
export function SourceNote(p: { sources: Source[]; format?: (text: string) => string; onOpen?: (link: SourceLink) => void }) {
  const t = useT();
  const id = useId();
  return (
    <div className="src-note">
      <small id={id}>{t('Na podstawie')}</small>
      <ul aria-labelledby={id}>
        {p.sources.map((s) => {
          const { link } = s;
          const label = p.format?.(s.label) ?? s.label;
          const detail = typeof s.detail === 'string' ? p.format?.(s.detail) ?? s.detail : undefined;
          // Zapisane wcześniej odpowiedzi mają nazwę pisma i datę w jednym tekście.
          const legacyLetter = !detail && link && typeof link === 'object' && 'letter' in link;
          const [title, received] = legacyLetter ? label.split(/, (?=(?:odebrane|received|отримано) )/) : [label];
          const meta = detail || received;
          const body = (
            <>
              <Icon name={s.icon ?? 'doc'} />
              <span className="src-copy">
                <span>{title}</span>
                {meta ? <span className="src-detail">{meta}</span> : null}
              </span>
            </>
          );
          return (
            <li key={s.label}>
              {link && p.onOpen ? (
                <button type="button" className="src-row src-link" onClick={() => p.onOpen?.(link)}>
                  {body}<span className="n-chev" aria-hidden="true"><Icon name="chev" /></span>
                </button>
              ) : <div className="src-row">{body}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
