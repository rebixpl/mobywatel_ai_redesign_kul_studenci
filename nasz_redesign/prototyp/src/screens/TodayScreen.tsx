import { CASES } from '../domain/cases';
import { heroAgentLine } from '../assistant/guide';
import { currentStage, dueTone, heroAction, needsDecision, stageLabel } from '../domain/caseSelectors';
import type { CaseState, TodayItem } from '../domain/types';
import { addDays, countdown, formatLong, formatShort, monthShort, relativeAgo, relativeDue } from '../lib/dates';
import { formatPLN } from '../lib/text';
import { fillTemplate } from '../lib/template';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { AGENT_LABEL, SELF_LABEL } from './caseEntry';
import { Row, toneClass } from '../ui/Row';
import { SourceNote } from '../ui/SourceNote';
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

  // Niebieska góra: czego chce urząd i jeden przycisk; biały dół: termin. Reszta po rozwinięciu.
  return (
    <section className="n-hero" aria-label={tr('Sprawa do załatwienia')}>
      <div className="n-htop">
        <p className="n-hlabel">{label}</p>
        <button type="button" className="n-ht" onClick={() => nav.push({ name: 'case', caseId })}>{t(def.title)}</button>
        <p className="n-hfrom">{def.authority}</p>
        {/* Akcja na niebieskim jako biała pigułka; droga przez asystenta ma obwódkę AI. */}
        {guided ? (
          <button type="button" className="n-hbtn ai-edge" onClick={() => nav.push({ name: 'assistant', start: caseId })}>
            <Icon name="spark" />{tr(AGENT_LABEL[action])}
          </button>
        ) : <button type="button" className="n-hbtn" onClick={onAction}>{tr(ACTION_LABEL[action as keyof typeof ACTION_LABEL])}</button>}
      </div>
      <div className="n-hfoot">
        <p className="n-hdue">
          <b className={toneClass(tone)}>{dueMain}</b>
          <small>{dueDate}</small>
        </p>
      </div>
      {guided ? (
        <details className="n-hmore">
          <summary>{tr('Szczegóły i inne opcje')}<Icon name="chev" /></summary>
          <div className="n-hmore-in">
            {/* Streszczenie asystenta w kartce AI, pod nim skąd to wiadomo i droga samodzielna. */}
            <div className="n-hnote">
              <p className="ai-who"><Icon name="spark" />{tr('W skrócie')}</p>
              <p>{t(def.summary)}</p>
              {agentLine ? <p className="n-hagent">{agentLine}</p> : null}
            </div>
            <SourceNote heading sources={def.sources} format={t} onOpen={(l) => nav.openSource(l)} />
            <button type="button" className="n-hself" onClick={onAction}>{tr(SELF_LABEL[action])}<Icon name="chev" /></button>
          </div>
        </details>
      ) : null}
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

function itemCal(item: TodayItem, now: Date, t: T) {
  if (item.dueInDays === undefined) return undefined;
  const d = addDays(now, item.dueInDays);
  return { day: d.getDate(), month: monthShort(d, t.lang), label: formatLong(d, t.lang) };
}

export function TodayScreen() {
  const { persona, personaState, now } = useApp();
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
  const quietDot = <span className="n-qdot" aria-hidden="true" />;
  const showCaseInBackground = !decide && caseState;

  return (
    <div className="screen today">
      <TopBar title={t('Dziś')} />
      {decide ? <HeroTile caseId={def.id} /> : null}
      {nextDue ? <NextDue item={nextDue} onOpen={() => nav.sheet({ name: 'sources', itemId: nextDue.id })} /> : null}

      {later.length > 0 ? (
        <Group label={t(upcomingLabel)}>
          {later.map((item) => (
            <Row
              key={item.id}
              icon={{ name: item.icon, tint: item.tint }}
              title={tt(item.title)}
              subtitle={itemSubtitle(item, now, t)}
              cal={itemCal(item, now, t)}
              tone={item.dueInDays !== undefined ? dueTone(item.dueInDays) : undefined}
              onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
            />
          ))}
        </Group>
      ) : null}

      {showCaseInBackground || background.length > 0 ? (
        <Group label={t('Nie musisz nic robić')} quiet>
          {showCaseInBackground ? (() => {
            const stage = def.stages[currentStage(def, caseState)]!;
            return (
              <Row
                lead={quietDot}
                title={tt(def.title)}
                subtitle={stage.note ? `${t(stageLabel(stage, 'now'))}, ${t(stage.note)}` : t(stageLabel(stage, 'now'))}
                chevron
                onClick={() => nav.push({ name: 'case', caseId: def.id })}
              />
            );
          })() : null}
          {background.map((item) => (
            <Row
              key={item.id}
              lead={quietDot}
              title={tt(item.title)}
              subtitle={tt(item.subtitle)}
              trailing={item.agoDays !== undefined ? relativeAgo(item.agoDays, t.lang) : undefined}
              onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
            />
          ))}
        </Group>
      ) : null}
    </div>
  );
}
