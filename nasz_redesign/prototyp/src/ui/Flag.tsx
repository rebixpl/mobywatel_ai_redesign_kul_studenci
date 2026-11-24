import { useId } from 'react';
import type { Lang } from '../i18n';

/** Flaga języka wypełniająca pojemnik (przycinana do środka): Polska, Ukraina, Wielka Brytania. */
export function Flag({ lang }: { lang: Lang }) {
  const id = useId();
  if (lang === 'pl' || lang === 'uk') {
    const [top, bottom] = lang === 'pl' ? ['#FFFFFF', '#D4213D'] : ['#0057B7', '#FFD700'];
    return (
      <svg className="flag" viewBox="0 0 16 10" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="16" height="5" fill={top} /><rect y="5" width="16" height="5" fill={bottom} />
      </svg>
    );
  }
  return (
    <svg className="flag" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <clipPath id={`${id}t`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}t)`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}
