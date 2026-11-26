import { useEffect, useRef, useState } from 'react';
import { CASES } from '../domain/cases';
import { heroAgentLine } from '../assistant/guide';
import { currentStage, dueTone, heroAction, needsDecision, stageLabel } from '../domain/caseSelectors';
import type { CaseState, TodayItem } from '../domain/types';
import { addDays, countdown, formatLong, formatShort, monthShort, relativeDue, relativeSince } from '../lib/dates';
import { formatPLN } from '../lib/text';
import { fillTemplate } from '../lib/template';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { EXIT_MS } from '../ui/Sheet';
import { AGENT_LABEL, SELF_LABEL } from './caseEntry';
import { Row, toneClass } from '../ui/Row';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

const HERO_LABEL = { reply: 'Do odpowiedzi', application: 'Do złożenia', payment: 'Do zapłaty' } as const;
/** Po wysłaniu; przed nim karta ma przyciski z `caseEntry`. */
const ACTION_LABEL = { check: 'Sprawdź status', details: 'Zobacz szczegóły' } as const;

function statusLine(s: CaseState, t: T): string | null {
  if (s.status === 'notSent') return t('Nie wysłano. Możesz wysłać ponownie.');
  if (s.status === 'unknown') return t('Nie wiemy, czy dotarło.');
  return null;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function HeroTile({ caseId }: { caseId: string }) {
  const { now } = useApp();
  const { def, state, send } = useCase(caseId);
  const nav = useNav();
  const tr = useT();
  const action = heroAction(def, state);
  if (!action) return null;

  const t = (s: string) => fillTemplate(tr(s), now, tr.lang);
  const stage = def.stages[currentStage(def, state)]!;
  const sentDate = state.sentAt ? new Date(state.sentAt) : now;
  const details = action === 'details';
  const label = statusLine(state, tr) ?? tr(details ? 'Wysłano' : HERO_LABEL[def.kind]);
  // Jedna linijka: z lewej ile zostało (po wysłaniu: etap), z prawej data.
  const dueMain = details ? tr(stageLabel(stage, 'now')) : capitalize(relativeDue(def.deadlineInDays, tr.lang));
  const dueDate = details ? tr('do {date}', { date: formatShort(addDays(sentDate, 30), tr.lang) }) : formatShort(addDays(now, def.deadlineInDays), tr.lang);
  const tone = details ? undefined : dueTone(def.deadlineInDays);

  const guided = action === 'start' || action === 'resume';
  const agentLine = heroAgentLine(def, state, tr.lang);
  const onAction = () => {
    if (action === 'start') send({ type: 'start', at: now.toISOString() });
    nav.push(action === 'details' ? { name: 'case', caseId } : { name: 'flow', caseId });
  };

  // Kolorowa góra: czego chce urząd i ile asystent już ma (paski). Dół: termin i przyciski, bez chowania w „Szczegółach”.
  const answered = def.steps.filter((st) => state.answers[st.id]).length;
  // Pasek: dane z rejestrów, każde pytanie, wysłanie. Pierwszy zawsze gotowy, bo asystent zaczyna z danymi.
  const segments = [true, ...def.steps.map((_, i) => i < answered), false];
  return (
    <section className="n-hero" aria-label={tr('Sprawa do załatwienia')}>
      <div className="n-htop">
        <p className="n-hlabel">{label}</p>
        <button type="button" className="n-ht" onClick={() => nav.push({ name: 'case', caseId })}>{t(def.title)}</button>
        <p className="n-hfrom">{def.authority}</p>
        {guided && agentLine ? (
          <div className="n-hagent">
            <span className="n-hsteps" aria-hidden="true">{segments.map((on, i) => <i key={i} className={on ? 'on' : undefined} />)}</span>
            <p><Icon name="spark" />{agentLine}</p>
          </div>
        ) : null}
      </div>
      <div className="n-hfoot">
        <p className="n-hdue">
          <b className={toneClass(tone)}>{dueMain}</b>
          <small>{dueDate}</small>
        </p>
        {guided ? (
          <div className="n-hacts">
            <button type="button" className="n-btn n-hai" onClick={() => nav.push({ name: 'assistant', start: caseId })}>
              <Icon name="spark" /><span>{tr(AGENT_LABEL[action])}</span>
            </button>
            <button type="button" className="n-hself" onClick={onAction}>{tr(SELF_LABEL[action])}</button>
          </div>
        ) : <Button variant="tint" onClick={onAction}>{tr(ACTION_LABEL[action as keyof typeof ACTION_LABEL])}</Button>}
      </div>
    </section>
  );
}

function itemSubtitle(item: TodayItem, now: Date, t: T): string {
  const lead = item.amount !== undefined ? formatPLN(item.amount) : fillTemplate(t(item.subtitle), now, t.lang);
  return item.dueInDays !== undefined ? `${lead}, ${countdown(item.dueInDays, t.lang)}` : lead;
}

/** Najbliższy termin, gdy nic nie czeka na decyzję: jedna duża karta, na którą pada wzrok. */
function NextDue({ item, onOpen }: { item: TodayItem; onOpen: () => void }) {
  const { now } = useApp();
  const t = useT();
  const days = item.dueInDays!;
  const lead = item.amount !== undefined ? formatPLN(item.amount) : fillTemplate(t(item.subtitle), now, t.lang);
  return (
    <button type="button" className="n-next" onClick={onOpen}>
      <small>{t('Najbliższy termin')}</small>
      <b className={toneClass(dueTone(days))}>{countdown(days, t.lang)}</b>
      <span className="n-next-t">{fillTemplate(t(item.title), now, t.lang)}</span>
      <span className="n-next-s">{lead}, {formatLong(addDays(now, days), t.lang)}</span>
      <span className="n-chev"><Icon name="chev" /></span>
    </button>
  );
}

const SWIPE_HIDE = 96;
const COLLAPSE_MS = 240;

/**
 * Wiersz terminu: dotknięcie otwiera szczegóły, przycisk z prawej robi najczęstszą rzecz od razu (zapłać, pokaż auto),
 * a przesunięcie w lewo chowa przypomnienie (z „Cofnij” na dole). Bez gestu to samo daje „Nie przypominaj o tym” w szczegółach.
 */
function TodayRow({ item, last, onHide }: { item: TodayItem; last: boolean; onHide: () => void }) {
  const { now } = useApp();
  const nav = useNav();
  const t = useT();
  const [dx, setDx] = useState(0);
  const [gone, setGone] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; on: boolean } | null>(null);
  const moved = useRef(false);
  const act = item.action;
  const run = () => {
    if (!act) return;
    if ('ask' in act) nav.push({ name: 'assistant', ask: t(act.ask) });
    else if ('document' in act) nav.push({ name: 'document', documentId: act.document });
    else nav.push({ name: 'service', serviceId: act.service });
  };
  const end = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    if (dx <= -SWIPE_HIDE) { setGone(true); setTimeout(collapse, EXIT_MS); } else setDx(0);
  };
  // Po zjeździe wiersz (a gdy był ostatni, cała sekcja z nagłówkiem) zwija się do zera, więc to, co niżej, podjeżdża płynnie.
  const collapse = () => {
    const el = last ? ref.current?.closest<HTMLElement>('.n-grp-wrap') : ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { onHide(); return; }
    el.style.height = `${el.offsetHeight}px`;
    el.classList.add('n-collapse');
    void el.offsetHeight;
    el.style.height = '0px';
    setTimeout(onHide, COLLAPSE_MS);
  };
  return (
    <div ref={ref} className={gone ? 'n-swipe out' : 'n-swipe'}>
      <span className="n-swipe-bg" aria-hidden="true" style={{ opacity: Math.min(1, -dx / SWIPE_HIDE) }}>
        <Icon name="close" />{t('Nie przypominaj')}
      </span>
      <div className={drag.current?.on ? 'n-swipe-fg drag' : 'n-swipe-fg'} style={dx ? { transform: `translateX(${dx}px)` } : undefined}
        onPointerDown={(e) => { if (e.button === 0) { drag.current = { x: e.clientX, y: e.clientY, on: false }; moved.current = false; } }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const x = e.clientX - d.x;
          if (!d.on) {
            if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(e.clientY - d.y)) return;
            d.on = moved.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          setDx(Math.min(0, x));
        }}
        onPointerUp={end} onPointerCancel={end}
        // Po przesunięciu puszczenie palca nie jest kliknięciem.
        onClickCapture={(e) => { if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false; } }}>
        <Row
          icon={{ name: item.icon, tint: item.tint }}
          title={fillTemplate(t(item.title), now, t.lang)}
          subtitle={itemSubtitle(item, now, t)}
          cal={itemCal(item, now, t)}
          tone={item.dueInDays !== undefined ? dueTone(item.dueInDays) : undefined}
          onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
        />
        {act ? <button type="button" className="n-ract" onClick={run}>{t(act.label)}</button> : null}
      </div>
    </div>
  );
}

function itemCal(item: TodayItem, now: Date, t: T) {
  if (item.dueInDays === undefined) return undefined;
  const d = addDays(now, item.dueInDays);
  return { day: d.getDate(), month: monthShort(d, t.lang), label: formatLong(d, t.lang) };
}

export function TodayScreen() {
  const { persona, personaState, now, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const tt = (s: string) => fillTemplate(t(s), now, t.lang);
  const def = CASES[persona.heroCaseId]!;
  const caseState = personaState.cases[def.id];
  const decide = caseState ? needsDecision(def, caseState) : true;
  // Zapłacone przez asystenta znikają tak jak schowane.
  const visible = persona.today.filter((i) => !personaState.hiddenItems.includes(i.id) && !personaState.paid.includes(i.id));
  const upcoming = visible
    .filter((i) => i.section === 'upcoming')
    .sort((a, b) => (a.dueInDays ?? Infinity) - (b.dueInDays ?? Infinity));
  const background = visible.filter((i) => i.section === 'background');
  // Bez sprawy do decyzji najbliższy termin wychodzi przed listę; przy sprawie bohaterem jest kafel sprawy.
  const nextDue = !decide && upcoming[0]?.dueInDays !== undefined ? upcoming[0] : undefined;
  const later = nextDue ? upcoming.slice(1) : upcoming;
  const upcomingLabel = nextDue ? 'Później' : later.length === 1 ? 'Najbliższy termin' : 'Najbliższe terminy';
  // Stan w tle: pulsująca kropka, gdy urząd jeszcze działa; ptaszek, gdy już załatwione.
  const status = (text: string, done?: boolean) => <><i className={done ? 'n-st done' : 'n-st'} aria-hidden="true" />{text}</>;
  const showCaseInBackground = !decide && caseState;
  // Ostatnio schowane przypomnienie: pasek z „Cofnij” na 5 s.
  const [undo, setUndo] = useState<{ id: string; leaving?: boolean } | null>(null);
  useEffect(() => {
    if (!undo || undo.leaving) return;
    const timer = setTimeout(() => setUndo((u) => u && { ...u, leaving: true }), 5000);
    return () => clearTimeout(timer);
  }, [undo]);
  useEffect(() => {
    if (!undo?.leaving) return;
    const timer = setTimeout(() => setUndo(null), EXIT_MS);
    return () => clearTimeout(timer);
  }, [undo]);
  const hide = (id: string) => { dispatch({ type: 'hideItem', itemId: id }); setUndo({ id }); };

  return (
    <div className="screen today">
      <TopBar title={t('Dziś')} />
      {decide ? <HeroTile caseId={def.id} /> : null}
      {nextDue ? <NextDue item={nextDue} onOpen={() => nav.sheet({ name: 'sources', itemId: nextDue.id })} /> : null}

      {later.length > 0 ? (
        <Group label={t(upcomingLabel)}>
          {later.map((item) => <TodayRow key={item.id} item={item} last={later.length === 1} onHide={() => hide(item.id)} />)}
        </Group>
      ) : null}

      {showCaseInBackground || background.length > 0 ? (
        <Group label={t('Nie musisz nic robić')} quiet>
          {showCaseInBackground ? (() => {
            const stage = def.stages[currentStage(def, caseState)]!;
            return (
              <Row
                icon={{ name: 'send', tint: 'blue' }}
                title={tt(def.title)}
                subtitle={status(stage.note ? `${t(stageLabel(stage, 'now'))}, ${t(stage.note)}` : t(stageLabel(stage, 'now')))}
                chevron
                onClick={() => nav.push({ name: 'case', caseId: def.id })}
              />
            );
          })() : null}
          {background.map((item) => (
            <Row
              key={item.id}
              icon={{ name: item.icon, tint: item.tint }}
              title={tt(item.title)}
              subtitle={status(tt(item.subtitle), item.done)}
              trailing={item.agoDays !== undefined ? relativeSince(item.agoDays, t.lang) : undefined}
              onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
            />
          ))}
        </Group>
      ) : null}

      {undo ? (
        <div className={undo.leaving ? 'chat-undo today-undo out' : 'chat-undo today-undo'} role="status">
          <span>{t('Nie przypomnimy o tym.')}</span>
          <button type="button" onClick={() => { dispatch({ type: 'unhideItem', itemId: undo.id }); setUndo(null); }}>{t('Cofnij')}</button>
        </div>
      ) : null}
    </div>
  );
}
