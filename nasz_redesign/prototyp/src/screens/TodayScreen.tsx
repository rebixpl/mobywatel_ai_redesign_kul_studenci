import { CASES } from '../domain/cases';
import { useEffect, useId, useRef, useState } from 'react';
import { heroQuestions } from '../assistant/guide';
import { currentStage, dueTone, heroAction, needsDecision, stageLabel, stageStates } from '../domain/caseSelectors';
import type { CaseDef, CaseState, IconName, TodayItem } from '../domain/types';
import { addDays, countdown, formatLong, formatShort, monthShort, relativeDue, relativeSince } from '../lib/dates';
import { formatPLN } from '../lib/text';
import { fillTemplate } from '../lib/template';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { SwipeRow, useUndo } from '../ui/SwipeRow';
import { AGENT_LABEL, SELF_LABEL } from './caseEntry';
import { Row, toneClass } from '../ui/Row';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

const HERO_LABEL = { reply: 'Do odpowiedzi', application: 'Do złożenia', payment: 'Do zapłaty' } as const;
const HERO_ICON: Record<CaseDef['kind'], IconName> = { reply: 'mail', application: 'doc', payment: 'pay' };

/** Blady rysunek w rogu karty: kształt mówi, jaka to sprawa (pismo, wniosek, płatność); kolor zostaje ten sam. */
function HeroMotif({ kind }: { kind: CaseDef['kind'] }) {
  return (
    <svg className="n-hmotif" viewBox="0 0 150 110" aria-hidden="true">
      {kind === 'reply' ? <><rect x="5" y="5" width="140" height="100" rx="14" /><path d="M12 14l63 48 63-48" /></>
        : kind === 'application' ? <><path d="M30 5h66l34 34v66H30z" /><path d="M96 5v34h34M48 58h62M48 76h62M48 94h40" /></>
          : <><rect x="5" y="14" width="120" height="80" rx="12" /><path d="M5 38h120M22 70h34" /><circle cx="118" cy="82" r="26" /><path d="M118 70v24M110 76h12a5 5 0 010 10h-8" /></>}
    </svg>
  );
}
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
  const [open, setOpen] = useState(false);
  const listId = useId();
  const path = useRef<HTMLOListElement>(null);
  // Nazwy etapów, które się nie mieszczą (wąski telefon, duży tekst, długie słowa): widać wtedy tylko nazwę bieżącego.
  useEffect(() => {
    const ol = path.current;
    if (!ol || typeof ResizeObserver === 'undefined') return;
    const fit = () => {
      ol.classList.remove('tight');
      ol.classList.toggle('tight', [...ol.querySelectorAll('span')].some((sp) => sp.scrollWidth > sp.clientWidth + 1));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(ol);
    return () => ro.disconnect();
  }, [action]);
  if (!action) return null;

  const t = (s: string) => fillTemplate(tr(s), now, tr.lang);
  const stage = def.stages[currentStage(def, state)]!;
  const sentDate = state.sentAt ? new Date(state.sentAt) : now;
  const details = action === 'details';
  const label = state.status === 'delivered' ? tr(def.deliveredLabel) : statusLine(state, tr) ?? tr(details ? 'Wysłano' : HERO_LABEL[def.kind]);
  // Jedna linijka: z lewej ile zostało (po wysłaniu: etap), z prawej data.
  const dueMain = details ? tr(stageLabel(stage, 'now')) : capitalize(relativeDue(def.deadlineInDays, tr.lang));
  const dueDate = details ? tr('do {date}', { date: formatShort(addDays(sentDate, 30), tr.lang) }) : formatShort(addDays(now, def.deadlineInDays), tr.lang);
  const tone = details ? undefined : dueTone(def.deadlineInDays);

  const guided = action === 'start' || action === 'resume';
  const questions = guided ? heroQuestions(def, state, tr.lang) : null;
  const onAction = () => {
    // Sprawa z ekranem powitalnym zaczyna się dopiero po „Rozpocznij” w przebiegu.
    if (action === 'start' && !def.intro) send({ type: 'start', at: now.toISOString() });
    nav.push(action === 'details' ? { name: 'case', caseId } : { name: 'flow', caseId });
  };
  const stages = stageStates(def, state);

  // Kolorowa góra: czego chce urząd, co asystent już ma (kafelki otwierają źródło) i ile zostało pytań (rozwijana lista).
  // Po wysłaniu zamiast pytań etapy sprawy. Dół: termin i przyciski.
  return (
    <section className={`n-hero kind-${def.kind}`} aria-label={tr('Sprawa do załatwienia')}>
      <div className="n-htop">
        <HeroMotif kind={def.kind} />
        <p className="n-hlabel"><Icon name={HERO_ICON[def.kind]} />{label}</p>
        <button type="button" className="n-ht" onClick={() => nav.push({ name: 'case', caseId })}>{t(def.title)}</button>
        <p className="n-hfrom">{def.authority}</p>
        {questions ? (<>
          <div className="n-hhave" role="group" aria-label={tr('Asystent ma już')}>
            {def.sources.map((src) => (
              <button key={src.label} type="button" className="n-hchip" aria-label={t(src.label)}
                onClick={() => (src.link ? nav.openSource(src.link, { name: 'caseSources', caseId }) : nav.sheet({ name: 'caseSources', caseId }))}>
                <span className="k"><Icon name="check" /></span>{t(src.short ?? src.label)}
              </button>
            ))}
          </div>
          <button type="button" className="n-hq" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)}>
            <span className="n-hdots" aria-hidden="true">
              {def.steps.map((st, i) => (state.answers[st.id] ? <i key={st.id} className="on"><Icon name="check" /></i> : <i key={st.id}>{i + 1}</i>))}
            </span>
            <span className="n-hq-t">{questions}</span>
            <Icon name="chev" />
          </button>
          <div className={open ? 'n-hlist open' : 'n-hlist'} id={listId}>
            <ol lang="pl">
              {def.steps.map((st) => <li key={st.id} className={state.answers[st.id] ? 'done' : undefined}>{t(st.previewQuestion ?? st.question)}</li>)}
            </ol>
          </div>
        </>) : !guided ? (
          <ol ref={path} className="n-hpath" aria-label={tr('Etapy sprawy')}>
            {def.stages.map((st, i) => (
              <li key={st.id} className={stages[i]} aria-current={stages[i] === 'now' ? 'step' : undefined}>
                <i>{stages[i] === 'done' ? <Icon name="check" /> : null}</i><span>{tr(st.short)}</span>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
      <div className="n-hfoot">
        <p className="n-hdue">
          <b className={toneClass(tone)}>{dueMain}</b>
          {state.status !== 'delivered' && <small>{dueDate}</small>}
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

/**
 * Wiersz terminu: dotknięcie otwiera szczegóły, przycisk z prawej robi najczęstszą rzecz od razu (zapłać, pokaż auto),
 * a przesunięcie w lewo chowa przypomnienie (z „Cofnij” na dole). Bez gestu to samo daje „Nie przypominaj o tym” w szczegółach.
 */
function TodayRow({ item, last, onHide }: { item: TodayItem; last: boolean; onHide: () => void }) {
  const { now } = useApp();
  const nav = useNav();
  const t = useT();
  const act = item.action;
  const run = () => {
    if (!act) return;
    if ('ask' in act) nav.push({ name: 'assistant', ask: t(act.ask) });
    else if ('document' in act) nav.push({ name: 'document', documentId: act.document });
    else nav.push({ name: 'service', serviceId: act.service });
  };
  return (
    <SwipeRow id={item.id} label={t('Nie przypominaj')} icon="close" last={last} onDone={onHide}>
        <Row
          icon={{ name: item.icon, tint: item.tint }}
          title={fillTemplate(t(item.title), now, t.lang)}
          subtitle={itemSubtitle(item, now, t)}
          cal={itemCal(item, now, t)}
          tone={item.dueInDays !== undefined ? dueTone(item.dueInDays) : undefined}
          onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
        />
        {act ? <button type="button" className="n-ract" onClick={run}>{t(act.label)}</button> : null}
    </SwipeRow>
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
  // Sprawę w tle też da się schować (jej id trafia do tej samej listy co pozycje).
  const showCaseInBackground = !decide && caseState && !personaState.hiddenItems.includes(def.id);
  const undo = useUndo();
  const quietCount = (showCaseInBackground ? 1 : 0) + background.length;
  const hide = (id: string) => {
    dispatch({ type: 'hideItem', itemId: id });
    undo.show(t('Nie przypomnimy o tym.'), () => dispatch({ type: 'unhideItem', itemId: id }), id);
  };

  return (
    <div className="screen today">
      <TopBar title={t('Dziś')} />
      {decide ? <HeroTile caseId={def.id} /> : null}
      {nextDue ? <NextDue item={nextDue} onOpen={() => nav.sheet({ name: 'sources', itemId: nextDue.id })} /> : null}

      {later.length > 0 ? (
        <Group label={t(upcomingLabel)} className="today-deadlines">
          {later.map((item) => <TodayRow key={item.id} item={item} last={later.length === 1} onHide={() => hide(item.id)} />)}
        </Group>
      ) : null}

      {showCaseInBackground || background.length > 0 ? (
        <Group label={t('Nie musisz nic robić')} quiet>
          {showCaseInBackground ? (() => {
            const at = currentStage(def, caseState);
            const stage = def.stages[at]!;
            const progress = stageStates(def, caseState)[at]!;
            const label = t(stageLabel(stage, progress));
            return (
              <SwipeRow id={def.id} label={t('Nie przypominaj')} icon="close" last={quietCount === 1} onDone={() => hide(def.id)}>
                <Row
                  icon={{ name: 'send', tint: 'blue' }}
                  title={tt(def.title)}
                  subtitle={status(stage.note && progress === 'now' ? `${label}, ${t(stage.note)}` : label, progress === 'done')}
                  chevron
                  onClick={() => nav.push({ name: 'case', caseId: def.id })}
                />
              </SwipeRow>
            );
          })() : null}
          {background.map((item) => (
            <SwipeRow key={item.id} id={item.id} label={t('Nie przypominaj')} icon="close" last={quietCount === 1} onDone={() => hide(item.id)}>
              <Row
                icon={{ name: item.icon, tint: item.tint }}
                title={tt(item.title)}
                subtitle={status(tt(item.subtitle), item.done)}
                trailing={item.agoDays !== undefined ? relativeSince(item.agoDays, t.lang) : undefined}
                onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
              />
            </SwipeRow>
          ))}
        </Group>
      ) : null}

      {undo.bar}
    </div>
  );
}
