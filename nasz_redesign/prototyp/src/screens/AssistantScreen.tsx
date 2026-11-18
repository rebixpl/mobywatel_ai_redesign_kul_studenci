import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { scriptedProvider } from '../assistant/scripted';
import type { AssistantAction, AssistantProvider } from '../assistant/types';
import { CASES } from '../domain/cases';
import type { Persona } from '../domain/types';
import { fillTemplate } from '../lib/template';
import { useT } from '../i18n/useT';
import type { T } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { makeId, useOpenService } from '../state/effects';
import type { AssistantContext, ChatMessage } from '../state/types';
import { Icon } from '../ui/Icon';
import { NavBar } from '../ui/NavBar';
import { useNav } from './useNav';

/** Jak długo widać „Piszę…" przed odpowiedzią. */
export const TYPING_MS = 500;
const MAX_LENGTH = 500;
const provider: AssistantProvider = scriptedProvider;

function contextTitle(context: AssistantContext | undefined, persona: Persona, now: Date, t: T): string | null {
  if (context?.caseId) {
    const def = CASES[context.caseId];
    return def ? fillTemplate(t(def.title), now, t.lang) : null;
  }
  if (context?.documentId) return persona.documents.find((d) => d.id === context.documentId)?.title ?? null;
  return null;
}

function Message({ m, onAction }: { m: ChatMessage; onAction: (a: AssistantAction) => void }) {
  const t = useT();
  if (m.role === 'user') {
    return (
      <p className="chat-msg me">
        <span className="sr-only">{t('Ty:')} </span>
        <span>{m.text}</span>
      </p>
    );
  }
  return (
    <div className="chat-msg bot">
      <p>
        <span className="sr-only">{t('Asystent:')} </span>
        <span className="chat-text">{m.text}</span>
      </p>
      {m.sources?.length ? (
        <ul className="chat-src" aria-label={t('Źródła')}>
          {m.sources.map((s) => <li key={s.label}>{s.label}</li>)}
        </ul>
      ) : null}
      {m.actions?.length ? (
        <div className="chat-acts">
          {m.actions.map((a) => (
            <button key={a.label} type="button" className="n-btn tint" onClick={() => onAction(a)}>{a.label}</button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function AssistantScreen(p: { context?: AssistantContext; ask?: string }) {
  const { state, persona, personaState, dispatch, now } = useApp();
  const nav = useNav();
  const openService = useOpenService();
  const [context, setContext] = useState(p.context);
  const [draft, setDraft] = useState('');
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const t = useT();

  const chat = personaState.chat;
  const last = chat[chat.length - 1];
  // Ostatnie pytanie bez odpowiedzi: pokazujemy „Piszę…" i przygotowujemy odpowiedź.
  const waiting = last?.role === 'user';
  const title = contextTitle(context, persona, now, t);

  const send = (raw: string) => {
    const text = raw.trim().slice(0, MAX_LENGTH);
    if (!text || waiting) return;
    dispatch({ type: 'chatAppend', message: { id: makeId(Math.random), role: 'user', text, at: now.toISOString() } });
    setDraft('');
  };

  // Odpowiedź jako efekt ostatniej wiadomości: wyjście z ekranu albo wyczyszczenie rozmowy ją anuluje,
  // a pytanie, które zostało bez odpowiedzi, dostaje ją po powrocie.
  useEffect(() => {
    if (!last || last.role !== 'user') return;
    const ctrl = new AbortController();
    const input = { persona, caseStates: personaState.cases, context, history: chat.slice(0, -1), text: last.text, now, lang: t.lang };
    const timer = setTimeout(() => {
      void provider.reply(input, ctrl.signal).then((r) => {
        if (ctrl.signal.aborted) return;
        dispatch({
          type: 'chatAppend',
          message: { id: makeId(Math.random), role: 'assistant', text: r.text, at: now.toISOString(), sources: r.sources, actions: r.actions, mode: r.mode },
        });
      });
    }, TYPING_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
    // Celowo tylko `last?.id`: odpowiadamy raz na każdą wiadomość, nie przy każdej zmianie stanu.
  }, [last?.id]);

  // Pytanie przekazane z innego ekranu (np. z wyszukiwarki Usług) wysyłamy raz.
  useEffect(() => {
    if (p.ask && !asked.current) {
      asked.current = true;
      send(p.ask);
    }
    // Celowo tylko przy wejściu na ekran.
  }, []);

  useEffect(() => {
    if (chat.length === 0) return;
    // Po ramce, żeby powłoka zdążyła ustawić przewinięcie nowego ekranu.
    const id = requestAnimationFrame(() => endRef.current?.scrollIntoView?.({ block: 'end' }));
    return () => cancelAnimationFrame(id);
  }, [chat.length]);

  const focusField = () => fieldRef.current?.focus({ preventScroll: true });

  const act = (a: AssistantAction) => {
    const below = state.nav.stack[state.nav.stack.length - 2];
    nav.pop();
    switch (a.kind) {
      case 'openCase':
        if (below?.name !== 'case' || below.caseId !== a.caseId) nav.push({ name: 'case', caseId: a.caseId });
        return;
      case 'openDocument':
        if (below?.name !== 'document' || below.documentId !== a.documentId) nav.push({ name: 'document', documentId: a.documentId });
        return;
      case 'openService':
        openService(a.serviceId);
        return;
      case 'openTab':
        nav.tab(a.tab);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(draft);
    }
  };

  return (
    <div className="screen assistant">
      <h1 className="sr-only" tabIndex={-1}>{t('Asystent')}</h1>
      <NavBar
        title={t('Asystent')}
        onClose={nav.pop}
        trailing={
          <button type="button" className="chat-clear" aria-label={t('Wyczyść rozmowę')} disabled={chat.length === 0}
            onClick={() => { dispatch({ type: 'chatClear' }); focusField(); }}>
            {t('Wyczyść')}
          </button>
        }
      />
      <p className="chat-mode">
        <Icon name="assistant" />
        <span>{t('Tryb:')}</span> <b>{t(provider.label)}</b>
      </p>
      {title ? (
        <div className="chat-ctx">
          <span>{t('Pytasz o: {title}', { title })}</span>
          <button type="button" aria-label={t('Pytaj ogólnie')} onClick={() => { setContext(undefined); focusField(); }}>
            <Icon name="close" />
          </button>
        </div>
      ) : null}

      {chat.length === 0 ? (
        <div className="chat-empty">
          <p>{t('Jestem asystentem opartym na sztucznej inteligencji, nie człowiekiem. Pomagam znaleźć i zrozumieć Twoje sprawy. Niczego nie wysyłam bez Ciebie.')}</p>
          <div className="chat-sugg" role="group" aria-label={t('Przykładowe pytania')}>
            {persona.assistantSuggestions.map((s) => (
              // Podpowiedź wysyła tekst w języku interfejsu; dostawca dopasuje go do polskiej reguły.
              <button key={s} type="button" onClick={() => { send(t(s)); focusField(); }}>{t(s)}</button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="chat-log" role="log" aria-live="polite" aria-label={t('Rozmowa z asystentem')}>
        {chat.map((m) => <Message key={m.id} m={m} onAction={act} />)}
        {waiting ? <p className="chat-typing">{t('Piszę…')}</p> : null}
        <div ref={endRef} />
      </div>

      <form className="chat-compose" onSubmit={onSubmit}>
        <div className="chat-field">
          <label className="sr-only" htmlFor="chat-input">{t('Twoje pytanie')}</label>
          <textarea
            id="chat-input"
            ref={fieldRef}
            rows={1}
            maxLength={MAX_LENGTH}
            placeholder={t('Napisz pytanie')}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button type="submit" className="chat-send" aria-label={t('Wyślij')} disabled={!draft.trim() || waiting}>
            <Icon name="send" />
          </button>
        </div>
        <p className="chat-foot">{t('Odpowiedzi sztucznej inteligencji mogą zawierać błędy. Dane w prototypie są fikcyjne.')}</p>
      </form>
    </div>
  );
}
