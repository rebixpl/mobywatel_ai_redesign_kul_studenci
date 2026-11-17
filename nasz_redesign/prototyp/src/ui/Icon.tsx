import type { IconName } from '../domain/types';

const PATHS: Record<IconName, string> = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  vol: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mail: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M4.5 8l7.5 5.5L19.5 8"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.2"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="3.5"/><path d="M8 3v4M16 3v4M4 10h16"/><circle cx="12" cy="15" r="1.2"/>',
  cards: '<rect x="4" y="9" width="16" height="11" rx="2.5"/><path d="M6.5 6h11M8.5 3.2h7"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
  qr: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9v6M12 10v4M15 9v6"/>',
  spark: '<path d="M11 3.5l1.9 5.1L18 10.5l-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  car: '<path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11M4 11h16v5H4zM7 16v2M17 16v2"/>',
  fam: '<circle cx="8" cy="8" r="2.5"/><circle cx="16.5" cy="9.5" r="2"/><path d="M3.5 19c.4-3.4 2-5 4.5-5s4.1 1.6 4.5 5M14 19c.2-2.4 1.1-3.8 2.8-3.8 1.8 0 2.9 1.4 3.2 3.8"/>',
  shield: '<path d="M12 3.5l7 2.5v5.5c0 4.3-2.9 7.3-7 9-4.1-1.7-7-4.7-7-9V6z"/><path d="M9.5 12l1.8 1.8 3.4-3.6"/>',
  scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8.5 12.5l2.3 2.3 4.7-5"/>',
  dots: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
  doc: '<path d="M7.5 3.5h6L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M13.5 3.5V8H18M9 12.5h6M9 16h6"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.9-1.4-1.4-2.5-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1c1.5.4 2.6.9 2.6 2.2s-1.1 2-2.6 2c-1.2 0-2.1-.5-2.6-1.4M12 6.3v1.5M12 16.2v1.5"/>',
  id: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M5.8 16c.5-1.6 1.6-2.4 3.2-2.4s2.7.8 3.2 2.4M14.5 10h3.5M14.5 13.5h3.5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
  send: '<path d="M4.5 12L19.5 5l-4.2 14-3.6-5.6z"/><path d="M11.7 13.4L19.5 5"/>',
};

/** Jeden ukryty zestaw symboli, wstawiany raz w powłoce. */
// Mapa przesunięć szkła: czerwony rośnie w prawo (oś x), niebieski w dół (oś y), środek obojętny (#800080),
// więc tło przesuwa się tylko przy krawędziach, jak w soczewce. Rozciąga się do kształtu przycisku.
const GLASS_MAP = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'>"
  + "<defs><linearGradient id='x'><stop offset='0' stop-color='#000'/><stop offset='1' stop-color='#f00'/></linearGradient>"
  + "<linearGradient id='y' x2='0' y2='1'><stop offset='0' stop-color='#000'/><stop offset='1' stop-color='#00f'/></linearGradient>"
  + "<filter id='b'><feGaussianBlur stdDeviation='5'/></filter></defs>"
  + "<rect width='100' height='100' fill='url(#x)'/><rect width='100' height='100' fill='url(#y)' style='mix-blend-mode:screen'/>"
  + "<rect x='12' y='12' width='76' height='76' rx='38' fill='#800080' filter='url(#b)'/></svg>",
)}`;

const GLASS_FILTER = `<filter id="lg" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB">`
  + `<feImage href="${GLASS_MAP}" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map"/>`
  + `<feDisplacementMap in="SourceGraphic" in2="map" scale="0.16" xChannelSelector="R" yChannelSelector="B"/></filter>`;

export function IconSprite() {
  const symbols = (Object.keys(PATHS) as IconName[])
    .map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24">${PATHS[n]}</symbol>`)
    .join('') + GLASS_FILTER;
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false"
      dangerouslySetInnerHTML={{ __html: symbols }} />
  );
}

/** Ikona z zestawu. Bez `title` jest ukryta przed czytnikami. */
export function Icon({ name, size, title }: { name: IconName; size?: number; title?: string }) {
  return (
    <svg
      className="ic"
      style={size ? { fontSize: size } : undefined}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
      focusable="false"
    >
      <use href={`#i-${name}`} />
    </svg>
  );
}
