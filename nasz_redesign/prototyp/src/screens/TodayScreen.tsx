import { CASES } from '../domain/cases';
import { currentStage, heroAction, needsDecision, stageStates } from '../domain/caseSelectors';
import type { CaseDef, CaseState, TodayItem } from '../domain/types';
import { addDays, countdown, formatLong, formatShort, greeting, monthShort, relativeAgo, relativeDue } from '../lib/dates';
import { formatPLN } from '../lib/text';
import { fillTemplate } from '../lib/template';
import type { T } from '../i18n/useT';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { Group } from '../ui/Group';
import { Row } from '../ui/Row';
import { StageBar } from '../ui/StageBar';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

const ACTION_LABEL = { start: 'Zacznij', resume: 'Dokończ sprawę', check: 'Sprawdź status', details: 'Zobacz szczegóły' } as const;

function draftLine(def: CaseDef, s: CaseState, t: T): string | null {
  if (s.status === 'notSent') return t('Nie wysłano. Możesz wysłać ponownie.');
  if (s.status === 'unknown') return t('Nie wiemy, czy dotarło.');
  if (s.status !== 'draft') return null;
  if (s.stepIndex >= def.steps.length) return t('Szkic, zostało sprawdzenie');
  return t('Szkic, pytanie {n} z {total}', { n: s.stepIndex + 1, total: def.steps.length + 1 });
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
  const dueLabel = details ? tr(def.stages[currentStage(def, state)]!.label) : tr('Termin {date}', { date: formatShort(addDays(now, def.deadlineInDays), tr.lang) });
  const dueMain = details ? tr('do {date}', { date: formatShort(addDays(sentDate, 30), tr.lang) }) : capitalize(relativeDue(def.deadlineInDays, tr.lang));
  const urgent = !details && def.deadlineInDays <= 7;
  const draft = draftLine(def, state, tr);

  const onAction = () => {
    if (action === 'start') send({ type: 'start', at: now.toISOString() });
    nav.push(action === 'details' ? { name: 'case', caseId } : { name: 'flow', caseId });
  };

  return (
    <section className="n-hero" aria-label={tr('Sprawa do załatwienia')}>
      <div className="n-htop">
        <p className="n-hfrom">{def.authority}</p>
        <button type="button" className="n-ht" onClick={() => nav.push({ name: 'case', caseId })}>{t(def.title)}</button>
        {draft ? <p className="n-hdraft">{draft}</p> : null}
        <StageBar stages={stages} />
      </div>
      <div className="n-hfoot">
        <p className="n-hdue">
          <small>{dueLabel}</small>
          <b className={urgent ? 'hot' : undefined}>{dueMain}</b>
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
  const showCaseInBackground = !decide && caseState;

  return (
    <div className="screen today">
      <TopBar
        // obok przycisków mieści się mniej: łam po przecinku, a nie w środku powitania
        title={<><span className="keep">{greeting(now, t.lang)},</span> {t(persona.vocative)}</>}
        subtitle={t(decide ? 'Jedna sprawa czeka na Ciebie.' : 'Nic nie wymaga dziś Twojej decyzji.')}
      />
      {decide ? <HeroTile caseId={def.id} /> : null}

      {upcoming.length > 0 ? (
        <Group label={t('Nadchodzi')}>
          {upcoming.map((item) => (
            <Row
              key={item.id}
              icon={{ name: item.icon, tint: item.tint }}
              title={tt(item.title)}
              subtitle={itemSubtitle(item, now, t)}
              cal={itemCal(item, now, t)}
              tone={item.dueInDays !== undefined && item.dueInDays <= 7 ? 'alert' : undefined}
              onClick={() => nav.sheet({ name: 'sources', itemId: item.id })}
            />
          ))}
        </Group>
      ) : null}

      {showCaseInBackground || background.length > 0 ? (
        <Group label={t('Toczy się bez Twojego udziału')}>
          {showCaseInBackground ? (() => {
            const stage = def.stages[currentStage(def, caseState)]!;
            return (
              <Row
                icon={{ name: def.kind === 'payment' ? 'coin' : def.kind === 'application' ? 'id' : 'mail', tint: 'blue' }}
                title={tt(def.title)}
                subtitle={stage.note ? `${t(stage.label)}, ${t(stage.note)}` : t(stage.label)}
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
