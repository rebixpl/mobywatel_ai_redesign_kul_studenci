import { useEffect, useState } from 'react';

// Powitanie raz na sesję (do przeładowania), nie po każdym powrocie na ekran z paskiem.
let greeted = false;

/**
 * Buźka asystenta na kuli. Stoi; przy pierwszym pokazaniu raz się wita (mrugnięcie i uśmiech, CSS .greet),
 * przy naciśnięciu się cieszy. Bez pętli i bez śledzenia palca.
 */
export function AssistantFace() {
  const [greet] = useState(() => !greeted);
  useEffect(() => { greeted = true; }, []);

  return (
    <svg className={greet ? 'ai-face greet' : 'ai-face'} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g className="f-open">
        <rect x="6.9" y="6.4" width="3.6" height="5.8" rx="1.8" />
        <rect x="13.5" y="6.4" width="3.6" height="5.8" rx="1.8" />
      </g>
      <g className="f-happy">
        <path d="M6.8 10.4c.9-1.9 2.9-1.9 3.8 0" />
        <path d="M13.4 10.4c.9-1.9 2.9-1.9 3.8 0" />
      </g>
      <path className="f-smile" d="M8.7 15.4c1.9 1.7 4.7 1.7 6.6 0" />
      <path className="f-grin" d="M7.9 14.6c2.2 3.2 6 3.2 8.2 0Z" />
    </svg>
  );
}
