import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import type { DocumentDef, Persona } from '../domain/types';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import type { DocLayout } from '../state/types';
import { Avatar } from '../ui/Avatar';
import { Group } from '../ui/Group';
import { DOC_ICON } from '../ui/DocCard';
import { Icon } from '../ui/Icon';
import { Plate, isPlate } from '../ui/Plate';
import { animates } from '../ui/Sheet';
import { localScale } from '../ui/SwipeRow';
import { DOC_LAYOUTS, cardIdentity, statusText } from './docParts';
import { useNav } from './useNav';

/** Co pokazują wszystkie układy poza karuzelą: nazwa, czyj (albo jakie auto), najgorszy stan z grupy. */
function itemOf(group: DocumentDef[], persona: Persona, now: Date, t: T) {
  const d = group[0]!;
  const vehicle = d.kind === 'pojazd';
  const worst = group.find((x) => x.status.tone !== 'ok') ?? d;
  const who = cardIdentity(d, persona, t);
  return {
    d, group, vehicle,
    title: vehicle ? t('Moje pojazdy') : t(d.title),
    sub: vehicle ? (group.length > 1 ? t('Pojazdy: {n}', { n: group.length }) : who.name) : `${persona.firstName} ${persona.lastName}`,
    plate: vehicle && group.length === 1 && isPlate(who.sub) ? who.sub : undefined,
    tone: worst.status.tone,
    status: statusText(worst, now, t),
  };
}
type Item = ReturnType<typeof itemOf>;

function Status({ item }: { item: Item }) {
  return <span className={`n-dstat ${item.tone}`}><Icon name={item.tone === 'ok' ? 'check' : 'alert'} />{item.status}</span>;
}

/** Lico karty w stosie, jak karta w Portfelu: u góry nazwa (i znak ostrzeżenia, widoczny też, gdy karta wystaje tylko połową)
 * oraz znaczek rodzaju; na dole czyja (albo tablica auta) i stan. Bez zdjęcia: pełne dane są po dotknięciu. */
function WalletFace({ item }: { item: Item }) {
  return (
    <>
      <span className="n-whead"><b>{item.title}</b>{item.tone === 'ok' ? null : <span className="n-wflag"><Icon name="alert" /></span>}<Icon name={DOC_ICON[item.d.kind]} /></span>
      <span className="n-wfoot">
        <span className="n-wname">{item.plate ? <Plate value={item.plate} /> : <b>{item.sub}</b>}</span>
        <Status item={item} />
      </span>
    </>
  );
}

/**
 * Stos jak w Google Portfelu. Zwinięty: wybrana karta cała, nad nią paski dwóch następnych (węższe i ciemniejsze).
 * Pierwsze dotknięcie karty, dotknięcie pasków albo pociągnięcie w dół rozkłada stos: każda karta wystaje 78% wysokości,
 * wybrana leży cała na dole, reszta ekranu znika. Przy pociąganiu karty idą za palcem, po puszczeniu dokańcza je przejście widoku. Dotknięcie karty w rozłożonym stosie kładzie ją na wierzch, składa stos i od razu otwiera jej szczegóły.
 */
function Wallet({ items, open }: { items: Item[]; open: (i: Item) => void }) {
  const t = useT();
  // Wybrana karta żyje w nawigacji: przeżywa wejście w szczegóły i powrót (ekran montuje się wtedy od nowa),
  // a po zmianie zakładki, osoby albo kolejności na wierzchu znów jest pierwszy dokument.
  const { state: { nav }, dispatch } = useApp();
  const order = items.map((i) => i.d.id).join();
  const [sel, setSelState] = useState(() => (nav.front?.order === order ? nav.front.documentId : items[0]!.d.id));
  const [seenOrder, setSeenOrder] = useState(order);
  if (seenOrder !== order) { setSeenOrder(order); setSelState(items[0]!.d.id); }
  const setSel = (id: string) => { dispatch({ type: 'setWalletFront', front: { documentId: id, order } }); setSelState(id); };
  const [spread, setSpread] = useState(false);
  // ✕ dostaje fokus tylko po otwarciu z klawiatury (click z detail 0); po dotyku czy pociągnięciu nie świeci obwódka.
  const kbd = useRef(false);
  const swipe = useRef<{ y: number; done: boolean; drag: boolean; id: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const front = items.find((i) => i.d.id === sel) ?? items[0]!;
  const rest = items.filter((i) => i !== front);
  // Przejście widoku przesuwa karty z miejsca na miejsce; bez niego (albo przy ograniczonym ruchu) zmiana jest natychmiastowa.
  // `data-wallet` mówi CSS, którą migawkę karty pokazać: przy rozkładaniu nową (wysuwa się), przy składaniu starą (chowa się).
  // `then` rusza dopiero po końcu ruchu, bo nowe przejście widoku przerwałoby trwające.
  const change = (dir: 'open' | 'close', fn: () => void, then?: () => void) => {
    // Bez `view-transition-class` (Safari < 18.2, starsze przeglądarki) migawki tracą kolejność warstw i rozciągają się, więc wtedy bez ruchu.
    if (!animates() || !('startViewTransition' in document) || !globalThis.CSS?.supports?.('view-transition-class', 'a')) { fn(); then?.(); return; }
    const root = document.documentElement;
    root.dataset.wallet = dir;
    document.startViewTransition(() => flushSync(fn)).finished.finally(() => { delete root.dataset.wallet; then?.(); });
  };
  // Ciągnięcie w złożonym stosie: wybrana karta idzie 1:1 za palcem, karta i z n schowanych o i/n tej drogi,
  // więc najwyższa zostaje, a odstępy rosną do rozłożonych (78% wysokości). Za tą drogą palec ciągnie już z oporem.
  const setDrag = (d: number) => {
    const el = box.current!;
    d *= localScale(el);
    const max = Math.max(1, rest.length * (el.clientWidth / 1.586) * .776);
    const y = d <= max ? d : max + (d - max) * .3;
    el.style.setProperty('--d', `${y}px`);
    el.style.setProperty('--p', String(Math.min(1, y / max)));
  };
  const endDrag = (on: boolean) => {
    const el = box.current!;
    const reset = () => { el.classList.remove('drag'); el.style.removeProperty('--d'); el.style.removeProperty('--p'); };
    if (on) { change('open', () => { reset(); setSpread(true); }); return; }
    // Za krótko: karty wracają na miejsce tą samą krzywą, potem stos jest znów zwykły.
    el.classList.add('settle'); setDrag(0);
    setTimeout(() => { el.classList.remove('settle'); reset(); }, 200);
  };
  const toggle = (on: boolean, e?: MouseEvent) => { kbd.current = e?.detail === 0; change(on ? 'open' : 'close', () => setSpread(on)); };
  const pick = (i: Item) => change('close', () => { setSel(i.d.id); setSpread(false); }, () => open(i));
  // Klasa warstwy (`wtop` wybrana, `wd1…3` głębokość) układa karty podczas składania w kolejności docelowej,
  // bo przejście widoku domyślnie zostawia je w kolejności starego, rozłożonego stosu.
  const vt = (i: Item, layer = '') => ({ viewTransitionName: `doc-${i.d.id}`, viewTransitionClass: `wcard ${layer}`.trim() }) as CSSProperties;

  // Pociągnięcie: w dół rozkłada (karty za palcem), w górę składa; po nim puszczenie nie jest dotknięciem karty.
  const onPointerDown = (e: PointerEvent) => { swipe.current = { y: e.clientY, done: false, drag: false, id: e.pointerId }; };
  const onPointerMove = (e: PointerEvent) => {
    const s = swipe.current;
    if (!s || spread || !rest.length || !animates()) return;
    const dy = e.clientY - s.y;
    if (!s.drag && dy > 8) { s.drag = true; box.current!.setPointerCapture(s.id); box.current!.classList.add('drag'); }
    if (s.drag) setDrag(Math.max(0, dy - 8));
  };
  const onPointerUp = (e: PointerEvent) => {
    const s = swipe.current;
    if (!s) return;
    const dy = e.clientY - s.y;
    if (s.drag) { s.done = true; endDrag(dy > 56); return; }
    if (Math.abs(dy) > 36) { s.done = true; if (dy > 0 !== spread) toggle(dy > 0); }
  };
  const onPointerCancel = () => { if (swipe.current?.drag) endDrag(false); swipe.current = null; };
  const onClickCapture = (e: MouseEvent) => { if (swipe.current?.done) { e.stopPropagation(); e.preventDefault(); } swipe.current = null; };
  useEffect(() => {
    if (!spread) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') toggle(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div ref={box} className={spread ? 'n-wallet open' : 'n-wallet'} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerUp} onPointerCancel={onPointerCancel} onClickCapture={onClickCapture}>
      {spread ? (<>
        <button type="button" className="n-circ glass n-wclose" aria-label={t('Złóż karty')} autoFocus={kbd.current} onClick={() => toggle(false)}><Icon name="close" /></button>
        {rest.map((i) => (
          <button key={i.d.id} type="button" className="n-card n-wcard" data-kind={i.d.kind} style={vt(i)}
            aria-label={`${i.title}, ${i.status}`} onClick={() => pick(i)}>
            <WalletFace item={i} />
          </button>
        ))}
      </>) : rest.length ? (
        <button type="button" className="n-wmore" aria-expanded={false} onClick={(e) => toggle(true, e)}
          aria-label={t('Pokaż wszystkie karty: {n}', { n: items.length })}>
          {/* Wszystkie karty leżą pod wybraną; dalsze kryją się dokładnie pod drugim paskiem, więc przy składaniu żadna nie znika. */}
          {rest.map((i, k) => {
            const depth = rest.length - k;
            return <i key={i.d.id} className={depth > 2 ? 'n-card n-wsliver deep' : 'n-card n-wsliver'} data-kind={i.d.kind}
              style={{ ...vt(i, `wd${Math.min(depth, 3)}`), '--k': Math.min(depth, 2), '--f': k / rest.length } as CSSProperties}><WalletFace item={i} /></i>;
          })}
        </button>
      ) : null}
      {/* Jak w Portfelu: w złożonym stosie pierwsze dotknięcie karty rozkłada stos, w rozłożonym otwiera dokument. */}
      <button type="button" className="n-card n-wcard n-wfront" data-kind={front.d.kind} style={vt(front, 'wtop')}
        aria-expanded={rest.length && !spread ? false : undefined} onClick={(e) => (spread || !rest.length ? open(front) : toggle(true, e))}>
        <WalletFace item={front} />
      </button>
    </div>
  );
}

/** Wiersz listy: miniatura karty (ze zdjęciem osoby, jak prawdziwa karta), nazwa, czyj i stan z ikoną. */
function Row({ i, open }: { i: Item; open: (i: Item) => void }) {
  const { persona } = useApp();
  return (
    <button type="button" className="n-r" onClick={() => open(i)}>
      <span className="n-card n-mini" data-kind={i.d.kind}><Icon name={DOC_ICON[i.d.kind]} />{i.vehicle ? null : <Avatar initials={persona.initials} photo={persona.photo} />}</span>
      <span className="tx"><b>{i.title}</b><small>{i.sub}</small><Status item={i} /></span>
      <span className="n-chev"><Icon name="chev" /></span>
    </button>
  );
}

/** Lista ze statusem: najpierw „Wymaga uwagi” (w żółtej ramce), potem reszta; bez spraw do zrobienia jedna grupa bez nagłówków. */
function List({ items, open }: { items: Item[]; open: (i: Item) => void }) {
  const t = useT();
  const attn = items.filter((i) => i.tone !== 'ok');
  const rest = items.filter((i) => i.tone === 'ok');
  const rows = (list: Item[]) => list.map((i) => <Row key={i.d.id} i={i} open={open} />);
  if (!attn.length) return <Group className="n-dlist">{rows(rest)}</Group>;
  return (
    <>
      <Group label={t('Wymaga uwagi')} className="n-dlist attn">{rows(attn)}</Group>
      {rest.length ? <Group label={t('Ważne')} className="n-dlist">{rows(rest)}</Group> : null}
    </>
  );
}

/** Siatka 2×2: kolorowy kafel z treścią w środku, jak kafle urządzeń: ikona w kółku (i znak ostrzeżenia) u góry, nazwa i stan na dole. */
function Grid({ items, open }: { items: Item[]; open: (i: Item) => void }) {
  return (
    <div className="n-dgrid">
      {items.map((i) => (
        <button key={i.d.id} type="button" className="n-card n-gtile" data-kind={i.d.kind} onClick={() => open(i)}>
          <span className="n-gtop">
            <span className="n-gic"><Icon name={DOC_ICON[i.d.kind]} /></span>
            {i.tone === 'ok' ? null : <span className="n-wflag"><Icon name="alert" /></span>}
          </span>
          <span className="n-gtx">
            <b>{i.title}</b>{i.vehicle ? <small>{i.sub}</small> : null}
            <span className="n-gst"><Icon name={i.tone === 'ok' ? 'check' : 'alert'} />{i.status}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export function DocsLayouts({ layout, groups }: { layout: Exclude<DocLayout, 'karuzela'>; groups: DocumentDef[][] }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const items = groups.map((g) => itemOf(g, persona, now, t));
  // Kilka aut: arkusz z kartą każdego auta; jeden dokument: od razu jego ekran.
  const open = (i: Item) => (i.group.length > 1 ? nav.sheet({ name: 'cars' }) : nav.push({ name: 'document', documentId: i.d.id }));
  const name = DOC_LAYOUTS.find((l) => l.id === layout)!.title;
  return (
    <div className={`n-docs ${layout}`}>
      {layout === 'stos' ? <Wallet items={items} open={open} /> : layout === 'lista' ? <List items={items} open={open} /> : <Grid items={items} open={open} />}
      <div className="n-grp">
        <button type="button" className="n-r" onClick={() => nav.sheet({ name: 'docOrder' })}>
          <span className="n-ic blue"><Icon name="tune" /></span>
          <span className="tx"><b>{t('Dostosuj widok')}</b><small>{t('Układ: {name}', { name: t(name) })}</small></span>
          <span className="n-chev"><Icon name="chev" /></span>
        </button>
      </div>
      <button type="button" className="n-tail-add" onClick={() => nav.sheet({ name: 'addDoc' })}>
        <span className="n-ic blue"><Icon name="docAdd" /></span><b>{t('Dodaj dokument')}</b>
      </button>
    </div>
  );
}
