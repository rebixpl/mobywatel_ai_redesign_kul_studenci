import { CASES } from '../domain/cases';
import { currentStage, dueTone, heroAction, needsDecision, stageLabel, stageStates } from '../domain/caseSelectors';
import type { CaseDef, CaseState, IconName, TodayItem } from '../domain/types';
import { addDays, countdown, formatLong, formatShort, greeting, monthShort, relativeAgo, relativeDue } from '../lib/dates';
import { formatPLN } from '../lib/text';
import { fillTemplate } from '../lib/template';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { Row, toneClass } from '../ui/Row';
import { StageBar } from '../ui/StageBar';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

/** Znaczek w rogu karty sprawy, jak przy kartach dokumentów: odpowiedź na pismo, wniosek albo płatność. */
const HERO_BADGE = { reply: 'mail', application: 'doc', payment: 'coin' } as const satisfies Record<CaseDef['kind'], IconName>;
const ACTION_LABEL = { start: 'Zacznij', resume: 'Dokończ sprawę', check: 'Sprawdź status', details: 'Zobacz szczegóły' } as const;

function statusLine(s: CaseState, t: T): string | null {
  if (s.status === 'notSent') return t('Nie wysłano. Możesz wysłać ponownie.');
  if (s.status === 'unknown') return t('Nie wiemy, czy dotarło.');
  return null;
}

/** Gdzie jesteś w bieżącym etapie (trafia do podpisu pod paskiem, zamiast drugiego licznika). */
function draftDetail(def: CaseDef, s: CaseState, t: T): string | undefined {
  if (s.status !== 'draft') return undefined;
  if (s.stepIndex >= def.steps.length) return t('zostało sprawdzenie');
  return t('pytanie {n} z {total}', { n: s.stepIndex + 1, total: def.steps.length + 1 });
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
  const stages = stageStates(def, state).map((st, i) => ({ short: def.stages[i]!.short, state: st }));
  const sentDate = state.sentAt ? new Date(state.sentAt) : now;
  const details = action === 'details';
  const dueLabel = details ? tr(stageLabel(def.stages[currentStage(def, state)]!, 'now')) : tr('Termin {date}', { date: formatShort(addDays(now, def.deadlineInDays), tr.lang) });
  const dueMain = details ? tr('do {date}', { date: formatShort(addDays(sentDate, 30), tr.lang) }) : capitalize(relativeDue(def.deadlineInDays, tr.lang));
  const tone = details ? undefined : dueTone(def.deadlineInDays);
  const status = statusLine(state, tr);

  const onAction = () => {
    if (action === 'start') send({ type: 'start', at: now.toISOString() });
    nav.push(action === 'details' ? { name: 'case', caseId } : { name: 'flow', caseId });
  };

  return (
    <section className="n-hero" aria-label={tr('Sprawa do załatwienia')}>
      <div className="n-htop">
        <p className="n-hfrom">{def.authority}</p>
        <button type="button" className="n-ht" onClick={() => nav.push({ name: 'case', caseId })}>{t(def.title)}</button>
        {status ? <p className="n-hdraft">{status}</p> : null}
        <StageBar stages={stages} detail={draftDetail(def, state, tr)} />
        <span className="n-badge" aria-hidden="true"><Icon name={HERO_BADGE[def.kind]} /></span>
      </div>
      <div className="n-hfoot">
        <p className="n-hdue">
          <small>{dueLabel}</small>
          <b className={toneClass(tone)}>{dueMain}</b>
        </p>
        <button type="button" className="n-hbtn" onClick={onAction}>{tr(ACTION_LABEL[action])}</button>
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
  const visible = persona.today.filter((i) => !personaState.hiddenItems.includes(i.id));
  const upcoming = visible
    .filter((i) => i.section === 'upcoming')
    .sort((a, b) => (a.dueInDays ?? Infinity) - (b.dueInDays ?? Infinity));
  const background = visible.filter((i) => i.section === 'background');
  // Bez sprawy do decyzji najbliższy termin wychodzi przed listę; przy sprawie bohaterem jest kafel sprawy.
  const nextDue = !decide && upcoming[0]?.dueInDays !== undefined ? upcoming[0] : undefined;
  const later = nextDue ? upcoming.slice(1) : upcoming;
  const quietDot = <span className="n-qdot" aria-hidden="true" />;
  const showCaseInBackground = !decide && caseState;

  return (
    <div className="screen today">
      <TopBar
        // obok przycisków mieści się mniej: łam po przecinku, a nie w środku powitania
        title={<><span className="keep">{greeting(now, t.lang)},</span> {t(persona.vocative)}</>}
        subtitle={t(decide ? 'Jedna sprawa czeka na Ciebie.' : 'Nic nie wymaga dziś Twojej decyzji.')}
        flip
      />
      {decide ? <HeroTile caseId={def.id} /> : null}
      {nextDue ? <NextDue item={nextDue} onOpen={() => nav.sheet({ name: 'sources', itemId: nextDue.id })} /> : null}

      {later.length > 0 ? (
        <Group label={t(nextDue ? 'Później' : 'Wkrótce')}>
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
