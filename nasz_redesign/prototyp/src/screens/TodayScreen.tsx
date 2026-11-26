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
import { SwipeRow, useUndo } from '../ui/SwipeRow';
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
        <Group label={t(upcomingLabel)}>
          {later.map((item) => <TodayRow key={item.id} item={item} last={later.length === 1} onHide={() => hide(item.id)} />)}
        </Group>
      ) : null}

      {showCaseInBackground || background.length > 0 ? (
        <Group label={t('Nie musisz nic robić')} quiet>
          {showCaseInBackground ? (() => {
            const at = currentStage(def, caseState);
            const stage = def.stages[at]!;
            return (
              <SwipeRow id={def.id} label={t('Nie przypominaj')} icon="close" last={quietCount === 1} onDone={() => hide(def.id)}>
                <Row
                  icon={{ name: 'send', tint: 'blue' }}
                  title={tt(def.title)}
                  subtitle={status(stage.note ? `${t(stageLabel(stage, 'now'))}, ${t(stage.note)}` : t(stageLabel(stage, 'now')), at === def.stages.length - 1)}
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
