import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent } from 'react';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useApp } from '../state/AppProvider';
import { useQrForKiosk } from '../state/kiosk';
import { Avatar } from '../ui/Avatar';
import { DOC_ICON, DocCard } from '../ui/DocCard';
import { Plate, isPlate } from '../ui/Plate';
import { Icon } from '../ui/Icon';
import { animates } from '../ui/Sheet';
import { SampleCode } from '../ui/SampleCode';
import { localScale } from '../ui/SwipeRow';
import { relativeDue } from '../lib/dates';
import { CARD_FIELDS, CardUse, cardIdentity, docGroups, orderedDocs, statusText, vehicleDates } from './docParts';
import { TopBar } from './TopBar';
import { DocsLayouts } from './DocsLayouts';
import { useNav } from './useNav';

const VALID_S = 180;
/** Ostatni slajd karuzeli (dodanie dokumentu i kolejność kart, jak w Diia); stoi w miejscu karty o tym id. */
const END = 'koniec';

/** Tył karty: kod QR do okazania, ważny 3 minuty; po tym czasie sam się odnawia. */
function CardCode({ seed, title, onBack }: { seed: number; title: string; onBack: () => void }) {
  const t = useT();
  const [round, setRound] = useState(0);
  const [left, setLeft] = useState(VALID_S);
  useEffect(() => {
    const id = window.setInterval(() => setLeft((s) => {
      if (s > 1) return s - 1;
      setRound((n) => n + 1);
      return VALID_S;
    }), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <>
      <p className="n-cqr-title">{title}</p>
      <div className="n-cqr-code"><SampleCode seed={seed + round} label={t('Kod QR do weryfikacji')} /></div>
      <p className="n-cqr-time">{t('Kod ważny jeszcze')} <span role="timer" aria-live="off">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span></p>
      <button type="button" className="n-cqr-back" autoFocus onClick={onBack}>{t('Wróć do dokumentu')}</button>
    </>
  );
}

export function DocumentsScreen() {
  const { persona, personaState, now, state: { settings, nav: { sheet, stack } } } = useApp();
  const nav = useNav();
  const t = useT();
  const groups = docGroups(orderedDocs(persona.documents, personaState.docOrder));
  const docs = groups.map((g) => g[0]!);
  const slides = [...docs.map((d) => d.id), END];
  const [frontId, setFrontId] = useState(docs[0]?.id);
  // Odwrócona karta: przód z danymi albo tył z kodem QR; zmiana karty zawsze wraca na przód.
  const [flip, setFlip] = useState<{ id: string; on: boolean } | null>(null);
  const front = frontId === END ? undefined : docs.find((d) => d.id === frontId) ?? docs[0];
  const frontSlide = front?.id ?? END;
  const showingCode = settings.docLayout === 'karuzela' && flip?.on === true && flip.id === frontSlide;
  useQrForKiosk(showingCode && !sheet && stack.length === 0);
  // Po zmianie kolejności karuzela wraca na pierwszą kartę (inaczej stałaby na innej karcie niż ta „na wierzchu”).
  const orderKey = docs.map((d) => d.id).join();
  const lastOrder = useRef(orderKey);
  useEffect(() => {
    if (lastOrder.current === orderKey) return;
    lastOrder.current = orderKey;
    setFrontId(docs[0]?.id);
    setFlip(null);
    if (rail.current) rail.current.scrollLeft = 0;
  });
  const fresh = t('Aktualne dziś, {time} · sprawdzone w rejestrze', { time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}` });
  const rail = useRef<HTMLDivElement>(null);
  // Karta wybrana dotknięciem albo puszczeniem myszy: karuzela do niej dojeżdża i do tego czasu nie słucha przewijania.
  const target = useRef<string | null>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const nearest = () => {
    const box = rail.current!;
    const mid = box.scrollLeft + box.clientWidth / 2;
    return Array.from(box.querySelectorAll<HTMLElement>(':scope > [data-doc]'))
      .reduce((a, c) => (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid) ? c : a)).dataset.doc!;
  };
  const show = (id: string) => { if (id !== frontId) { setFrontId(id); setFlip(null); } };
  const turn = (id: string) => setFlip((f) => ({ id, on: !(f?.id === id && f.on) }));
  // Głębia: karta gaśnie i maleje płynnie z odległością od środka (--d: 0 pośrodku, 1 o całą kartę dalej), więc idzie za palcem.
  const paint = () => {
    const box = rail.current!;
    const mid = box.scrollLeft + box.clientWidth / 2;
    box.querySelectorAll<HTMLElement>(':scope > [data-doc]').forEach((c) => c.style.setProperty('--d', String(Math.min(1, Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth))));
  };
  // Dojazd do karty robimy sami (ease-out, 380 ms) z miejsca, w którym karuzela akurat stoi; przyciąganie wraca dopiero na końcu,
  // inaczej przeglądarka przeskakuje do najbliższej karty w jednej klatce.
  const goTo = (id: string) => {
    const box = rail.current;
    const el = box?.querySelector<HTMLElement>(`[data-doc="${id}"]`);
    target.current = id;
    show(id);
    if (!box || !el) return;
    const from = box.scrollLeft;
    const to = Math.max(0, Math.min(box.scrollWidth - box.clientWidth, el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2));
    const dur = animates() ? 380 : 0;
    const t0 = performance.now();
    box.classList.add('free');
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      box.scrollLeft = from + (to - from) * (1 - (1 - k) ** 3);
      if (k < 1 && target.current === id) { requestAnimationFrame(step); return; }
      if (target.current === id) { target.current = null; box.classList.remove('free'); }
    };
    requestAnimationFrame(step);
  };

  // Przewijanie palcem: „na wierzchu” jest od razu karta najbliżej środka (kropki i skróty idą za palcem).
  function onScroll() {
    paint();
    if (drag.current?.moved || target.current) return;
    show(nearest());
  }

  // Mysz nie przewija jak palec, więc przeciągnięcie robimy sami; po nim puszczenie nie jest kliknięciem w kartę.
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.x) < 6) return;
    if (!d.moved) { d.moved = true; target.current = null; e.currentTarget.classList.add('free', 'drag'); e.currentTarget.setPointerCapture(e.pointerId); }
    e.currentTarget.scrollLeft = d.left - (e.clientX - d.x) * localScale(e.currentTarget);
  }
  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d?.moved) { drag.current = null; return; }
    // Krótkie pociągnięcie też zmienia kartę: liczy się kierunek, nie tylko to, która jest bliżej środka.
    const dx = e.clientX - d.x;
    const at = slides.indexOf(frontSlide);
    const next = Math.abs(dx) > 40 ? slides[Math.min(slides.length - 1, Math.max(0, at + (dx < 0 ? 1 : -1)))]! : nearest();
    e.currentTarget.classList.remove('drag');
    // Kliknięcie przychodzi zaraz po puszczeniu; `moved` gasimy dopiero po nim.
    window.setTimeout(() => { drag.current = null; }, 0);
    goTo(next);
  }
  const swallowClick = (e: MouseEvent<HTMLDivElement>) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault(); } };

  if (!docs.length) return null;
  if (settings.docLayout !== 'karuzela') {
    return (
      <div className="screen documents">
        <TopBar title={t('Dokumenty')} />
        <DocsLayouts layout={settings.docLayout} groups={groups} />
      </div>
    );
  }
  return (
    <div className="screen documents">
      <TopBar title={t('Dokumenty')} />
      <div className="n-stack" ref={rail} onScroll={onScroll}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onClickCapture={swallowClick}>
        {groups.map((group) => {
          const d = group[0]!;
          const who = cardIdentity(d, persona, t);
          const vehicle = d.kind === 'pojazd';
          const many = group.length > 1;
          const worst = group.find((x) => x.status.tone !== 'ok') ?? d;
          const status = statusText(worst, now, t);
          const family = d.kind === 'kdr';
          const title = vehicle ? t('Moje pojazdy') : t(d.title);
          const rows = (CARD_FIELDS[d.kind] ?? []).map((label) => d.fields.find((f) => f.label === label)).filter((f) => f !== undefined);
          const menu = (
            <button type="button" className="n-cmenu" aria-label={t('Więcej: {title}', { title })}
              onClick={() => nav.sheet({ name: 'docMenu', documentId: d.id })}>
              <Icon name="dots" />
            </button>
          );
          return (
            <DocCard key={d.id} doc={d} title={title} front={d.id === front?.id} statusText={status}
              flipped={flip?.id === d.id ? flip.on : undefined}
              back={vehicle ? undefined : (
                <CardCode title={title} onBack={() => turn(d.id)}
                  seed={Number(d.fields.map((f) => f.value).join('').replace(/\D/g, '').slice(-9)) || 1} />
              )}
              onSelect={() => goTo(d.id)}
              onHold={many ? undefined : () => nav.push({ name: 'document', documentId: d.id })}
              // Dotknięcie karty odwraca ją na kod QR (pojazd nie ma kodu, więc otwiera szczegóły).
              onOpen={many ? undefined : () => (vehicle ? nav.push({ name: 'document', documentId: d.id }) : turn(d.id))}>
              {/* Hologram z orłem w rogu, jak na dokumencie; karta pojazdów go nie ma. */}
              {vehicle ? null : <span className="n-holo" aria-hidden="true" />}
              {many ? (
                // Kilka aut: lista (do trzech wierszy, reszta pod „Wszystkie pojazdy” w stopce), każdy wiersz otwiera swój pojazd.
                <ul className={group.length > 2 ? 'n-cars tight' : 'n-cars'}>
                  {group.slice(0, 3).map((v) => {
                    const car = cardIdentity(v, persona, t);
                    return (
                      <li key={v.id}>
                        <button type="button" onClick={() => nav.push({ name: 'document', documentId: v.id })}>
                          <Avatar initials={t(v.title).slice(0, 1)} photo={v.photo} car />
                          <span>
                            <b>{car.name}</b>
                            <span className="n-cars-meta">
                              {isPlate(car.sub) ? <Plate value={car.sub} /> : <small>{car.sub}</small>}
                              {/* Tylko termin, który wymaga uwagi; pozostałe daty są na ekranie pojazdu. */}
                              {vehicleDates(v, now).filter((x) => x.tone !== 'ok').map((x) => (
                                <em key={x.field} className="n-cars-due">{t(x.text, { date: x.date })}<span className="sr-only">, {relativeDue(x.days, t.lang)}</span></em>
                              ))}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (<>
                <div className="n-cid">
                  {vehicle ? <Avatar initials={t(d.title).slice(0, 1)} photo={d.photo} car /> : <Avatar initials={persona.initials} photo={persona.photo} />}
                  <span>
                    {vehicle ? <b>{who.name}</b> : null}
                    {rows.length ? rows.map((f) => <small key={f.label} className="n-cfield">{t(f.label)} <span lang="pl">{fillTemplate(f.value, now)}</span></small>)
                      : who.sub ? (isPlate(who.sub) ? <Plate value={who.sub} /> : <small>{who.sub}</small>) : null}
                    {family ? <small className="n-cfield">{status}</small> : null}
                  </span>
                </div>
                <CardUse doc={d} persona={persona} now={now} />
              </>)}
              <p className="n-fresh" data-fresh>
                <span><b>{fresh}</b><b aria-hidden="true">{fresh}</b></span>
              </p>
              <div className="n-cfoot">
                {group.length > 3 ? (
                  <button type="button" className="n-cars-all" onClick={() => nav.sheet({ name: 'docMenu', documentId: d.id })}>
                    {t('Wszystkie pojazdy ({n})', { n: group.length })}
                  </button>
                ) : vehicle ? <span /> : <b className="n-cwho">{who.name}</b>}
                {menu}
              </div>
            </DocCard>
          );
        })}
        <div className={frontSlide === END ? 'n-tail front' : 'n-tail back'} data-doc={END} onClick={() => goTo(END)}>
          {docs.length > 1 ? (
            // Wachlarz twoich kart w obecnej kolejności; dotknięcie otwiera zmianę kolejności.
            <button type="button" className="n-tail-order" onClick={() => nav.sheet({ name: 'docOrder' })}>
              <span className="n-tail-fan" aria-hidden="true">
                {docs.map((x, i) => (
                  <i key={x.id} data-kind={x.kind} style={{ background: `var(--doc-${x.kind})`, '--o': i - (docs.length - 1) / 2 } as CSSProperties}>
                    <Icon name={DOC_ICON[x.kind]} />
                  </i>
                ))}
              </span>
              <span className="n-tail-row">
                <span><b>{t('Twoje karty: {n}', { n: docs.length })}</b> <small>{t('Ułóż je w swojej kolejności')}</small></span>
                <span className="n-chev"><Icon name="chev" /></span>
              </span>
            </button>
          ) : null}
          <button type="button" className="n-tail-add" onClick={() => nav.sheet({ name: 'addDoc' })}>
            <Icon name="plus" /><b>{t('Dodaj dokument')}</b>
          </button>
        </div>
      </div>
      <div className="n-dots" aria-hidden="true">{slides.map((id) => <i key={id} className={id === frontSlide ? 'on' : undefined} />)}</div>
    </div>
  );
}
