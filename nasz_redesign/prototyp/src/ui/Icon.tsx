import type { IconName } from '../domain/types';

/**
 * Jeden krój ikon: siatka 24, pole rysunku 3–21, kreska 1,8 z okrągłymi końcami (z CSS), narożniki brył 2,5–3,5.
 * Główna bryła ma miękkie wypełnienie w kolorze kreski (F), więc ikona trzyma się i na kolorowym kaflu, i w pasku.
 * Znaki nawigacji (strzałki, ptaszek, krzyżyk) są samą kreską.
 */
const F = ' fill="currentColor" fill-opacity=".16"';
const DOT = ' fill="currentColor" stroke="none"';
const PERSON = `<circle cx="9.5" cy="8" r="3.5"${F}/>`;
const FRAME = '<path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8M16 4h1.5A2.5 2.5 0 0 1 20 6.500V8M20 16v1.500a2.500 2.500 0 0 1-2.500 2.500H16M8 20H6.500A2.500 2.500 0 0 1 4 17.500V16"/>';
const THUMB = `<path d="M8.5 10.500l3.200-6c1.600.1 2.600 1.500 2.300 3.100l-.500 2.400h4.100a2 2 0 0 1 2 2.500l-1.300 5.500a2 2 0 0 1-2 1.500H8.500z"${F}/><rect x="3.500" y="10.500" width="5" height="9" rx="1.500"/>`;

const PATHS: Record<IconName, string> = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  // wykrzyknik do kółka statusu (kółko rysuje wiersz, więc znak nie ma własnego)
  bang: '<path d="M12 6v7.5M12 17.4v.1"/>',
  // kolejność dokumentów: dwie karty jedna nad drugą i strzałka góra-dół
  reorder: `<rect x="3" y="4" width="11" height="7" rx="2.500"${F}/><rect x="3" y="13" width="11" height="7" rx="2.500"/><path d="M18.500 5v14M16.500 7l2-2 2 2M16.500 17l2 2 2-2"/>`,
  // dodanie dokumentu: karta stojąca jak w Dokumentach, z plusem
  docAdd: `<rect x="4.500" y="3" width="15" height="18" rx="3.500"${F}/><path d="M12 8.500v7M8.500 12h7"/>`,
  dots: `<circle cx="5.500" cy="12" r="1.600"${DOT}/><circle cx="12" cy="12" r="1.600"${DOT}/><circle cx="18.500" cy="12" r="1.600"${DOT}/>`,
  search: `<circle cx="11" cy="11" r="6.500"${F}/><path d="M16 16l4 4"/>`,
  copy: `<path d="M15.5 8.5V7A2.5 2.5 0 0 0 13 4.5H7A2.5 2.5 0 0 0 4.5 7v6A2.5 2.5 0 0 0 7 15.5h1.5"/><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"${F}/>`,
  up: THUMB,
  down: `<g transform="rotate(180 12 12)">${THUMB}</g>`,
  phone: `<rect x="6.500" y="3" width="11" height="18" rx="3"${F}/><path d="M10.500 17.500h3"/>`,
  vol: `<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500z"${F}/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>`,
  mail: `<rect x="3.500" y="5.500" width="17" height="13" rx="3"${F}/><path d="M4.500 8.500l6.300 4.400a2.100 2.100 0 0 0 2.400 0l6.300-4.400"/>`,
  info: `<circle cx="12" cy="12" r="8.500"${F}/><path d="M12 11.200v5M12 7.800v.100"/>`,
  cal: `<rect x="3.500" y="5" width="17" height="15.500" rx="3.500"${F}/><path d="M8 3v4M16 3v4M3.500 10.500h17"/><circle cx="8.300" cy="15.300" r="1.300"${DOT}/>`,
  cards: `<rect x="3.500" y="9" width="17" height="11.500" rx="3"${F}/><path d="M6.500 5.800h11M9 2.800h6"/>`,
  grid: `<rect x="4" y="4" width="6.500" height="6.500" rx="2"${F}/><rect x="13.500" y="4" width="6.500" height="6.500" rx="2"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="2"/><circle cx="16.750" cy="16.750" r="3.250"${F}/>`,
  qr: `${FRAME}<rect x="7.800" y="7.800" width="3.400" height="3.400" rx="1"${DOT}/><rect x="12.800" y="7.800" width="3.400" height="3.400" rx="1"${DOT}/><rect x="7.800" y="12.800" width="3.400" height="3.400" rx="1"${DOT}/><circle cx="14.500" cy="14.500" r="1.300"${DOT}/>`,
  scan: `${FRAME}<path d="M8.500 12.500l2.300 2.300 4.700-5"/>`,
  // asystent: dymek rozmowy z falą głosu (mówi i słucha), zamiast ogólnych gwiazdek „AI”
  assistant: `<path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-4.500 3.500V18H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"${F}/><path class="w" d="M8.500 10v2"/><path class="w" d="M10.800 8.500v5"/><path class="w" d="M13.200 9.300v3.400"/><path class="w" d="M15.500 10.300v1.400"/>`,
  car: `<path d="M5 11l1.600-3.900A2.500 2.500 0 0 1 8.900 5.500h6.200a2.500 2.500 0 0 1 2.300 1.600L19 11"/><rect x="3.500" y="11" width="17" height="6.500" rx="2.500"${F}/><path d="M7 14.200h1.500M15.500 14.200H17M6.500 17.500v1.800M17.500 17.500v1.800"/>`,
  fam: `<circle cx="6.500" cy="6.500" r="2.500"${F}/><circle cx="17.500" cy="6.500" r="2.500"${F}/><circle cx="12" cy="12.200" r="2"${F}/><path d="M2.500 17.500v-1a4 4 0 0 1 4-4M21.500 17.500v-1a4 4 0 0 0-4-4M8.500 20v-.500a3.500 3.500 0 0 1 7 0v.500"/>`,
  shield: `<path d="M12 3l7.500 2.700v5.600c0 4.400-3 7.600-7.500 9.400-4.500-1.800-7.500-5-7.500-9.400V5.700z"${F}/><path d="M9 12l2.100 2.100 3.900-4.200"/>`,
  // iskra AI: znak wszystkiego, co przygotował asystent; wypełnienie z tokenu (gradient, w wysokim kontraście kolor tekstu)
  spark: '<g style="fill:var(--ai-fill);stroke:none"><path d="M12 2c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8Z"/><path d="M19 15c.25 2 1.3 3 3 3.2-1.7.3-2.75 1.3-3 3.3-.25-2-1.3-3-3-3.3 1.7-.2 2.75-1.2 3-3.2Z"/></g>',
  doc: `<path d="M7.500 3h6l5 5v10.500a2.500 2.500 0 0 1-2.500 2.500h-8.500A2.500 2.500 0 0 1 5 18.500v-13A2.500 2.500 0 0 1 7.500 3z"${F}/><path d="M13.500 3v3.500A1.500 1.500 0 0 0 15 8h3.500M9 13h6M9 16.500h4"/>`,
  // moneta ze „zł” zamiast znaku dolara
  coin: `<circle cx="12" cy="12" r="8.500"${F}/><path d="M7.800 10h3.300l-3.300 4.500h3.300M14.600 8.300v6.200M13.300 12.300l2.700-1.700"/>`,
  id: `<rect x="3" y="5" width="18" height="14" rx="3"${F}/><circle cx="8.800" cy="10.500" r="1.900"/><path d="M5.800 15.800a3.100 3.100 0 0 1 6 0M14.500 10H18M14.500 13.500H17"/>`,
  send: `<path d="M20 4L3.500 10.800l6.700 2.900 2.900 6.800z"${F}/><path d="M10.200 13.700L20 4"/>`,
  // Usługi i dokumenty: jeden znak na jedno znaczenie (test w domain/services.test.ts).
  lock: `<rect x="4.500" y="10.500" width="15" height="10" rx="3"${F}/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>`,
  userlock: `${PERSON}<path d="M3.500 19.500c.5-3.600 2.800-5.500 6-5.500.9 0 1.800.2 2.600.5"/><rect x="14" y="15" width="7" height="5.500" rx="1.500"${F}/><path d="M15.500 15v-1.300a2 2 0 0 1 4 0V15"/>`,
  usercheck: `${PERSON}<path d="M3.500 19.500c.5-3.600 2.800-5.500 6-5.500 1.200 0 2.300.3 3.200.8M14.500 17l2 2 4-4.500"/>`,
  globe: `<circle cx="12" cy="12" r="8.500"${F}/><path d="M3.500 12h17M12 3.500c2.300 2.400 3.500 5.200 3.500 8.500s-1.200 6.100-3.500 8.500c-2.300-2.400-3.500-5.200-3.500-8.500S9.700 5.900 12 3.500z"/>`,
  passport: `<rect x="5" y="3" width="14" height="18" rx="3"${F}/><circle cx="12" cy="10" r="3"/><path d="M9.500 16.500h5"/>`,
  house: `<path d="M4.500 10.500L12 4l7.500 6.500V18a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 18z"${F}/><path d="M10 20.500V15h4v5.500"/>`,
  gauge: `<path d="M4.600 17.500a8.500 8.500 0 1 1 14.800 0z"${F}/><path d="M12 13.500l3.500-4.200"/><circle cx="12" cy="13.500" r="1.300"${DOT}/>`,
  wheel: `<circle cx="12" cy="12" r="8.500"${F}/><circle cx="12" cy="12" r="1.900"/><path d="M10.300 11.200L4.300 9M13.700 11.200l6-2.200M12 13.900v6.600"/>`,
  crash: `<path d="M4.5 12.5l1.100-3.200A2 2 0 0 1 7.500 8h4a2 2 0 0 1 1.900 1.300l1.100 3.200"/><rect x="3" y="12.500" width="13" height="5" rx="2"${F}/><path d="M6 17.500v1.700M13 17.500v1.700M19.500 3l-1.800 3.400h3.400l-1.800 3.400"/>`,
  pill: `<path d="M9.620 18.620A3 3 0 0 1 5.380 14.380L14.380 5.380A3 3 0 0 1 18.620 9.620Z"/><path d="M9.880 9.880l4.240 4.240-4.500 4.500A3 3 0 0 1 5.380 14.380z"${F}/>`,
  heart: `<path d="M12 19.500s-7-4.200-7-9.600A4 4 0 0 1 12 7.600a4 4 0 0 1 7 2.300c0 5.400-7 9.600-7 9.600z"${F}/><path d="M7.500 12.500H10l1.200-2.200 2 4 1.100-1.800h2.200"/>`,
  alert: `<path d="M10.300 5.200a2 2 0 0 1 3.400 0l6.600 11.300a2 2 0 0 1-1.700 3H5.400a2 2 0 0 1-1.700-3z"${F}/><path d="M12 10v4M12 16.800v.100"/>`,
  train: `<rect x="5" y="3" width="14" height="14" rx="3.500"${F}/><path d="M5 10.500h14M8.500 21l2-4M15.500 21l-2-4"/><circle cx="8.800" cy="13.800" r="1.100"${DOT}/><circle cx="15.200" cy="13.800" r="1.100"${DOT}/>`,
  tree: `<path d="M12 3 6.200 10.200h3.300L5 16.500h14l-4.500-6.300h3.300z"${F}/><path d="M12 16.500V21"/>`,
  ticket: `<path d="M3.500 7.500A1.500 1.500 0 0 1 5 6h14a1.500 1.500 0 0 1 1.500 1.500V10a2 2 0 0 0 0 4v2.500A1.500 1.500 0 0 1 19 18H5a1.500 1.500 0 0 1-1.500-1.500V14a2 2 0 0 0 0-4z"${F}/><path d="M9.500 10h5M9.500 14h3"/>`,
  stroller: `<path d="M6.500 10.500h14a7 6 0 0 1-14 0z"${F}/><path d="M13.500 10.500V4A6.500 6.500 0 0 1 20 10.500M6.500 10.500 5.500 7.500H4"/><circle cx="10" cy="19.500" r="1.600"/><circle cx="17" cy="19.500" r="1.600"/>`,
  book: `<path d="M5 5.500a2 2 0 0 1 2-2h12v14H7a2 2 0 0 0-2 2z"${F}/><path d="M5 19.500a2 2 0 0 0 2 2h12v-4M9 8h6"/>`,
  flag: `<path d="M6 4.500h11l-2 4 2 4H6z"${F}/><path d="M6 21V4"/>`,
  cap: `<path d="M2.500 9.500L12 5l9.500 4.500L12 14z"${F}/><path d="M6.500 11.600v4.200c1.400 1.400 3.300 2.200 5.500 2.200s4.100-.8 5.500-2.200v-4.200M21.500 9.500v5"/>`,
  tune: `<path d="M4.500 7h8M17 7h2.500M4.500 17h2M11 17h8.500"/><circle cx="15" cy="7" r="2"${F}/><circle cx="9" cy="17" r="2"${F}/>`,
  db: `<ellipse cx="12" cy="6" rx="7" ry="2.800"${F}/><path d="M5 6v12c0 1.500 3.100 2.800 7 2.800s7-1.300 7-2.800V6M5 12c0 1.500 3.100 2.800 7 2.800s7-1.300 7-2.800"/>`,
  history: '<path d="M4 12a8 8 0 1 0 2.400-5.700M4 4.500v3.800h3.800"/><path d="M12 8v4.500l3 1.800"/>',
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
