import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import type { Answer, StepDef } from '../../domain/types';
import { canSubmit, reviewRows } from '../../domain/caseSelectors';
import { useT } from '../../i18n/useT';
import type { T } from '../../i18n/useT';
import { fillTemplate } from '../../lib/template';
import { formatPLN } from '../../lib/text';
import { useApp, useCase } from '../../state/AppProvider';
import { SEND_DELAY_MS, makeId, useSubmitCase } from '../../state/effects';
import type { ChatMessage } from '../../state/types';
import { Button } from '../../ui/Button';
import { AssistantFace } from '../../ui/AssistantFace';
import { ConsentCard } from '../../ui/ConsentCard';
import { Icon } from '../../ui/Icon';
import { StepView } from '../FlowScreen';
import { StepFrameContext } from '../steps/StepFrame';
import { useNav } from '../useNav';

/** Tekst dymka człowieka po odpowiedzi w rozmowie: to, co wybrał, krótko. */
export function answerText(step: StepDef, answer: Answer, now: Date, t: T): string {
  switch (answer.kind) {
    case 'confirm':
      return step.kind === 'confirm' ? t(answer.value ? step.yes : step.no) : '';
    case 'choice': {
      const option = step.kind === 'choice' ? step.options.find((o) => o.id === answer.optionId) : undefined;
      return option ? fillTemplate(t(option.title), now, t.lang) : answer.optionId;
    }
    case 'attachments':
      if (step.kind === 'attachments' && step.decision) {
        return t(answer.selected.includes(step.decision.itemId) ? step.decision.yes : step.decision.no);
      }
      return t('Załączniki: {n}', { n: answer.selected.length });
    case 'text':
      return step.kind === 'text' ? t(answer.edited ? 'Poprawiona treść' : step.keep) : '';
    case 'upload':
      return answer.fileName;
  }
}

/**
 * Gdy kliknięty przycisk znika z dymka (odpowiedź, przytrzymanie), fokus trafia na najnowszy dymek,
 * a nie na początek strony. Przejmuje go też od starszego dymka, który złapał go chwilę wcześniej.
 * Nie zabiera fokusu z pola pytania ani z innych przycisków.
 */
function useCatchFocus(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const now = document.activeElement;
    const lost = !now || now === document.body || (now !== ref.current && now.matches('.chat-guide'));
    if (enabled && lost) ref.current?.focus({ preventScroll: true });
  });
  return ref;
}

/**
 * Pierwsza wiadomość agenta jako plan: co już ma (z jakiego źródła) i o co zapyta. Pytania liczą się ze stanu sprawy,
 * więc odhaczają się po odpowiedzi, a bieżące jest zaznaczone. Tekst wiadomości (`m.text`) zostaje dla historii rozmowy.
 */
export function PlanMessage({ m }: { m: ChatMessage }) {
  const caseId = m.agent && 'caseId' in m.agent ? m.agent.caseId : '';
  const { persona, now } = useApp();
  const { def, state } = useCase(caseId);
  const t = useT();
  const have = reviewRows(def, state, persona, now, t.lang).filter((r) => !r.editStepId);
  const current = state.status === 'draft' ? def.steps[state.stepIndex]?.id : undefined;
  const label = (key: string) => t(key).replace(/:$/u, '');
  return (
    <div data-panel-id={m.id} className="chat-msg bot">
      <p className="chat-who" aria-hidden="true"><span className="ai-orb chat-av"><AssistantFace /></span>{t('Asystent AI')}</p>
      <div className="chat-plan">
        <span className="sr-only">{t('Asystent:')} </span>
        <p>{t('Przygotuję to za Ciebie. Na końcu wszystko sprawdzisz i zatwierdzisz.')}</p>
        {have.length ? (
          <>
            <p className="chat-plan-h">{label('Mam już:')}</p>
            <ul className="chat-have">
              {have.map((r) => (
                <li key={r.label}><Icon name="check" /><small>{r.label}</small><span><span lang="pl">{r.value}</span><i> · {r.source}</i></span></li>
              ))}
            </ul>
          </>
        ) : null}
        <details className="chat-questions">
          <summary className="chat-plan-h">{t('Pytania do Ciebie')}<Icon name="chev" /></summary>
          <ol className="chat-need">
            {def.steps.map((s) => (
              <li key={s.id} lang={t.lang} className={state.answers[s.id] ? 'done' : s.id === current ? 'now' : ''}>
                {state.answers[s.id] ? <Icon name="check" /> : <i aria-hidden="true" />}{fillTemplate(t(s.question), now, t.lang)}
              </li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  );
}

/** Ramka kroku w czacie: bez nagłówka, linków i „Zapisz i wyjdź” (rozmowa sama jest zapisem). */
const CHAT_FRAME = { head: null, links: null };

/**
 * Dymek prowadzący sprawę: pytanie kroku albo karta zgody. Wszystko liczy się ze stanu sprawy,
 * a odpowiedzi idą tym samym reduktorem co na ekranie kroków. Odpowiadać można tylko w najnowszym dymku.
 */
interface GuideProps {
  onChoose: (answer: Answer, text: string) => void;
  m: ChatMessage; latest: boolean; onOpenCase: (caseId: string) => void; setPending?: (answer: Answer | null) => void;
}

export function GuideMessage(props: GuideProps & { outlet?: HTMLElement | null }) {
  const agent = props.m.agent!;
  const sender = useSubmitCase('caseId' in agent ? agent.caseId : '');
  const card = <GuideCard {...props} sender={sender} />;
  // Wysyłka trwa także wtedy, gdy użytkownik zamknie głos i wróci do czatu.
  return props.outlet ? createPortal(card, props.outlet) : card;
}

function GuideCard({ m, latest, onOpenCase, onChoose, sender, setPending }: GuideProps & { sender: ReturnType<typeof useSubmitCase> }) {
  const agent = m.agent!;
  const caseId = 'caseId' in agent ? agent.caseId : '';
  const { persona, now, dispatch } = useApp();
  const { def, state, send } = useCase(caseId);
  const nav = useNav();
  const t = useT();
  const at = () => now.toISOString();
  const focusRef = useCatchFocus(latest);

  if (agent.kind === 'paused') {
    // Szkic czeka; przycisk wraca do bieżącego pytania bez pisania do asystenta.
    const step = def.steps[state.stepIndex];
    const resumed = !latest || state.status !== 'draft' || !step;
    const resume = () => dispatch({ type: 'chatAppend', message: {
      id: makeId(Math.random), role: 'user', text: t('Wracam do pytania'), at: at(),
      agent: { kind: 'answer', caseId, stepId: step!.id },
    } });
    return (
      <div data-panel-id={m.id} className="chat-msg bot chat-guide" ref={focusRef} tabIndex={latest ? -1 : undefined}>
        <span className="sr-only">{t('Asystent:')} </span>
        <p>{m.text}</p>
        {resumed ? null : <div className="chat-exit-act"><Button variant="tint" onClick={resume}>{t('Wracam do pytania')}</Button></div>}
      </div>
    );
  }

  if (agent.kind === 'exit') {
    const step = def.steps.find((s) => s.id === agent.stepId);
    if (step?.kind !== 'confirm') return null;
    const active = latest && state.status === 'exited';
    const reopen = () => {
      send({ type: 'reopen' });
      dispatch({ type: 'chatAppend', message: {
        id: makeId(Math.random), role: 'user', text: t('Wróć do pytania'), at: at(),
        agent: { kind: 'answer', caseId, stepId: agent.stepId },
      } });
    };
    const openSource = () => def.letterId ? nav.sheet({ name: 'letter', letterId: def.letterId }) : nav.sheet({ name: 'caseSources', caseId });
    return (
      <div data-panel-id={m.id} className="chat-msg bot chat-guide" ref={focusRef} tabIndex={latest ? -1 : undefined}>
        <span className="sr-only">{t('Asystent:')} </span>
        <div className="chat-exit">
          <span className="chat-exit-ic" aria-hidden="true"><Icon name="info" /></span>
          <b>{t(step.exit.title)}</b>
          <p>{fillTemplate(t(step.exit.body), now, t.lang)}</p>
        </div>
        {active ? (
          <div className="chat-exit-act">
            <Button variant="tint" onClick={reopen}>{t('Wróć do pytania')}</Button>
            <Button variant="secondary" onClick={openSource}>{t(def.sourceLinkLabel)}</Button>
          </div>
        ) : null}
      </div>
    );
  }

  if (agent.kind === 'step') {
    const step = def.steps.find((s) => s.id === agent.stepId);
    const active = latest && state.status === 'draft' && def.steps[state.stepIndex]?.id === agent.stepId;
    const onAnswer = (answer: Answer) => { if (active && step) onChoose(answer, answerText(step, answer, now, t)); };
    const onDefer = () => {
      send({ type: 'saveAndExit', at: at() });
      dispatch({ type: 'chatAppend', message: {
        id: makeId(Math.random), role: 'assistant', text: t('Zapisałem szkic. Wróć, gdy sprawdzisz fakturę.'), at: at(),
        agent: { kind: 'paused', caseId },
      } });
    };
    return (
      <div data-panel-id={m.id} className="chat-msg bot chat-guide" ref={focusRef} tabIndex={latest ? -1 : undefined}>
        <span className="sr-only">{t('Asystent:')} </span>
        <p className="chat-q" lang={step && t(step.question) !== step.question ? t.lang : 'pl'}>{step ? fillTemplate(t(step.question), now, t.lang) : m.text}</p>
        {active && step ? (
          <StepFrameContext.Provider value={{ ...CHAT_FRAME, setPending }}>
            <div className="chat-step">
              <StepView step={step} answer={state.answers[step.id]} answers={state.answers} onAnswer={onAnswer} onDefer={onDefer} />
            </div>
          </StepFrameContext.Provider>
        ) : null}
      </div>
    );
  }

  // Karta zgody: stan wysyłki wprost ze sprawy.
  const sent = state.status === 'sent' || state.status === 'delivered';
  if (!latest) {
    return <p className="chat-msg bot chat-guide">{m.text}</p>;
  }
  const status = sender.sending ? t('Wysyłam…')
    : sent ? (
      <>
        <span className={state.reference ? 'sr-only' : undefined}>{fillTemplate(t(def.sentTitle), now, t.lang)}</span>
        {state.reference && (
          <dl className="consent-reference">
            <dt>{t(def.refLabel)}</dt>
            <dd lang="pl">{state.reference}</dd>
          </dl>
        )}
        <Button onClick={() => onOpenCase(caseId)}>{t('Otwórz sprawę')}</Button>
      </>
    )
    : state.status === 'notSent' ? t('Wysyłka nie dotarła do urzędu. Możesz wysłać ponownie.')
    : state.status === 'unknown' ? (
      <>
        <p>{t('Nie wiemy, czy dotarło.')}</p>
        {sender.checking ? <p>{t('Sprawdzanie…')}</p>
          : state.log[state.log.length - 1]?.type === 'checkedOffline' ? <p>{t('Nadal brak połączenia. Spróbuj za chwilę.')}</p> : null}
        <Button variant="tint" onClick={sender.check} disabled={sender.checking}>{t('Sprawdź status')}</Button>
      </>
    )
    : null;
  const rows = reviewRows(def, state, persona, now, t.lang);
  return (
    <div data-panel-id={m.id} className="chat-msg bot chat-guide" ref={focusRef} tabIndex={latest ? -1 : undefined}>
      <ConsentCard
        // Po wysłaniu nagłówek mówi, co się stało („Wysłane”, „Zapłacone”), a nie że karta czeka.
        heading={sent ? fillTemplate(t(def.sentTitle), now, t.lang) : t(def.kind === 'payment' ? 'Gotowe do zapłaty' : 'Gotowe do wysłania')}
        done={sent}
        title={fillTemplate(t(def.title), now, t.lang)}
        // Przy płatności pieniądze idą do odbiorcy z wiersza niżej, nie do urzędu, który wystawił mandat.
        // Gdy urząd stoi już w wierszu („Do kogo”), linijka „Do: …” tylko by go powtórzyła.
        to={def.kind === 'payment' || rows.some((r) => r.value === def.authority) ? undefined : def.authority}
        rows={rows.map((r) => ({ ...r, editable: Boolean(r.editStepId) && latest && state.status === 'draft' }))}
        confirmLabel={t(state.status === 'notSent' ? 'Wyślij ponownie' : def.confirmLabel, { kwota: def.amount?.(state.answers) ?? '' })}
        holdLabel={t(def.holdLabel)}
        note={fillTemplate(t(def.effect, { kwota: def.amount?.(state.answers) ?? '' }), now, t.lang)}
        status={status}
        canConfirm={latest && !sender.sending && canSubmit(def, state)}
        attempt={state.attempts}
        onConfirm={sender.submit}
        onEdit={(i) => { const id = def.review[i]?.editStepId; if (id) send({ type: 'edit', stepId: id }); }}
      />
    </div>
  );
}

/**
 * Karta zapłaty pozycji z Dziś (składki ZUS). Zapłacona pozycja trafia do `paid`: karta pokazuje „Zapłacone”,
 * a pozycja znika z Dziś. Wyjście z czatu w trakcie płacenia nic nie płaci, karta wraca do przytrzymania.
 */
export function PaymentMessage({ m, latest, outlet }: { m: ChatMessage; latest: boolean; outlet?: HTMLElement | null }) {
  const { persona, personaState, now, dispatch, state } = useApp();
  const t = useT();
  const [paying, setPaying] = useState(false);
  // Przelew bez sieci nie wychodzi: karta mówi to wprost i wraca do przytrzymania (`attempt` odświeża przycisk).
  const [failed, setFailed] = useState(0);
  const offline = useRef(state.settings.simulateOffline);
  offline.current = state.settings.simulateOffline;
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const focusRef = useCatchFocus(latest);
  const item = persona.today.find((i) => m.agent?.kind === 'payment' && i.id === m.agent.itemId);
  if (!item || item.amount === undefined) return null;
  const paid = personaState.paid.includes(item.id);
  const amount = formatPLN(item.amount);
  const pay = () => {
    setPaying(true);
    timer.current = setTimeout(() => {
      setPaying(false);
      if (offline.current) setFailed((n) => n + 1);
      else dispatch({ type: 'payItem', itemId: item.id });
    }, SEND_DELAY_MS);
  };
  const card = (
    <div data-panel-id={m.id} className="chat-msg bot chat-guide" ref={focusRef} tabIndex={-1}>
      <ConsentCard
        heading={t(paid ? 'Zapłacone' : 'Gotowe do zapłaty')}
        done={paid}
        title={fillTemplate(t(item.title), now, t.lang)}
        to="Zakład Ubezpieczeń Społecznych"
        rows={[
          { label: t('Kwota'), source: t('z rozliczenia składek w ZUS'), value: amount, editable: false },
          // Wartości kart zgody zostają po polsku jak dane spraw (`lang="pl"`).
          { label: t('Płatność'), source: t('domyślnie'), value: 'przelew natychmiastowy z Twojego banku', editable: false },
        ]}
        confirmLabel={t('Zapłać {amount}', { amount })}
        holdLabel={t('Przytrzymaj, żeby zapłacić')}
        note={t('Z Twojego konta zejdzie {amount}. Przelewu nie da się cofnąć.', { amount })}
        // Krótka karta: po zapłacie wystarcza nagłówek „Zapłacone”, który cały czas widać.
        status={paying ? t('Płacę…') : paid ? null
          : failed ? t('Brak połączenia. Przelew nie wyszedł, pieniądze są na Twoim koncie.') : null}
        canConfirm={!paid && !paying}
        attempt={failed}
        onConfirm={pay}
      />
    </div>
  );
  return outlet ? createPortal(card, outlet) : card;
}
