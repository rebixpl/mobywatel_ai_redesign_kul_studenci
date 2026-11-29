import { useCallback, useEffect, useRef } from 'react';
import type { Answer, CaseDef, StepDef } from '../domain/types';
import { fillTemplate } from '../lib/template';
import { useT } from '../i18n/useT';
import { useApp, useCase } from '../state/AppProvider';
import { useAnnounce } from '../shell/Shell';
import { Icon } from '../ui/Icon';
import { NavBar } from '../ui/NavBar';
import { ProgressBar } from '../ui/ProgressBar';
import { ExitScreen } from './ExitScreen';
import { AttachmentsStep } from './steps/AttachmentsStep';
import { ChoiceStep } from './steps/ChoiceStep';
import { ConfirmStep } from './steps/ConfirmStep';
import { ReviewStep } from './steps/ReviewStep';
import { SendingView, UnknownView } from './SendStates';
import { useSubmitCase } from '../state/effects';
import { StepFrameContext } from './steps/StepFrame';
import { TextStep } from './steps/TextStep';
import { UploadStep } from './steps/UploadStep';
import { useNav } from './useNav';
import { Button } from '../ui/Button';
import { SERVICES } from '../domain/services';
import { stopSpeech, useSpeech } from './useSpeech';

const KIND_TITLE: Record<CaseDef['kind'], string> = {
  reply: 'Odpowiedź do urzędu',
  application: 'Wniosek',
  payment: 'Płatność',
};

/** Krok sprawy według rodzaju; używa go też czat (dymek kroku w ramie rozmowy). */
export function StepView(p: { step: StepDef; answer?: Answer; answers: Record<string, Answer>; onAnswer: (a: Answer) => void; onDefer: () => void }) {
  const common = { answer: p.answer, answers: p.answers, onAnswer: p.onAnswer, onDefer: p.onDefer };
  switch (p.step.kind) {
    case 'confirm': return <ConfirmStep def={p.step} {...common} />;
    case 'attachments': return <AttachmentsStep def={p.step} {...common} />;
    case 'choice': return <ChoiceStep def={p.step} {...common} />;
    case 'text': return <TextStep def={p.step} {...common} />;
    case 'upload': return <UploadStep def={p.step} {...common} />;
  }
}

export function FlowScreen({ caseId }: { caseId: string }) {
  const { now, state: app, persona } = useApp();
  const { def, state, send } = useCase(caseId);
  const nav = useNav();
  const announce = useAnnounce();
  const t = useT();
  const questionLang = t.lang === 'uk' ? 'uk' : 'pl';
  const speech = useSpeech(questionLang);
  const kindTitle = t(KIND_TITLE[def.kind]);
  const sender = useSubmitCase(caseId);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const at = () => now.toISOString();
  // Odpowiedź widoczna w bieżącym kroku, jeszcze niezatwierdzona. Zeruje się przy zmianie kroku.
  const pendingRef = useRef<{ stepId: string; answer: Answer } | null>(null);

  useEffect(() => {
    // Sprawa z ekranem powitalnym zaczyna się dopiero po „Rozpocznij”.
    if (state.status === 'new' && !def.intro) send({ type: 'start', at: at() });
    // tylko przy wejściu
  }, []);

  // Każdy krok zaczyna się od góry, z fokusem na pytaniu; czytanie poprzedniego pytania milknie.
  useEffect(() => {
    stopSpeech();
    const h = headingRef.current;
    const main = h?.closest('main');
    if (main) main.scrollTop = 0;
    h?.focus({ preventScroll: true });
  }, [state.stepIndex, state.status]);

  const stack = app.nav.stack;
  const leaveToCase = useCallback(() => {
    const below = stack[stack.length - 2];
    nav.pop();
    if (!(below?.name === 'case' && below.caseId === caseId)) nav.push({ name: 'case', caseId });
  }, [stack, nav, caseId]);

  // Po wysłaniu przebieg ustępuje miejsca ekranowi sprawy z fokusem na statusie.
  const isSent = state.status === 'sent' || state.status === 'delivered';
  useEffect(() => {
    if (!isSent) return;
    const top = stack[stack.length - 1];
    if (top?.name !== 'flow' || top.caseId !== caseId) return;
    const below = stack[stack.length - 2];
    nav.pop();
    if (below?.name === 'case' && below.caseId === caseId) nav.pop();
    nav.push({ name: 'case', caseId, focusStatus: true });
    // Tylko przy przejściu w „wysłane”; stos i nawigacja są czytane z tego samego renderu.
  }, [isSent]);

  const saveAndExit = (message: string, withPending = true) => {
    const current = def.steps[state.stepIndex];
    const held = pendingRef.current;
    const pending = withPending && held && held.stepId === current?.id ? held.answer : undefined;
    send({ type: 'saveAndExit', at: at(), pending });
    leaveToCase();
    announce(t(message));
  };

  const menu = (
    <button type="button" className="n-circ glass" aria-label={t('Więcej')} onClick={() => nav.sheet({ name: 'flowMenu', caseId })}>
      <Icon name="dots" />
    </button>
  );

  // Ekran powitalny przed pytaniami (wzór: Diia): co trzeba podać, ile trwa i ile kosztuje.
  if (def.intro && state.status === 'new') {
    const service = SERVICES.find((s) => s.id === def.serviceId);
    return (
      <div className="screen flow">
        <NavBar title={t(service?.title ?? KIND_TITLE[def.kind])} onBack={leaveToCase} trailing={menu} />
        <div className="n-pad flow-intro">
          <h1 className="n-h2" ref={headingRef} tabIndex={-1}>{t('Witaj, {name}', { name: t.lang === 'pl' ? persona.vocative : persona.firstName })} <span aria-hidden="true">👋</span></h1>
          <div className="flow-intro-card">
            <p>{t(def.intro.lead)}</p>
            <ul>{def.intro.needs.map((n) => <li key={n}>{t(n)}</li>)}</ul>
            <p>{t(def.intro.time)}</p>
            <h2>{t('Ile to kosztuje')}</h2>
            <dl className="flow-intro-prices">
              {def.intro.prices.map((p) => <div key={p.label}><dt>{t(p.label)}</dt><dd>{p.value}</dd></div>)}
            </dl>
          </div>
        </div>
        <div className="grow" />
        <div className="n-end">
          <Button onClick={() => send({ type: 'start', at: at() })}>{t('Rozpocznij')}</Button>
        </div>
      </div>
    );
  }

  if (sender.sending) {
    return (
      <div className="screen flow">
        <NavBar title={kindTitle} />
        <SendingView />
      </div>
    );
  }

  if (isSent) return null;

  if (state.status === 'unknown') {
    return (
      <div className="screen flow">
        <NavBar title={kindTitle} onBack={leaveToCase} />
        <UnknownView state={state} checking={sender.checking} onCheck={sender.check} />
      </div>
    );
  }

  if (state.status === 'exited') {
    const step = def.steps.find((s) => s.id === state.exitStepId);
    if (step?.kind === 'confirm') {
      return <ExitScreen def={def} step={step} onReopen={() => send({ type: 'reopen' })} onBack={leaveToCase} />;
    }
  }

  const total = def.steps.length + 1;
  const index = Math.min(state.stepIndex, def.steps.length);
  const step = def.steps[index];
  const onBack = () => (index === 0 && !state.returnToReview ? leaveToCase() : send({ type: 'back' }));
  if (!step) {
    return (
      <div className="screen flow">
        <NavBar title={kindTitle} onBack={onBack} trailing={menu} />
        <ProgressBar current={total} total={total} />
        <ReviewStep caseId={caseId} onSubmit={sender.submit}
          onSaveLater={() => saveAndExit('Szkic zapisany. Wrócisz do tego samego pytania.')} />
      </div>
    );
  }

  const question = fillTemplate(questionLang === 'pl' ? step.question : t(step.question), now, questionLang);
  const head = (
    <>
      {t.lang !== questionLang ? <p className="n-note">{t('Pytania w tej sprawie są po polsku, tak jak w urzędzie.')}</p> : null}
      <div>
        {/* Licznik nad pytaniem zamiast w pasku: tam jest teraz „Przeczytaj”. */}
        <div className="flow-step-meta">
          <p className="n-qn">
            {t('Krok {n} z {total}', { n: index + 1, total }).split(/(\d+)/).map((part, i) =>
              i % 2 === 1 ? <b key={i}>{part}</b> : part
            )}
          </p>
          <button type="button" className="n-quiet" onClick={() => saveAndExit('Szkic zapisany. Wrócisz do tego samego pytania.')}>
            {t('Zapisz i wyjdź')}
          </button>
        </div>
        <h1 className="n-h2" ref={headingRef} tabIndex={-1} lang={questionLang}>{question}</h1>
      </div>
    </>
  );
  const links = (
    <div className="step-links">
      <button type="button" className="n-quiet" onClick={() => nav.sheet({ name: 'why', caseId, stepId: step.id })}>
        <Icon name="info" />{t('Dlaczego o to pytam?')}
      </button>
    </div>
  );
  const readAloud = speech.available ? (
    <button type="button" className="n-circ glass n-read" aria-label={t('Przeczytaj')} onClick={() => speech.speak(question)}>
      <Icon name="vol" />
    </button>
  ) : null;

  return (
    <div className="screen flow">
      <NavBar title={kindTitle} onBack={onBack} trailing={<span className="flow-trail">{readAloud}{menu}</span>} />
      <ProgressBar current={index + 1} total={total} />
      <StepFrameContext.Provider value={{ head, links, setPending: (answer) => {
        pendingRef.current = answer ? { stepId: step.id, answer } : null;
      } }}>
        <StepView
          key={step.id}
          step={step}
          answer={state.answers[step.id]}
          answers={state.answers}
          onAnswer={(answer) => send({ type: 'answer', stepId: step.id, answer, at: at() })}
          onDefer={() => saveAndExit('Szkic zapisany. Wróć, gdy sprawdzisz fakturę.', false)}
        />
      </StepFrameContext.Provider>
    </div>
  );
}
