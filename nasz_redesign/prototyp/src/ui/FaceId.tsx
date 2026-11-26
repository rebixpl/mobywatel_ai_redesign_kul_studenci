import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Face ID po przytrzymaniu. Miejsce jak w iPhone'ach z Dynamic Island: wyspa u góry rośnie w czarny kwadrat i na końcu do niej wraca.
 * W środku animacja z wzoru (short „How I recreated Apple's Face ID animation”), cała na zielono: buźka, jej narożniki łączą się w ramkę,
 * ramka staje się pierścieniami, które kręcą się w 3D, potem kółko i ptaszek. Odtworzone w SVG przez Codex; bez bibliotek. Tylko wygląd.
 */
const GLYPH_FROM = 150, GLYPH_MS = 2900, CLOSE = 250;
export const FACE_ID_MS = GLYPH_FROM + GLYPH_MS - 50 + CLOSE;

const INTRO = 500, ALIGN = 1150, R = 32.8;
const unit = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - unit(x)) ** 2;
const smooth = (x: number) => { const u = unit(x); return u * u * (3 - 2 * u); };

// Pozycje pierścieni w równych odstępach czasu, w stopniach: dla każdego pierścienia obrót w płaszczyźnie ekranu i pochylenie.
const POSES = [
  [-368, 69, -430, 64, -409, 54], [-308, 68, -301, 63, -318, 73], [-228, 72, -237, 57, -217, 66],
  [-161, 61, -151, 70, -172, 55], [-108, 65, -114, 63, -101, 74], [-61, 67, -57, 62, -65, 59],
  [-13, 65, -11, 62, -17, 60], [20, 65, 29, 58, 38, 49], [0, 67, 78, 57, 48, 32],
  [-5, 69, 104, 67, 77, 35], [-40, 60, 135, 70, 84, 30], [-53, 38, 96, 77, 82, 58],
  [-70, 17, 84, 82, 92, 54], [-83, 14, 81, 74, 91, 48], [-93, 32, 83, 40, 85, 34],
  [-98, 22, 85, 29, 88, 19], [-100, 8, 88, 13, 90, 7], [-100, 0, 89, 0, 90, 0],
];
const LAST = POSES.length - 1;

/** Catmull–Rom: prędkość obrotu bez skoków między próbkami. */
function angle(i: number, f: number, col: number) {
  const a = POSES[Math.max(0, i - 1)]![col]!, b = POSES[i]![col]!;
  const c = POSES[i + 1]![col]!, d = POSES[Math.min(LAST, i + 2)]![col]!;
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function hoops(parent: SVGGElement, count: number) {
  return Array.from({ length: count }, () => {
    const e = document.createElementNS(SVG_NS, 'ellipse');
    e.setAttribute('rx', String(R));
    parent.appendChild(e);
    return e as SVGGraphicsElement;
  });
}

export function FaceId() {
  const root = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  // Kwadrat startuje z kształtu wyspy w ramce telefonu; bez ramki (prawdziwy telefon) z miejsca, gdzie jest wyspa iPhone'a.
  useLayoutEffect(() => {
    const box = root.current!;
    const island = box.parentElement?.querySelector('.sb .island');
    const ir = island?.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const k = box.offsetWidth ? br.width / box.offsetWidth : 1;
    const [top, w, h] = ir && ir.width > 0 ? [(ir.top - br.top) / k, ir.width / k, ir.height / k] : [11, 124, 34];
    box.style.setProperty('--fid-top', `${top}px`);
    box.style.setProperty('--fid-w', `${w}px`);
    box.style.setProperty('--fid-h', `${h}px`);
    box.style.setProperty('--fid-size', `${Math.round(w * 1.18)}px`);
  }, []);

  useEffect(() => {
    const el = svg.current!;
    const $ = <T extends Element>(sel: string) => el.querySelector(sel) as T;
    const gyro = $<SVGGElement>('.fid-gyro'), success = $<SVGGElement>('.fid-success'), check = $<SVGPathElement>('.fid-check');
    const trails = $<SVGGElement>('.fid-trails'), halo = $<SVGUseElement>('.fid-halo'), blur = $<SVGFEGaussianBlurElement>('#fid-focus');
    const farEdge = $<SVGStopElement>('#fid-far'), profile = $<SVGRectElement>('#fid-shape');
    const features = $<SVGPathElement>('.fid-features');
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const heads = [profile as SVGGraphicsElement, ...hoops($<SVGGElement>('#fid-planes'), 2)];
    const echoes = ([[74, 0.12], [42, 0.22], [18, 0.34]] as const).map(([delay, opacity]) => {
      const g = document.createElementNS(SVG_NS, 'g') as SVGGElement;
      g.setAttribute('opacity', String(opacity));
      g.setAttribute('stroke', 'url(#fid-rim)');
      trails.appendChild(g);
      return { delay, rings: hoops(g, 3) };
    });

    const project = (rings: SVGGraphicsElement[], time: number) => {
      const pos = unit(time / ALIGN) * LAST;
      const i = Math.min(LAST - 1, Math.floor(pos)), f = pos - i;
      const turn = smooth((time + 50) / 50);
      const dim = smooth((time - 670) / 145);
      const op = [1, (0.8 - 0.4 * dim) * turn, (0.22 - 0.09 * dim) * turn];
      rings.forEach((ring, k) => {
        const roll = (angle(i, f, k * 2) + 360) * turn;
        const h = R * Math.cos(angle(i, f, k * 2 + 1) * turn * Math.PI / 180);
        if (ring === profile) { ring.setAttribute('y', String(-h)); ring.setAttribute('height', String(2 * h)); }
        else ring.setAttribute('ry', String(h));
        ring.setAttribute('transform', `rotate(${roll})`);
        ring.setAttribute('opacity', String(op[k]));
      });
    };

    // Cztery narożniki twarzy rosną, aż złączą się w jedną zaokrągloną ramkę, która staje się pierwszym pierścieniem.
    const outline = (time: number) => {
      const corner = 8 + 11 * smooth((time - 360) / 48) + (R - 19) * smooth((time - 432) / 40);
      const gap = 34 * (1 - smooth((time - 368) / 48));
      profile.setAttribute('rx', String(corner));
      const straight = R - corner, quarter = 2 * straight + Math.PI * corner / 2;
      profile.setAttribute('stroke-dasharray', gap ? `${quarter - gap} ${gap}` : 'none');
      profile.setAttribute('stroke-dashoffset', String(-straight - gap / 2));
    };

    const render = (t: number) => {
      const time = Math.max(0, t - GLYPH_FROM);
      const spin = time - INTRO;
      const settled = reduce || spin >= ALIGN;
      content.current!.style.opacity = String(smooth((t - GLYPH_FROM) / 80) * (1 - easeOut((spin - 2050) / 350)));
      gyro.style.display = settled ? 'none' : '';
      success.setAttribute('display', settled ? 'inline' : 'none');
      const faceFade = smooth((time - 403) / 80);
      features.style.display = settled || faceFade === 1 ? 'none' : '';
      if (!settled && faceFade < 1) {
        features.setAttribute('opacity', String(1 - faceFade));
        features.setAttribute('transform', `scale(${1 - 0.13 * faceFade})`);
      }
      if (!settled) {
        outline(time);
        const light = smooth((time - 410) / 67) * (1 - smooth((spin - 925) / (ALIGN - 925)));
        project(heads, spin);
        const trail = smooth((spin + 30) / 100) * light;
        trails.setAttribute('opacity', String(trail));
        if (trail > 0) echoes.forEach((e) => project(e.rings, spin - e.delay));
        halo.setAttribute('opacity', String(0.62 * light));
        farEdge.setAttribute('stop-opacity', String(1 - 0.42 * light));
        blur.setAttribute('stdDeviation', String((0.62 + 0.68 * (1 - smooth((spin - 420) / 300))) * light));
      }
      const ink = smooth((spin - 1200) / 250);
      check.style.visibility = ink > 0 ? 'visible' : 'hidden';
      check.setAttribute('stroke-dashoffset', String(1 - ink));
      if (t >= FACE_ID_MS - CLOSE) hud.current!.classList.add('closing');
    };

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(FACE_ID_MS, now - start);
      render(t);
      if (t < FACE_ID_MS) frame = requestAnimationFrame(tick);
    };
    render(0);
    if (typeof requestAnimationFrame === 'function') frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame?.(frame);
  }, []);

  return (
    <div className="faceid" ref={root} role="status">
      <div className="faceid-hud" ref={hud}>
        <div className="faceid-content" ref={content}>
          <svg ref={svg} className="faceid-glyph" viewBox="-50 -50 100 100" aria-hidden="true" fill="none" stroke="currentColor"
            strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" colorInterpolationFilters="sRGB">
            <defs>
              <linearGradient id="fid-rim" x1="16%" y1="0%" x2="72%" y2="100%">
                <stop id="fid-far" stopColor="currentColor" />
                <stop offset=".74" stopColor="currentColor" />
              </linearGradient>
              <filter id="fid-bloom" filterUnits="userSpaceOnUse" x="-50" y="-50" width="100" height="100"><feGaussianBlur stdDeviation="2.8" /></filter>
              <filter id="fid-smear" filterUnits="userSpaceOnUse" x="-50" y="-50" width="100" height="100"><feGaussianBlur stdDeviation="1.65" /></filter>
              <filter id="fid-soften" filterUnits="userSpaceOnUse" x="-50" y="-50" width="100" height="100"><feGaussianBlur id="fid-focus" stdDeviation="1.4" /></filter>
              <g id="fid-planes" stroke="url(#fid-rim)">
                <rect id="fid-shape" x={-R} y={-R} width={2 * R} height={2 * R} rx="8" />
              </g>
            </defs>
            <g className="fid-gyro">
              <g className="fid-trails" filter="url(#fid-smear)" />
              <use className="fid-halo" href="#fid-planes" filter="url(#fid-bloom)" />
              <use href="#fid-planes" filter="url(#fid-soften)" />
            </g>
            <path className="fid-features"
              d="M -14.6 -9.8 v 7 M 14.6 -9.8 v 7 M 1 -9.8 V 3.2 Q 1 6.5 -2.3 6.5 H -3.6 M -10.8 15 Q 0 23.5 10.8 15" />
            <g className="fid-success" display="none">
              <circle r={R} />
              <path className="fid-check" d="M -13 1 L -3 12 L 13 -9" pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" />
            </g>
          </svg>
          <span>Face ID</span>
        </div>
      </div>
    </div>
  );
}
