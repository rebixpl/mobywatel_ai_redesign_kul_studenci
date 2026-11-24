import { useState } from 'react';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/** Kopiuje wartość (numer dokumentu, odpowiedź asystenta) i na chwilę potwierdza to znakiem i komunikatem dla czytnika. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  const copy = () => {
    // Bez dostępu do schowka (stara przeglądarka, odmowa) nie potwierdzamy czegoś, co się nie stało.
    void navigator.clipboard?.writeText(value).then(() => {
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    }, () => {});
  };
  return (
    <button type="button" className={done ? 'n-copy done' : 'n-copy'} aria-label={label} onClick={copy}>
      <Icon name={done ? 'check' : 'copy'} />
      <span className="sr-only" role="status">{done ? t('Skopiowano') : ''}</span>
    </button>
  );
}
