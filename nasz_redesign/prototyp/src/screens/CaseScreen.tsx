import { useEffect, useRef } from 'react';
import { caseDone, currentStage, deliveredNote, dueTone, heroAction, sentNote, stageLabel, stageStates } from '../domain/caseSelectors';
import { addDays, formatShort, relativeDue } from '../lib/dates';
import { byGender } from '../lib/text';
import { fillTemplate } from '../lib/template';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { Button } from '../ui/Button';
import { CopyButton } from '../ui/CopyButton';
import { AGENT_LABEL, SELF_LABEL } from './caseEntry';
import { Group } from '../ui/Group';
import { NavBar } from '../ui/NavBar';
import { Row, toneClass } from '../ui/Row';
import { StatusRow } from '../ui/StatusRow';
import { Timeline } from '../ui/Timeline';
import { useNav } from './useNav';

const STAGE_ACTION = { check: 'Sprawdź status' } as const;

export function CaseScreen({ caseId, focusStatus }: { caseId: string; focusStatus?: boolean }) {
  const { persona, now } = useApp();
  const { def, state, send } = useCase(caseId);
  const nav = useNav();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const statusRef = useRef<HTMLElement>(null);
  const tr = useT();
  const t = (s: string) => fillTemplate(tr(s), now, tr.lang);

  useEffect(() => {
    if (focusStatus && statusRef.current) statusRef.current.focus({ preventScroll: true });
    else headingRef.current?.focus({ preventScroll: true });
    // Celowo tylko przy wejściu na ekran, nie przy każdej zmianie propsów.
  }, []);

  const isSent = state.status === 'sent' || state.status === 'delivered';
  const delivered = state.status === 'delivered';
  // Etap zmieniony, gdy ekran jest otwarty (np. „Pokaż” w panelu): karta stanu wchodzi płynnie zamiast podmienić się w miejscu.
  const statusKey = `${state.status}:${currentStage(def, state)}`;
  const openedAs = useRef(statusKey);
  const changed = statusKey !== openedAs.current;
  // Wynik sprawy (plik albo numer); papierowe zaświadczenie nie ma pliku w aplikacji.
  const result = def.result && caseDone(state, def.result.when) ? def.result : undefined;
  const action = heroAction(def, state);
  const states = stageStates(def, state);

  const openFlow = () => {
    // Sprawa z ekranem powitalnym zaczyna się dopiero po „Rozpocznij” w przebiegu.
    if (action === 'start' && !def.intro) send({ type: 'start', at: now.toISOString() });
    nav.push({ name: 'flow', caseId });
  };

  const due = (
    <span className={toneClass(dueTone(def.deadlineInDays))}>
      {tr('Termin')}: {formatShort(addDays(now, def.deadlineInDays), tr.lang)}, {relativeDue(def.deadlineInDays, tr.lang)}
    </span>
  );

  const stages = def.stages.map((s, i) => ({
    label: tr(stageLabel(s, states[i]!)),
    // Dopisek („czekamy, zwykle do 2 dni”) opisuje etap, który trwa: przy etapie przed nami zostaje sama nazwa.
    // Przy kroku osoby dopiskiem jest termin, bo to jego dotyczy.
    note: states[i] === 'now' && !isSent ? due : s.note && states[i] === 'now' ? tr(s.note) : undefined,
    state: states[i]!,
    action: states[i] !== 'now' || !action || action === 'details' ? undefined
      : action === 'check' ? <Button onClick={openFlow}>{tr(STAGE_ACTION.check)}</Button>
      : (
        <>
          <Button icon="spark" onClick={() => nav.push({ name: 'assistant', start: caseId })}>{tr(AGENT_LABEL[action])}</Button>
          <Button variant="secondary" onClick={openFlow}>{tr(SELF_LABEL[action])}</Button>
        </>
      ),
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
          <p className="n-sub" lang="pl">{def.authority}</p>
        </div>

        {isSent ? (
          // Po wysłaniu jedna karta: stan, co teraz i ta sama oś etapów co przed wysłaniem.
          <section key={statusKey} className={changed ? 'n-casest n-anim' : 'n-casest'} aria-label={tr('Stan sprawy')}>
            <StatusRow tone="ok" title={tr(delivered ? def.deliveredLabel : def.sentTitle)} titleRef={statusRef} />
            <p className={action === 'details' ? 'n-casest-now act' : 'n-casest-now'}>
              {t(delivered ? deliveredNote(def, state) : sentNote(def, state))}
            </p>
            {result?.number ? (
              <p className="n-casest-number">
                <span><small>{tr(result.number.label)}</small><b lang="pl">{result.number.value}</b></span>
                <CopyButton value={result.number.value.replace(/\s/gu, '')} label={tr(result.number.label)} />
              </p>
            ) : null}
            {result?.pdf ? (
              <div className="n-casest-result">
                <Button icon="doc" onClick={() => nav.push({ name: 'pdf', caseId })}>{tr(result.pdf.label)}</Button>
              </div>
            ) : null}
            <Timeline stages={stages} />
            {state.reference && (
              <dl className="sent-meta case-reference">
                <dt>{tr(def.refLabel)}</dt>
                <dd lang="pl">{state.reference}</dd>
              </dl>
            )}
          </section>
        ) : (
          <Group>
            <Timeline stages={stages} />
          </Group>
        )}

        <section className="case-about">
          <h2 className="n-sec">{tr('O co chodzi')}</h2>
          <p>{t(def.summary)}</p>
        </section>

        {/* Akcje jako jedna lista zamiast linków i przycisków; „Wróć do Dziś” robi strzałka wstecz. */}
        <Group className="case-acts">
          <Row icon={{ name: 'doc', tint: 'blue' }} title={tr(def.sourceLinkLabel)} chevron onClick={openSource} />
          {isSent ? <Row icon={{ name: 'send', tint: 'blue' }} title={sentLabel} chevron onClick={() => nav.sheet({ name: 'caseSent', caseId })} /> : null}
          {/* Pusta historia przeczyłaby osi („Pismo odebrane”), więc wiersz jest dopiero po pierwszym działaniu. */}
          {state.log.length ? <Row icon={{ name: 'history', tint: 'blue' }} title={tr('Historia działań')} chevron onClick={() => nav.sheet({ name: 'history', caseId })} /> : null}
        </Group>
      </div>
    </div>
  );
}
