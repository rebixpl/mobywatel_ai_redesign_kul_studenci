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
  // asystent: dymek rozmowy z falą głosu (mówi i słucha), zamiast ogólnych gwiazdek „AI”
  assistant: '<path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-4.5 3.5V18H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path class="w" d="M8.5 10v2"/><path class="w" d="M10.8 8.5v5"/><path class="w" d="M13.2 9.3v3.4"/><path class="w" d="M15.5 10.3v1.4"/>',
  car: '<path d="M5.3 10.7 6.7 7.3A2.5 2.5 0 0 1 9 5.8h6a2.5 2.5 0 0 1 2.3 1.5l1.4 3.4"/><rect x="3.5" y="10.7" width="17" height="6.8" rx="2"/><path d="M6.5 14h1.7m7.6 0h1.7M6.5 17.5v1.7m11-1.7v1.7"/>',
  fam: '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="6.5" r="2.5"/><circle cx="12" cy="12.2" r="2"/><path d="M2.5 17.5v-1a4 4 0 0 1 4-4M21.5 17.5v-1a4 4 0 0 0-4-4M8.5 20v-.5a3.5 3.5 0 0 1 7 0v.5"/>',
  shield: '<path d="M12 3.5l7 2.5v5.5c0 4.3-2.9 7.3-7 9-4.1-1.7-7-4.7-7-9V6z"/><path d="M9.5 12l1.8 1.8 3.4-3.6"/>',
  scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8.5 12.5l2.3 2.3 4.7-5"/>',
  // iskra AI: znak wszystkiego, co przygotował asystent; wypełnienie z tokenu (gradient, w wysokim kontraście kolor tekstu)
  spark: '<g style="fill:var(--ai-fill);stroke:none"><path d="M12 2c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8Z"/><path d="M19 15c.25 2 1.3 3 3 3.2-1.7.3-2.75 1.3-3 3.3-.25-2-1.3-3-3-3.3 1.7-.2 2.75-1.2 3-3.2Z"/></g>',
  dots: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
  doc: '<path d="M7.5 3.5h6L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M13.5 3.5V8H18M9 12.5h6M9 16h6"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.9-1.4-1.4-2.5-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1c1.5.4 2.6.9 2.6 2.2s-1.1 2-2.6 2c-1.2 0-2.1-.5-2.6-1.4M12 6.3v1.5M12 16.2v1.5"/>',
  id: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="9" cy="10.7" r="1.7"/><path d="M6.3 15.4a2.9 2.9 0 0 1 5.4 0M14.5 12h3"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
  send: '<path d="M4.5 12L19.5 5l-4.2 14-3.6-5.6z"/><path d="M11.7 13.4L19.5 5"/>',
  // Usługi i dokumenty: jeden znak na jedno znaczenie (test w domain/services.test.ts).
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2.5"/>',
  userlock: '<circle cx="9.5" cy="8" r="3.5"/><path d="M3.5 19.5c.5-3.6 2.8-5.5 6-5.5.9 0 1.8.2 2.6.5"/><rect x="14" y="14.5" width="7" height="6" rx="1.5"/><path d="M15.5 14.5v-1.3a2 2 0 0 1 4 0v1.3"/>',
  usercheck: '<circle cx="9.5" cy="8" r="3.5"/><path d="M3.5 19.5c.5-3.6 2.8-5.5 6-5.5 1.2 0 2.3.3 3.2.8"/><path d="M14.5 17l2 2 4-4.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5S9.7 5.9 12 3.5z"/>',
  passport: '<rect x="5.5" y="3.5" width="13" height="17" rx="2"/><circle cx="12" cy="10.5" r="3"/><path d="M9.5 16.5h5"/>',
  house: '<path d="M4 11l8-6.5 8 6.5M6 9.5v10h12v-10M10 19.5v-5h4v5"/>',
  gauge: '<path d="M4.6 17.5a8.5 8.5 0 1 1 14.8 0"/><path d="M12 13.3l3.5-4"/><circle cx="12" cy="13.5" r="1.2"/>',
  wheel: '<circle cx="12" cy="12" r="8.5" stroke-width="1.6"/><circle cx="12" cy="12" r="1.7"/><path d="M10.5 11.2 4.5 8.2M13.5 11.2l6-3M12 13.7v6.8"/>',
  crash: '<path d="M4 12.5l1.5-4.1A2 2 0 0 1 7.4 7h5.1M4 12.5h11v4.5H4zM6.5 17v2M12.5 17v2"/><path d="M19 3.5l-1.6 3.2h3.2L19 10"/>',
  pill: '<path d="M9.62 18.62A3 3 0 0 1 5.38 14.38L14.38 5.38A3 3 0 0 1 18.62 9.62Z"/><path d="M9.88 9.88l4.24 4.24"/>',
  heart: '<path d="M12 19.5s-7-4.2-7-9.6A4 4 0 0 1 12 7.6a4 4 0 0 1 7 2.3c0 5.4-7 9.6-7 9.6z"/><path d="M7.5 12.5h2.5l1.2-2.2 2 4 1.1-1.8h2.2"/>',
  alert: '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10.5v4M12 17v.2"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="3.5"/><path d="M5 10.5h14M8.8 13.8h.01M15.2 13.8h.01M8.5 21l2-4M15.5 21l-2-4"/>',
  tree: '<path d="M12 3 6.2 10.2h3.3L5 16.5h14l-4.5-6.3h3.3z"/><path d="M12 16.5V21"/>',
  ticket: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h14a1.5 1.5 0 0 1 1.5 1.5V10a2 2 0 0 0 0 4v2.5A1.5 1.5 0 0 1 19 18H5a1.5 1.5 0 0 1-1.5-1.5V14a2 2 0 0 0 0-4z"/><path d="M9.5 10h5M9.5 14h3"/>',
  stroller: '<path d="M6.5 10.5h14a7 6 0 0 1-14 0z"/><path d="M13.5 10.5V4A6.5 6.5 0 0 1 20 10.5"/><path d="M6.5 10.5 5.5 7.5H4"/><circle cx="10" cy="19.5" r="1.6"/><circle cx="17" cy="19.5" r="1.6"/>',
  book: '<path d="M5 5.5a2 2 0 0 1 2-2h12v14H7a2 2 0 0 0-2 2zM5 19.5a2 2 0 0 0 2 2h12v-4"/>',
  flag: '<path d="M6 21V4M6 4.5h11l-2 4 2 4H6"/>',
  cap: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6v4.2c1.4 1.4 3.3 2.2 5.5 2.2s4.1-.8 5.5-2.2v-4.2M21.5 9.5v5"/>',
  tune: '<path d="M4.5 7h8M17 7h2.5M4.5 17h2M11 17h8.5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  db: '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
  history: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4.5v3.8h3.8"/><path d="M12 8v4.5l3 1.8"/>',
};

/** Jeden ukryty zestaw symboli, wstawiany raz w powłoce. */
// Mapa przesunięć szkła: czerwony rośnie w prawo (oś x), środek obojętny (#800080), niebieski stały (bez
// przesunięcia w pionie, które cięło tekst na górnej krawędzi). Tło wygina się tylko na zaokrąglonych końcach.
const GLASS_MAP = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'>"
  + "<defs><linearGradient id='x'><stop offset='0' stop-color='#000080'/><stop offset='1' stop-color='#f00080'/></linearGradient>"
  + "<filter id='b'><feGaussianBlur stdDeviation='5'/></filter></defs>"
  + "<rect width='100' height='100' fill='url(#x)'/>"
  + "<rect x='7' y='7' width='86' height='86' rx='43' fill='#800080' filter='url(#b)'/></svg>",
)}`;

/** Gradient znaku AI dla iskry (`--ai-fill`). */
const AI_GRAD = '<linearGradient id="ai-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F3CED"/>'
  + '<stop offset=".5" stop-color="#7C4DE8"/><stop offset="1" stop-color="#C04BD9"/></linearGradient>';

const GLASS_FILTER = `<filter id="lg" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB">`
  + `<feImage href="${GLASS_MAP}" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map"/>`
  + `<feDisplacementMap in="SourceGraphic" in2="map" scale="0.12" xChannelSelector="R" yChannelSelector="B"/></filter>`;

export function IconSprite() {
  const symbols = (Object.keys(PATHS) as IconName[])
    .map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24">${PATHS[n]}</symbol>`)
    .join('') + GLASS_FILTER + AI_GRAD;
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
      {...(name === 'assistant'
        // Wstawiona w miejscu (nie przez <use>), żeby CSS mógł poruszać kreskami fali (.ic .w w components.css).
        ? { viewBox: '0 0 24 24', dangerouslySetInnerHTML: { __html: PATHS.assistant } }
        : { children: <use href={`#i-${name}`} /> })}
    />
  );
}
