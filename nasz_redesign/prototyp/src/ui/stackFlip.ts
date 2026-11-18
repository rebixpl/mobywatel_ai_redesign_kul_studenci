/** Przestawianie kart w stosie (FLIP): zapamiętaj położenie, zmień układ, odegraj ruch ze starego miejsca do nowego. */


// Sprężyna bez odbicia (krytycznie tłumiona), jak domyślne przejścia w iOS.
const SPRING = 'linear(0, 0.058, 0.18, 0.321, 0.455, 0.573, 0.672, 0.751, 0.813, 0.861, 0.897, 0.925, 0.945, 0.961, 0.972, 0.98, 0.986, 0.99, 0.993, 0.995, 0.997, 0.998, 0.999, 1)';
const MS = 560;

/** Karta jedzie ze starego miejsca do nowego. Wysokość od razu końcowa: wybrana karta wysuwa się ze stosu cała, jak w portfelu. */
export function cardFrames(oldTop: number, nowTop: number): Keyframe[] {
  return [{ transform: `translateY(${oldTop - nowTop}px)` }, { transform: 'none' }];
}

export type StackSnapshot = Map<string, number>;

const top = (el: Element) => el.getBoundingClientRect().top;

export function captureStack(stack: HTMLElement): StackSnapshot | null {
  if (typeof stack.animate !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
  const cards: StackSnapshot = new Map();
  stack.querySelectorAll<HTMLElement>('[data-doc]').forEach((el) => cards.set(el.dataset.doc!, top(el)));
  return cards;
}

export function playStack(stack: HTMLElement, before: StackSnapshot) {
  const easing = CSS.supports?.('transition-timing-function', SPRING) ? SPRING : 'cubic-bezier(.2,.8,.2,1)';
  const opts = { duration: MS, easing };
  const cards = [...stack.querySelectorAll<HTMLElement>('[data-doc]')];
  // Przerwany ruch: zacznij od tego, co widać, a nie od skoku.
  cards.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  let frames: Keyframe[] = [];
  for (const el of cards) {
    const old = before.get(el.dataset.doc!);
    if (old !== undefined) el.animate((frames = cardFrames(old, top(el))), opts);
  }
  // Ostatnia karta to ta z przodu: treść pod stosem jedzie przyklejona do jej dolnej krawędzi.
  for (let el = stack.nextElementSibling; el; el = el.nextElementSibling) el.animate(frames, opts);
  stack.nextElementSibling?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 120, easing: 'ease-out', fill: 'backwards' });
}
