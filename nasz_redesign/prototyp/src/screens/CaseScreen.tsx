import { useEffect, useRef, useState } from 'react';
import { currentStage, dueTone, heroAction, reviewRows, stageLabel, stageStates } from '../domain/caseSelectors';
import { addDays, formatShort, relativeDue } from '../lib/dates';
import { byGender } from '../lib/text';
import { fillTemplate } from '../lib/template';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { Group } from '../ui/Group';
import { NavBar } from '../ui/NavBar';
import { Row, toneClass } from '../ui/Row';
import { StageBar } from '../ui/StageBar';
import { StatusRow } from '../ui/StatusRow';
import { Timeline } from '../ui/Timeline';
import { useNav } from './useNav';

const STAGE_ACTION = { start: 'Zacznij', resume: 'Dokończ', check: 'Sprawdź status' } as const;

export function CaseScreen({ caseId, focusStatus }: { caseId: string; focusStatus?: boolean }) {
  const { persona, now } = useApp();
  const { def, state, send } = useCase(caseId);
  const nav = useNav();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const statusRef = useRef<HTMLElement>(null);
  const [showSent, setShowSent] = useState(false);
  const tr = useT();
  const t = (s: string) => fillTemplate(tr(s), now, tr.lang);

  useEffect(() => {
    if (focusStatus && statusRef.current) statusRef.current.focus({ preventScroll: true });
    else headingRef.current?.focus({ preventScroll: true });
    // Celowo tylko przy wejściu na ekran, nie przy każdej zmianie propsów.
  }, []);

  const isSent = state.status === 'sent' || state.status === 'delivered';
  const action = heroAction(def, state);
  const states = stageStates(def, state);

  const openFlow = () => {
    if (action === 'start') send({ type: 'start', at: now.toISOString() });
    nav.push({ name: 'flow', caseId });
  };

  const stages = def.stages.map((s, i) => ({
    label: tr(stageLabel(s, states[i]!)),
    note: s.note ? tr(s.note) : undefined,
    state: states[i]!,
    action: states[i] === 'now' && action && action !== 'details'
      ? <Button onClick={openFlow}>{tr(STAGE_ACTION[action])}</Button>
      : undefined,
  }));

  const openSource = () => {
    if (def.letterId) nav.sheet({ name: 'letter', letterId: def.letterId });
    else nav.sheet({ name: 'caseSources', caseId });
  };

  const sentLabel = tr(byGender(persona.gender, 'Pokaż, co wysłałam', 'Pokaż, co wysłałem'));

  return (
    <div className="screen case">
      <NavBar title={tr('Sprawa')} onBack={nav.pop} />
      <div className="n-pad">
        <div>
          <h1 className="n-h2" ref={headingRef} tabIndex={-1}>{t(def.title)}</h1>
          <p className="n-sub">{tr('Sprawa: {name}, {authority}', { name: `${persona.firstName} ${persona.lastName}`, authority: def.authority })}</p>
        </div>

        {isSent ? (
          // Po wysłaniu jedna karta mówi wszystko: stan, co teraz, gdzie jest sprawa i że to symulacja.
          <section className="n-casest" aria-label={tr('Stan sprawy')}>
            <StatusRow tone="ok" title={tr(def.sentTitle)} titleRef={statusRef} />
            <p className={def.userActsAfterSend && state.status === 'sent' ? 'n-casest-now act' : 'n-casest-now'}>
              {t(state.status === 'delivered' ? def.deliveredNote : def.afterNote)}
            </p>
            <StageBar stages={def.stages.map((s, i) => ({ short: s.short, state: states[i]! }))}
              detail={def.stages[currentStage(def, state)]?.note ? tr(def.stages[currentStage(def, state)]!.note!) : undefined} />
            <div className="n-casest-meta">
              <p>{`${tr(def.refLabel)} ${state.reference ?? ''}${state.status === 'delivered' ? `. ${tr(def.deliveredLabel)}.` : ''}`}</p>
              <p className="sim-note">
                {tr(def.kind === 'payment' ? 'Symulacja. Żadne pieniądze nie zostały pobrane.' : 'Symulacja. Nic nie zostało wysłane do urzędu.')}
              </p>
            </div>
          </section>
        ) : (
          <>
            <Group>
              <Timeline stages={stages} />
            </Group>
            <div className="n-due">
              <span>{tr('Termin')}</span>
              <b className={toneClass(dueTone(def.deadlineInDays))}>{formatShort(addDays(now, def.deadlineInDays), tr.lang)}, {relativeDue(def.deadlineInDays, tr.lang)}</b>
            </div>
          </>
        )}

        <section className="case-about">
          <h2 className="n-sec">{tr('O co chodzi')}</h2>
          <p>{t(def.summary)}</p>
        </section>

        {isSent && showSent ? (
          <Group label={tr(byGender(persona.gender, 'Co wysłałaś', 'Co wysłałeś'))}>
            {reviewRows(def, state, persona, now, tr.lang).map((r) => (
              <div className="n-r n-kv" key={r.label}>
                <span className="tx"><small>{r.label}, {r.source}</small><b lang="pl">{r.value}</b></span>
              </div>
            ))}
          </Group>
        ) : null}

        {/* Akcje jako jedna lista zamiast linków i przycisków; „Wróć do Dziś” robi strzałka wstecz. */}
        <div className="n-grp case-acts">
          <Row icon={{ name: 'doc', tint: 'blue' }} title={tr(def.sourceLinkLabel)} chevron onClick={openSource} />
          {isSent && !showSent ? <Row icon={{ name: 'send', tint: 'blue' }} title={sentLabel} chevron onClick={() => setShowSent(true)} /> : null}
          <Row icon={{ name: 'history', tint: 'blue' }} title={tr('Historia działań')} chevron onClick={() => nav.sheet({ name: 'history', caseId })} />
          <Row icon={{ name: 'assistant', tint: 'violet' }} title={tr('Zapytaj o tę sprawę')} chevron
            onClick={() => nav.push({ name: 'assistant', context: { caseId } })} />
        </div>
      </div>
    </div>
  );
}
