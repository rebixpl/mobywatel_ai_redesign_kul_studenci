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
const HERO_ICON: Record<CaseDef['kind'], IconName> = { reply: 'reply', application: 'doc', payment: 'coin' };

function HeroMotif({ kind }: { kind: CaseDef['kind'] }) {
  return (
    <svg className="n-hmotif" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {kind === 'payment' && <>
        <circle className="motif-face" cx="50" cy="50" r="39" />
        <circle className="motif-detail" cx="50" cy="50" r="34" />
        <path className="motif-denomination" d="M33 44h18L34 62h18M63 34v28M57 53l12-8" />
      </>}
      {kind === 'reply' && <>
        <rect className="motif-face" x="6" y="20" width="88" height="60" rx="7" />
        <path d="m9 24 36 29q5 4 10 0l36-29" />
        <path className="motif-detail" d="m10 75 23-21m57 21L67 54" />
      </>}
      {kind === 'application' && <>
        <path className="motif-face" d="M25 8h34l19 19v59a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5Z" />
        <path d="M59 9v14a4 4 0 0 0 4 4h14M32 42h32M32 52h24" />
        <path className="motif-detail" d="M32 72h12m3 0c5-1 7-13 4-12s-5 14 1 12l4-3q1 4 7 2" />
      </>}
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
  const action = state.status === 'sent' || state.status === 'delivered' ? 'details' : heroAction(def, state);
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
  const stages = stageStates(def, state);
  const at = currentStage(def, state);
  const stage = def.stages[at]!;
  const title = t(def.title);
  const cardTitle = caseId === 'bartek-pkk' && tr.lang === 'pl' ? title.replace(' na kierowcę', '\nna kierowcę') : title;
  const sentDate = state.sentAt ? new Date(state.sentAt) : now;
  const details = action === 'details';
  const label = state.status === 'delivered' ? tr(def.deliveredLabel) : statusLine(state, tr) ?? tr(details ? 'Wysłano' : HERO_LABEL[def.kind]);
  // Jedna linijka: z lewej ile zostało (po wysłaniu: etap), z prawej data.
  const dueMain = details ? tr(stageLabel(stage, stages[at]!)) : capitalize(relativeDue(def.deadlineInDays, tr.lang));
  const dueDate = details ? tr('do {date}', { date: formatShort(addDays(sentDate, 30), tr.lang) }) : formatShort(addDays(now, def.deadlineInDays), tr.lang);
  const tone = details ? undefined : dueTone(def.deadlineInDays);

  const guided = action === 'start' || action === 'resume';
  const questions = guided ? heroQuestions(def, state, tr.lang) : null;
  const onAction = () => {
    // Sprawa z ekranem powitalnym zaczyna się dopiero po „Rozpocznij” w przebiegu.
    if (action === 'start' && !def.intro) send({ type: 'start', at: now.toISOString() });
    nav.push(action === 'details' ? { name: 'case', caseId } : { name: 'flow', caseId });
  };
  const nextQuestion = def.steps.find(step => !state.answers[step.id]);
  const progress = guided ? [
    ...def.steps.map(step => ({
      id: step.id, label: step.short,
      state: state.answers[step.id] ? 'done' : step === nextQuestion ? 'now' : 'todo',
    })),
    { id: 'review', label: 'Wysyłka', state: nextQuestion ? 'todo' : 'now' },
  ] : def.stages.map((stage, i) => ({ id: stage.id, label: stage.short, state: stages[i] }));

  // Kolorowa góra: czego chce urząd, co asystent już ma (kafelki otwierają źródło) i ile zostało pytań (rozwijana lista).
  // Po wysłaniu zamiast pytań etapy sprawy. Dół: termin i przyciski.
  return (
    <section className={`n-hero kind-${def.kind}`} aria-label={tr('Sprawa do załatwienia')}>
      <div className="n-htop">
        <div className="n-hhead">
          <p className="n-hlabel"><Icon name={HERO_ICON[def.kind]} />{label}</p>
          <HeroMotif kind={def.kind} />
        </div>
        <button type="button" className="n-ht" aria-label={title} onClick={() => nav.push({ name: 'case', caseId })}>{cardTitle}</button>
        {questions && (
          <div className="n-hhave" role="group" aria-label={tr('Asystent ma już')}>
            {def.sources.map((src) => (
              <button key={src.label} type="button" className="n-hchip" aria-label={t(src.label)}
                onClick={() => (src.link ? nav.openSource(src.link, { name: 'caseSources', caseId }) : nav.sheet({ name: 'caseSources', caseId }))}>
                <span className="k"><Icon name="check" /></span>{t(src.short ?? src.label)}
              </button>
            ))}
          </div>
        )}
        <ol ref={path} className="n-hpath" aria-label={tr('Etapy sprawy')}>
          {progress.map(step => (
            <li key={step.id} className={step.state} aria-current={step.state === 'now' ? 'step' : undefined}>
              <i>{step.state === 'done' && <Icon name="check" />}</i><span>{tr(step.label)}</span>
            </li>
          ))}
        </ol>
        {questions && (<>
          <button type="button" className="n-hq" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)}>
            <span className="n-hq-t">{questions}</span>
            <Icon name="chev" />
          </button>
          <div className={open ? 'n-hlist open' : 'n-hlist'} id={listId}>
            <ol lang="pl">
              {def.steps.map((st) => <li key={st.id} className={state.answers[st.id] ? 'done' : undefined}>{t(st.previewQuestion ?? st.question)}</li>)}
            </ol>
          </div>
        </>)}
      </div>
      <div className="n-hfoot">
        <p className="n-hdue">
          <b className={toneClass(tone)}>{dueMain}</b>
          {!details && <small>{dueDate}</small>}
          {details && state.status === 'sent' && def.userActsAfterSend && <small>{dueDate}</small>}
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
  const tracking = !decide && (caseState?.status === 'sent' || caseState?.status === 'delivered') && !personaState.hiddenItems.includes(def.id);
  const undo = useUndo();
  const hide = (id: string) => {
    dispatch({ type: 'hideItem', itemId: id });
    undo.show(t('Nie przypomnimy o tym.'), () => dispatch({ type: 'unhideItem', itemId: id }), id);
  };

  return (
    <div className="screen today">
      <TopBar title={t('Dziś')} />
      {decide ? <HeroTile caseId={def.id} /> : null}
      {tracking && (
        <div className="today-tracking">
          <SwipeRow id={def.id} label={t('Nie przypominaj')} icon="close" onDone={() => hide(def.id)}>
            <HeroTile caseId={def.id} />
          </SwipeRow>
        </div>
      )}
      {nextDue ? <NextDue item={nextDue} onOpen={() => nav.sheet({ name: 'sources', itemId: nextDue.id })} /> : null}

      {later.length > 0 ? (
        <Group label={t(upcomingLabel)} className="today-deadlines">
          {later.map((item) => <TodayRow key={item.id} item={item} last={later.length === 1} onHide={() => hide(item.id)} />)}
        </Group>
      ) : null}

      {background.length > 0 ? (
        <Group label={t('Nie musisz nic robić')} quiet>
          {background.map((item) => (
            <SwipeRow key={item.id} id={item.id} label={t('Nie przypominaj')} icon="close" last={background.length === 1} onDone={() => hide(item.id)}>
              <Row
                icon={{ name: item.icon, tint: item.tint }}
                title={tt(item.title)}
                subtitle={tt(item.subtitle)}
                trailing={item.agoDays !== undefined ? relativeSince(item.agoDays, t.lang) : undefined}
                onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
              />
            </SwipeRow>
          ))}
        </Group>
      ) : null}

      {!decide && !tracking && visible.length === 0 && (
        <section className="today-empty">
          <div className="today-empty-date" aria-hidden="true">
            <span>{monthShort(now, t.lang)}</span>
            <strong>{now.getDate()}</strong>
            <i><Icon name="check" /></i>
          </div>
          <h2>{t('Na dziś masz spokój')}</h2>
          <p>{t('Gdy pojawi się nowa sprawa lub termin, zobaczysz je tutaj.')}</p>
          <Button variant="tint" onClick={() => nav.push({ name: 'case', caseId: def.id })}>
            {t('Zobacz ostatnią sprawę')}
          </Button>
        </section>
      )}
      {undo.bar}
    </div>
  );
}
