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
import { ConsentCard } from '../../ui/ConsentCard';
import { Icon } from '../../ui/Icon';
import { StepView } from '../FlowScreen';
import { StepFrameContext } from '../steps/StepFrame';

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

/** Ramka kroku w czacie: bez nagłówka, linków i „Zapisz i wyjdź” (rozmowa sama jest zapisem). */
const CHAT_FRAME = { head: null, links: null, foot: null };

/**
 * Dymek prowadzący sprawę: pytanie kroku albo karta zgody. Wszystko liczy się ze stanu sprawy,
 * a odpowiedzi idą tym samym reduktorem co na ekranie kroków. Odpowiadać można tylko w najnowszym dymku.
 */
export function GuideMessage({ m, latest, onOpenCase }: { m: ChatMessage; latest: boolean; onOpenCase: (caseId: string) => void }) {
  const agent = m.agent!;
  const caseId = 'caseId' in agent ? agent.caseId : '';
  const { persona, now, dispatch } = useApp();
  const { def, state, send } = useCase(caseId);
  const sender = useSubmitCase(caseId);
  const t = useT();
  const at = () => now.toISOString();
  const focusRef = useCatchFocus(latest);

  if (agent.kind === 'step') {
    const step = def.steps.find((s) => s.id === agent.stepId);
    const active = latest && state.status === 'draft' && def.steps[state.stepIndex]?.id === agent.stepId;
    const exited = latest && state.status === 'exited' && state.exitStepId === agent.stepId && step?.kind === 'confirm' ? step : null;
    const onAnswer = (answer: Answer) => {
      send({ type: 'answer', stepId: agent.stepId, answer, at: at() });
      dispatch({ type: 'chatAppend', message: {
        id: makeId(Math.random), role: 'user', text: step ? answerText(step, answer, now, t) : '', at: at(),
        agent: { kind: 'answer', caseId, stepId: agent.stepId },
      } });
    };
    const onDefer = () => {
      send({ type: 'saveAndExit', at: at() });
      dispatch({ type: 'chatAppend', message: {
        id: makeId(Math.random), role: 'assistant', text: t('Zapisałem szkic. Wróć, gdy sprawdzisz fakturę.'), at: at(),
        agent: { kind: 'paused', caseId },
      } });
    };
    return (
      <div className="chat-msg bot chat-guide" ref={focusRef} tabIndex={latest ? -1 : undefined}>
        <span className="sr-only">{t('Asystent:')} </span>
        <p className="chat-q" lang="pl">{m.text}</p>
        {active && step ? (
          <StepFrameContext.Provider value={CHAT_FRAME}>
            <div className="chat-step">
              <StepView step={step} answer={state.answers[step.id]} answers={state.answers} onAnswer={onAnswer} onDefer={onDefer} />
            </div>
          </StepFrameContext.Provider>
        ) : null}
        {exited ? (
          <div className="chat-exit" lang="pl">
            <b>{exited.exit.title}</b>
            <p>{fillTemplate(exited.exit.body, now)}</p>
          </div>
        ) : null}
      </div>
    );
  }

  // Karta zgody: stan wysyłki wprost ze sprawy.
  const sent = state.status === 'sent' || state.status === 'delivered';
  const status = sender.sending ? t('Wysyłam…')
    : sent ? (
      <>
        <p><Icon name="check" /> <b>{fillTemplate(t(def.sentTitle), now, t.lang)}</b></p>
        {state.reference ? <p>{t(def.refLabel)}: <span lang="pl">{state.reference}</span></p> : null}
        <Button variant="tint" onClick={() => onOpenCase(caseId)}>{t('Otwórz sprawę')}</Button>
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
  return (
    <div className="chat-msg bot chat-guide" ref={focusRef} tabIndex={latest ? -1 : undefined}>
      <ConsentCard
        heading={t(def.kind === 'payment' ? 'Gotowe do zapłaty' : 'Gotowe do wysłania')}
        title={fillTemplate(t(def.title), now, t.lang)}
        to={def.authority}
        rows={reviewRows(def, state, persona, now, t.lang).map((r) => ({ ...r, editable: Boolean(r.editStepId) && latest && state.status === 'draft' }))}
        confirmLabel={t(state.status === 'notSent' ? 'Wyślij ponownie' : def.confirmLabel)}
        holdLabel={t(def.holdLabel)}
        note={fillTemplate(t(def.effect), now, t.lang)}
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
export function PaymentMessage({ m, latest }: { m: ChatMessage; latest: boolean }) {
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
  return (
    <div className="chat-msg bot chat-guide" ref={focusRef} tabIndex={-1}>
      <ConsentCard
        heading={t('Gotowe do zapłaty')}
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
        status={paying ? t('Płacę…') : paid ? <p><Icon name="check" /> <b>{t('Zapłacone')}</b></p>
          : failed ? t('Brak połączenia. Przelew nie wyszedł, pieniądze są na Twoim koncie.') : null}
        canConfirm={!paid && !paying}
        attempt={failed}
        onConfirm={pay}
      />
    </div>
  );
}
