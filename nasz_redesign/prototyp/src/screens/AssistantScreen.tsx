import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import { activeGuideId, guideCaseId, guideIntro, isGuideAnswer, nextGuideMessage } from '../assistant/guide';
import { DOC_SUGGESTIONS, matchRule, startCase, zusItem } from '../assistant/rules';
import { scriptedProvider } from '../assistant/scripted';
import type { RuleId } from '../assistant/rules';
import type { AnswerStat, AssistantAction, AssistantProvider } from '../assistant/types';
import { CASES } from '../domain/cases';
import { initialCaseState } from '../domain/caseEngine';
import { SERVICES } from '../domain/services';
import type { IconName, Persona, SourceLink } from '../domain/types';
import { formatShort } from '../lib/dates';
import { fillTemplate } from '../lib/template';
import { normalize } from '../lib/text';
import { useT } from '../i18n/useT';
import type { T } from '../i18n/useT';
import { useApp } from '../state/AppProvider';
import { makeId, useOpenService } from '../state/effects';
import type { AssistantContext, ChatMessage } from '../state/types';
import { AssistantFace } from '../ui/AssistantFace';
import { Icon } from '../ui/Icon';
import { SourceNote } from '../ui/SourceNote';
import { NavBar } from '../ui/NavBar';
import { EXIT_MS, Sheet, animates } from '../ui/Sheet';
import { CopyButton } from '../ui/CopyButton';
import { Group } from '../ui/Group';
import { Row } from '../ui/Row';
import { useNav } from './useNav';
import { GuideMessage, PaymentMessage, PlanMessage } from './chat/GuideMessage';
import { VoiceMode } from './chat/VoiceMode';
import { canListen, listen, micProblem, type Listening, type MicProblem } from './useDictation';

const FOLLOW_DISTANCE = 24;
/** Odstęp nad początkiem nowej wymiany, gdy staje na górze widoku (pod cieniem paska). */
const TURN_GAP = 16;
const MAX_LENGTH = 500;
/** Do MAX_LENGTH znaków, liczonych po całych znakach: `slice` przecinał emoji na końcu na pół („�”). */
const clip = (s: string) => Array.from(s).slice(0, MAX_LENGTH).join('');
const provider: AssistantProvider = scriptedProvider;
/** Tyle widać „Poprzednia rozmowa jest w historii.” z przyciskiem „Cofnij”. */
const UNDO_MS = 5000;
/** Ikona podpowiedzi według tematu pytania (reguła, która na nie odpowie); „załatw za mnie” ma znak AI. */
const TIP_ICON: Record<RuleId, IconName> = {
  'case-start': 'spark', 'case-what': 'letterAsk', 'case-ignore': 'deadline', 'case-how': 'steps', points: 'points',
  oc: 'insurance', inspection: 'inspection', 'id-valid': 'valid', student: 'valid', 'kdr-valid': 'valid',
  'kdr-extend': 'renew', 'kdr-discounts': 'discount', qr: 'qr', 'zus-pay': 'pay', zus: 'pay', lost: 'lost', sms: 'sms',
  'student-discounts': 'discount', renew: 'renew', sell: 'coin', crash: 'crash', pesel: 'userlock',
  service: 'question', hello: 'question', fallback: 'question', krk: 'shield', extract: 'extract', age: 'usercheck',
};
/** Przy sprawie: pytania, na które odpowiada każda sprawa (reguły case-what, case-how, case-ignore). */
const CASE_SUGGESTIONS = ['Załatw to za mnie', 'O co chodzi w tej sprawie?', 'Co mam zrobić?', 'Co będzie, jeśli tego nie zrobię?'];
/** Jedno zdanie o AI na starcie zamiast tytułu, dopisku i dymka, które mówiły to samo (AI Act art. 50). */
const AI_NOTE = 'Rozmawiasz ze sztuczną inteligencją. Może się pomylić, a płatność lub wysyłkę zatwierdzisz osobno.';

function contextTitle(context: AssistantContext | undefined, persona: Persona, now: Date, t: T): string | null {
  if (context?.caseId) {
    const def = CASES[context.caseId];
    return def ? fillTemplate(t(def.title), now, t.lang) : null;
  }
  if (context?.documentId) {
    const doc = persona.documents.find((d) => d.id === context.documentId);
    return doc ? t(doc.title) : null;
  }
  const service = context?.serviceId && SERVICES.find((s) => s.id === context.serviceId);
  return service ? t(service.title) : null;
}

const STREAM_FIRST = 3;
const STREAM_INTERVAL_MS = 40;
const STREAM_MAX_MS = 1120;

/** Liczby z procentem pogrubione, żeby dało się je wyłapać wzrokiem. */
function emphasize(line: string): ReactNode[] {
  return line.split(/(\d+(?:[.,]\d+)?\s?%)/u).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

/** Akapity i punkty „• ” jako prawdziwa lista (druga linia punktu z wcięciem); `cursor` stoi na końcu tekstu, który się dopisuje. */
function AnswerBody({ text, cursor }: { text: string; cursor?: boolean }) {
  const blocks: (string | string[])[] = [];
  for (const line of text.split('\n')) {
    const item = /^•\s?(.*)$/u.exec(line);
    const last = blocks[blocks.length - 1];
    if (item) Array.isArray(last) ? last.push(item[1] ?? '') : blocks.push([item[1] ?? '']);
    else if (line.trim()) blocks.push(line);
  }
  // Kursor obejmuje ostatni znak, żeby nie wisiał po spacji ani w pustej linii.
  const line = (s: string, last: boolean) => {
    const caret = cursor && last ? /(\S)(\s*)$/u.exec(s) : null;
    return caret
      ? <>{emphasize(s.slice(0, caret.index))}<span className="chat-stream-cursor">{caret[1]}</span>{caret[2]}</>
      : emphasize(s);
  };
  return (
    <>
      {blocks.map((b, i) => {
        const last = i === blocks.length - 1;
        return Array.isArray(b)
          ? <ul key={i}>{b.map((li, j) => <li key={j}><span>{line(li, last && j === b.length - 1)}</span></li>)}</ul>
          : <p key={i}>{line(b, last)}</p>;
      })}
    </>
  );
}

function StreamedText({ id, text, active, onGrow, onDone }: {
  id: string; text: string; active: boolean; onGrow: () => void; onDone: (id: string) => void;
}) {
  const chars = useMemo(() => Array.from(text), [text]);
  const [n, setN] = useState(STREAM_FIRST);
  useEffect(() => {
    if (!active) return;
    if (chars.length <= STREAM_FIRST) {
      onDone(id);
      return;
    }
    const step = Math.max(STREAM_FIRST, Math.ceil((chars.length - STREAM_FIRST) * STREAM_INTERVAL_MS / STREAM_MAX_MS));
    const started = performance.now();
    let frame = requestAnimationFrame(tick);

    function tick(time: number) {
      const count = STREAM_FIRST + Math.max(0, Math.floor((time - started) / STREAM_INTERVAL_MS)) * step;
      setN(count);
      if (count < chars.length) frame = requestAnimationFrame(tick);
      else onDone(id);
    }

    return () => cancelAnimationFrame(frame);
  }, [active, chars.length, id, onDone]);
  useLayoutEffect(onGrow, [n, onGrow]);

  const live = active && n < chars.length;
  return (
    <>
      <span className="sr-only">{text}</span>
      <div className={`chat-text chat-stream-part${live ? ' live' : ''}`} aria-hidden="true">
        <AnswerBody text={live ? chars.slice(0, n).join('') : text} cursor={live} />
      </div>
    </>
  );
}

/**
 * Liczba z odpowiedzi w karcie: punkty jako duża liczba i kratki limitu, data albo kwota jako duży napis.
 * Gdy tekst pod kartą podaje tę samą wartość, czytnik kartę pomija; gdy nie (termin sprawy, kwota składek), czyta ją.
 */
function StatView({ stat, text }: { stat: AnswerStat; text: string }) {
  const t = useT();
  if (stat.kind === 'list') {
    return (
      <div className="chat-stat">
        <small aria-hidden="true">{stat.label}</small>
        <ul className="chat-rows" aria-label={stat.label}>
          {stat.rows.map((r) => (
            <li key={r.title + r.value} data-tone={r.tone}>
              <span className="chat-rows-top"><b>{r.title}</b>{r.due ? <em>{r.due}</em> : null}</span>
              {r.days !== undefined && r.days <= 365 ? (
                // Pasek: ile minęło z roku ważności (OC i badanie są na rok), więc zapełnia się w miarę zbliżania terminu; pełny = termin.
                <span className="chat-bar" aria-hidden="true"><i style={{ width: `${Math.max(2, Math.min(100, 100 - Math.max(0, r.days) / 3.65))}%` }} /></span>
              ) : null}
              <span className="chat-rows-sub">
                {r.detail ? <span className="chat-plate">{r.detail}</span> : null}
                {r.note ? <span className="chat-rows-note">{r.note}</span> : null}
                <span className="chat-rows-date">{r.days !== undefined ? t('ważne do {date}', { date: r.value }) : r.value}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (stat.kind === 'figure') {
    return (
      <div className="chat-stat" data-tone={stat.tone} aria-hidden={text.includes(stat.value) || undefined}>
        <small>{stat.label}</small>
        <p className="chat-fig"><b>{stat.value}</b>{stat.due ? <em>{stat.due}</em> : null}</p>
      </div>
    );
  }
  return (
    <div className="chat-stat" data-tone={stat.tone} aria-hidden="true">
      <p><b>{stat.value}</b> <span>{t('z {max} punktów', { max: stat.max })}</span></p>
      <div className="chat-seg">
        {Array.from({ length: stat.max }, (_, i) => <i key={i} className={i < stat.value ? 'on' : undefined} />)}
      </div>
    </div>
  );
}

function Message({ m, stream, onGrow, onDone, onAction, onSource }: {
  m: ChatMessage; stream: boolean; onAction: (a: AssistantAction) => void; onSource: (l: SourceLink) => void;
  onGrow: () => void; onDone: (id: string) => void;
}) {
  const t = useT();
  // Raz ustalone: dymek, który się pisał, zostaje w tej samej budowie (czytnik nie słyszy go drugi raz).
  const [streamed] = useState(stream);
  // shortcut: ocena żyje tylko do zamknięcia rozmowy, nigdzie nie jest wysyłana; z prawdziwym modelem trafi do zgłoszeń.
  const [rate, setRate] = useState<'up' | 'down' | null>(null);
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
      <p className="chat-who" aria-hidden="true"><span className="ai-orb chat-av"><AssistantFace /></span>{t('Asystent AI')}</p>
      {m.stat ? <StatView stat={m.stat} text={m.text} /> : null}
      <div className="chat-answer">
        <span className="sr-only">{t('Asystent:')} </span>
        {streamed ? <StreamedText id={m.id} text={m.text} active={stream} onGrow={onGrow} onDone={onDone} /> : <div className="chat-text"><AnswerBody text={m.text} /></div>}
      </div>
      {!stream && m.sources?.length ? (
        <SourceNote sources={m.sources} onOpen={onSource} />
      ) : null}
      {!stream && m.actions?.length ? (
        <div className="chat-acts">
          {m.actions.map((a) => (
            <button key={a.label} type="button" className="n-btn tint" onClick={() => onAction(a)}>{a.label}</button>
          ))}
        </div>
      ) : null}
      {!stream ? (
        <div className="chat-rate">
          <button type="button" aria-label={t('Pomocna odpowiedź')} aria-pressed={rate === 'up'} onClick={() => setRate(rate === 'up' ? null : 'up')}><Icon name="up" /></button>
          <button type="button" aria-label={t('Niepomocna odpowiedź')} aria-pressed={rate === 'down'} onClick={() => setRate(rate === 'down' ? null : 'down')}><Icon name="down" /></button>
          <CopyButton value={m.text} label={t('Skopiuj odpowiedź')} />
          <span role="status">{rate ? t('Dziękujemy za ocenę.') : ''}</span>
        </div>
      ) : null}
    </div>
  );
}

function subscribeNetwork(change: () => void) {
  window.addEventListener('online', change);
  window.addEventListener('offline', change);
  return () => {
    window.removeEventListener('online', change);
    window.removeEventListener('offline', change);
  };
}

export function AssistantScreen(p: { context?: AssistantContext; ask?: string; start?: string }) {
  const { state, persona, personaState, dispatch, now } = useApp();
  const nav = useNav();
  const online = useSyncExternalStore(subscribeNetwork, () => navigator.onLine);
  const offline = state.settings.simulateOffline || !online;
  const openService = useOpenService();
  const [context, setContext] = useState(p.context);
  const [draft, setDraft] = useState('');
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const followEnd = useRef(true);
  const asked = useRef(false);
  const t = useT();
  const [closing, setClosing] = useState(false);
  // Id rozmowy odłożonej do historii przez „Nowa”: „Cofnij” przywraca ją na ekran.
  // `back`: „Cofnij” tylko po przycisku „Nowa”; rozmowa otwarta przyciskiem spoza czatu jest o czym innym, więc sama informacja.
  const [undo, setUndo] = useState<{ id: string; back: boolean; leaving?: boolean } | null>(null);
  // Arkusz nad rozmową: wszystkie podpowiedzi (✦ przy polu) albo historia rozmów.
  const [panel, setPanel] = useState<'tips' | 'history' | 'voice' | null>(null);
  // Dyktowanie do pola (mikrofon przy polu); tekst dopisuje się na żywo, drugie naciśnięcie kończy.
  const [dictating, setDictating] = useState(false);
  const [micNote, setMicNote] = useState<MicProblem | null>(null);
  const dictation = useRef<Listening | null>(null);
  const [mic] = useState(canListen);
  const panelOpen = useRef(false);
  panelOpen.current = panel !== null;
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Odpowiedź, która właśnie przyszła i dopisuje się na ekranie (po powrocie do rozmowy stare stoją od razu w całości).
  const [fresh, setFresh] = useState<string | null>(null);
  // Zapamiętany przy pierwszym renderze: chwilę później `inert` pod arkuszem zdejmuje z niego fokus.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  const chat = personaState.chat;
  const last = chat[chat.length - 1];
  // To, co już poszło do urzędu: widać na starcie rozmowy, żeby dało się do tego wrócić.
  const done = Object.values(CASES).filter((c) => c.personaId === persona.id && ['sent', 'delivered'].includes(personaState.cases[c.id]?.status ?? ''));
  // Ostatnie pytanie bez odpowiedzi: pokazujemy „Myślę…” i przygotowujemy odpowiedź.
  const waiting = last?.role === 'user' && !isGuideAnswer(last);
  // Sprawa prowadzona w rozmowie (z ostatniej wiadomości, która na nią wskazuje).
  const guided = guideCaseId(chat);
  const guidedDef = guided ? CASES[guided] : undefined;
  const guidedState = guidedDef && guidedDef.personaId === persona.id ? personaState.cases[guidedDef.id] ?? initialCaseState(guidedDef) : undefined;
  const guiding = guidedState?.status === 'draft';
  const title = contextTitle(context, persona, now, t);
  const docKind = context?.documentId ? persona.documents.find((d) => d.id === context.documentId)?.kind : undefined;
  // Sprawy wysłanej albo zapłaconej nie proponujemy drugi raz: ani jej załatwienia, ani pytań o termin i sposób.
  const settled = (caseId: string | undefined) => {
    const status = caseId ? personaState.cases[caseId]?.status : undefined;
    return status === 'sent' || status === 'delivered';
  };
  const inputOf = (s: string) => ({ persona, caseStates: personaState.cases, context, history: chat, text: s, now });
  const stale = (s: string) => {
    const input = inputOf(s);
    const rule = matchRule(input);
    if (rule === 'case-start') return settled(startCase(normalize(s), input));
    if (rule === 'zus' || rule === 'zus-pay') return personaState.paid.includes(zusItem(persona)?.id ?? '');
    return (rule === 'case-ignore' || rule === 'case-how') && settled(context?.caseId ?? guided ?? persona.heroCaseId);
  };
  const suggestions = (context?.caseId ? CASE_SUGGESTIONS : docKind ? DOC_SUGGESTIONS[docKind] : persona.assistantSuggestions).filter((s) => !stale(s));
  const askedTexts = new Set(chat.filter((m) => m.role === 'user' && !m.agent).map((m) => m.text));
  const tips = chat.length === 0 ? suggestions : suggestions.filter((s) => !askedTexts.has(t(s)));
  const followUps = !fresh && !guiding && last?.role === 'assistant' ? tips : [];
  // Nad polem tylko najważniejsza podpowiedź (pierwsza); wszystkie są pod ✦ przy polu.
  const chips = (chat.length === 0 ? suggestions : followUps).slice(0, 1);
  // Podpowiedź, po której agent sam zaczyna sprawę, ma znak AI.
  const agentAsk = (s: string) => startCase(normalize(s), { persona, context }) !== undefined;

  /** `fresh`: rozmowa właśnie odłożona do historii, więc niedokończona odpowiedź w niej nie blokuje pytania. */
  const send = (raw: string, fresh = false) => {
    const text = clip(raw.trim());
    if (offline || !text || (waiting && !fresh)) return;
    followEnd.current = true;
    setFresh(null);
    dispatch({ type: 'chatAppend', message: { id: makeId(Math.random), role: 'user', text, at: now.toISOString() } });
    dictation.current?.abort();
    dictation.current = null;
    setDictating(false);
    setDraft('');
    setUndo(null);
  };

  const dictate = () => {
    if (dictation.current) return dictation.current.stop();
    const base = draft.trim() ? `${draft.trim()} ` : '';
    setMicNote(null);
    dictation.current = listen(t.lang, true, {
      onText: (text) => setDraft(clip(base + text)),
      onError: (code) => setMicNote(micProblem(code)),
      onEnd: () => { dictation.current = null; setDictating(false); focusField(); },
    }) ?? null;
    setDictating(Boolean(dictation.current));
  };
  useEffect(() => {
    if (offline) {
      setPanel(null);
      dictation.current = null;
      setDictating(false);
      setFresh(null);
    }
    return () => dictation.current?.abort();
  }, [offline]);

  // Arkusz: zjazd w dół, potem zdjęcie ze stosu (bez ruchu od razu).
  // Ref, nie stan: Escape trzyma pierwszą wersję `close`, a drugie naciśnięcie nie może zdjąć ekranu pod spodem.
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const close = () => {
    if (exitTimer.current) return;
    if (!animates()) return nav.pop();
    setClosing(true);
    exitTimer.current = setTimeout(nav.pop, EXIT_MS);
  };

  // „Nowa”: bieżąca rozmowa idzie do historii, ekran zaczyna od nowa.
  const clear = () => {
    const id = makeId(Math.random);
    setUndo({ id, back: true });
    setFresh(null);
    followEnd.current = true;
    dispatch({ type: 'chatNew', id, at: now.toISOString() });
    focusField();
  };

  // Rozmowa z historii wraca na ekran; bieżąca, jeśli coś w niej jest, idzie do historii.
  const openChat = (id: string) => {
    setFresh(null);
    followEnd.current = true;
    dispatch({ type: 'chatOpen', id, newId: makeId(Math.random), at: now.toISOString() });
  };
  const restore = () => {
    if (undo) openChat(undo.id);
    setUndo(null);
  };

  // Informacja znika sama po UNDO_MS albo po kliknięciu, zawsze z krótkim zjazdem w dół.
  const dismissUndo = () => setUndo((u) => (u ? { ...u, leaving: true } : u));
  useEffect(() => {
    if (!undo) return;
    const id = undo.leaving
      ? setTimeout(() => setUndo(null), animates() ? EXIT_MS : 0)
      : setTimeout(dismissUndo, UNDO_MS);
    return () => clearTimeout(id);
  }, [undo]);

  // Jak arkusz: fokus na tytule, Escape zamyka, po zamknięciu fokus wraca do przycisku, który otworzył asystenta.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    const onKey = (e: globalThis.KeyboardEvent) => {
      // Otwarty arkusz zamyka się sam; asystent zostaje.
      if (e.key === 'Escape' && !panelOpen.current) close();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (exitTimer.current) clearTimeout(exitTimer.current);
      if (opener?.isConnected && !opener.closest('[inert]')) opener.focus({ preventScroll: true });
    };
  }, []);

  // Odpowiedź jako efekt ostatniej wiadomości: wyjście z ekranu albo wyczyszczenie rozmowy ją anuluje,
  // a pytanie, które zostało bez odpowiedzi, dostaje ją po powrocie.
  useEffect(() => {
    if (offline || !last || last.role !== 'user' || isGuideAnswer(last)) return;
    const ctrl = new AbortController();
    const input = { persona, caseStates: personaState.cases, paid: personaState.paid, extracts: personaState.extracts, context, history: chat.slice(0, -1), text: last.text, now, lang: t.lang };
    let timer: ReturnType<typeof setTimeout> | undefined;
    void provider.reply(input, ctrl.signal).then((r) => {
      if (ctrl.signal.aborted) return;
      const publish = () => {
        const id = makeId(Math.random);
        // Dopisuje się tylko zwykła odpowiedź. Plan agenta i karta płatności stoją od razu w całości,
        // a `fresh` bez dymka, który by je zakończył, blokowałby dopytania pod rozmową.
        if (animates() && !r.agent) setFresh(id);
        // Prośba o załatwienie sprawy: sprawa zaczyna się (albo wraca po wyjściu), zanim agent zada pierwsze pytanie.
        if (r.agent?.kind === 'intro') openCase(r.agent.caseId);
        dispatch({
          type: 'chatAppend',
          message: { id, role: 'assistant', text: r.text, at: now.toISOString(), sources: r.sources, actions: r.actions, mode: r.mode, agent: r.agent, stat: r.stat },
        });
      };
      if (r.simulatedThinkingMs) timer = setTimeout(publish, r.simulatedThinkingMs);
      else publish();
    });
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [last?.id, offline]);

  /** Sprawa gotowa do odpowiedzi w rozmowie: nowa się zaczyna, zakończona „nie” wraca. */
  const openCase = (caseId: string) => {
    const def = CASES[caseId];
    const caseState = def && (personaState.cases[def.id] ?? initialCaseState(def));
    if (caseState?.status === 'new') dispatch({ type: 'case', caseId, action: { type: 'start', at: now.toISOString() } });
    if (caseState?.status === 'exited') dispatch({ type: 'case', caseId, action: { type: 'reopen' } });
  };

  // Prośba spoza czatu (przycisk na innym ekranie) zaczyna nową rozmowę, żeby nie mieszała się ze starą
  // (np. karta mandatu z prowadzonej sprawy pod odpowiedzią o zgubionym prawie jazdy). Stara idzie do historii, z „Cofnij”.
  const startFresh = () => {
    if (!chat.length) return null;
    const id = makeId(Math.random);
    dispatch({ type: 'chatNew', id, at: now.toISOString() });
    return id;
  };

  // „Załatw z asystentem”: agent zaczyna sam (bez dymka człowieka). Raz, także w StrictMode.
  const started = useRef(false);
  useEffect(() => {
    const def = p.start ? CASES[p.start] : undefined;
    if (offline || !def || def.personaId !== persona.id || started.current) return;
    started.current = true;
    const at = now.toISOString();
    // Ta sama sprawa prowadzona już w bieżącej rozmowie: zostaje w niej.
    const archived = guideCaseId(chat) === def.id ? null : startFresh();
    const caseState = personaState.cases[def.id] ?? initialCaseState(def);
    openCase(def.id);
    const opened = caseState.status === 'new' ? { ...caseState, status: 'draft' as const } : caseState;
    dispatch({ type: 'chatAppend', message: {
      id: `intro:${def.id}:${chat.length}`, role: 'assistant', at,
      text: guideIntro(def, opened, persona, now, t.lang), agent: { kind: 'intro', caseId: def.id },
    } });
    if (archived) setUndo({ id: archived, back: false });
  }, [offline]);

  // Kolejny krok albo karta zgody, gdy stan sprawy albo rozmowa tego wymaga.
  useEffect(() => {
    if (offline || !guidedDef || !guidedState) return;
    const next = nextGuideMessage(guidedDef, guidedState, chat, now, t.lang);
    if (next) dispatch({ type: 'chatAppend', message: { id: next.id, role: 'assistant', text: next.text, at: now.toISOString(), agent: next.agent } });
  }, [chat, guidedState, guidedDef, offline]);

  // Pytanie przekazane z innego ekranu (np. z wyszukiwarki Usług) wysyłamy raz.
  useEffect(() => {
    if (!offline && p.ask && !asked.current) {
      asked.current = true;
      const archived = startFresh();
      send(p.ask, archived !== null);
      if (archived) setUndo({ id: archived, back: false });
    }
  }, [offline]);

  // Początek ostatniej wymiany: pytanie człowieka (też odpowiedź przyciskiem), a gdy agent zaczął sam, jego pierwsza wiadomość.
  let lastAsk = -1;
  let lastIntro = -1;
  chat.forEach((m, i) => {
    if (m.role === 'user') lastAsk = i;
    if (m.agent?.kind === 'intro') lastIntro = i;
  });
  const turn = useRef(-1);
  turn.current = lastIntro > lastAsk + 1 || lastAsk < 0 ? lastIntro : lastAsk;
  const seenTurn = useRef(-1);
  const autoTop = useRef(-1);
  // Nowa wymiana staje na górze widoku, żeby odpowiedź czytać od początku; dalej widok idzie za tekstem tylko do dna.
  const scrollToEnd = useCallback(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    if (turn.current !== seenTurn.current) {
      seenTurn.current = turn.current;
      followEnd.current = true;
    }
    if (!followEnd.current) return;
    const end = scroll.scrollHeight - scroll.clientHeight;
    const start = scroll.querySelector<HTMLElement>('.chat-log')?.children[turn.current] as HTMLElement | undefined;
    // offsetTop (od góry przewijanej treści), nie pozycja na ekranie: dymek, który wjeżdża, jest chwilowo przesunięty animacją.
    const top = start ? start.offsetTop - TURN_GAP : end;
    scroll.scrollTop = autoTop.current = Math.max(0, Math.min(end, top));
  }, []);
  const finishStream = useCallback((id: string) => {
    setFresh((current) => current === id ? null : current);
  }, []);
  useLayoutEffect(scrollToEnd, [last?.id, fresh, offline, scrollToEnd]);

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
        if (a.discounts) nav.sheet({ name: 'discounts', documentId: a.documentId });
        return;
      case 'openService':
        openService(a.serviceId);
        return;
      case 'openTab':
        nav.tab(a.tab);
        return;
      case 'openQr':
        if (below?.name !== 'document' || below.documentId !== a.documentId) nav.push({ name: 'document', documentId: a.documentId });
        nav.sheet({ name: 'documentQr', documentId: a.documentId });
        return;
      case 'openExtract':
        nav.push(a.pdf ? { name: 'pdf', extractId: a.extractId } : { name: 'extract', extractId: a.extractId });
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
    <div className={`assistant-layer${closing ? ' closing' : ''}`}>
    <div className="screen assistant">
      <h1 className="sr-only" tabIndex={-1} ref={headingRef}>{t('Asystent AI')}</h1>
      <NavBar
        title={t('Asystent AI')}
        onClose={close}
        trailing={offline ? undefined : <>
          {personaState.chats.length ? (
            <button type="button" className="n-circ glass chat-btn" aria-label={t('Historia rozmów')} onClick={() => setPanel('history')}>
              <Icon name="chatHistory" />
            </button>
          ) : null}
          {chat.length ? (
            <button type="button" className="n-circ glass chat-btn" aria-label={t('Nowa rozmowa')} onClick={clear}>
              <Icon name="chatNew" />
            </button>
          ) : null}
        </>}
      />
      {offline ? (
        <div className="empty-state centered-empty" role="status">
          <Icon name="wifiOff" />
          <h2>{t('Brak połączenia')}</h2>
          <p>{t('Połącz się z internetem, aby korzystać z asystenta.')}</p>
        </div>
      ) : <>
      <div className="assistant-scroll" ref={scrollRef} onScroll={({ currentTarget }) => {
        const { scrollHeight, scrollTop, clientHeight } = currentTarget;
        // Widok stoi tam, gdzie go postawiliśmy (albo na dnie): dalej idzie za odpowiedzią; przewinięty ręcznie zostaje.
        followEnd.current = Math.abs(scrollTop - autoTop.current) <= 2 || scrollHeight - scrollTop - clientHeight <= FOLLOW_DISTANCE;
      }}>
        {chat.length ? <p className="chat-foot">{t('Odpowiedzi sztucznej inteligencji mogą zawierać błędy.')}</p> : null}
        {title ? (
          <div className="chat-ctx">
            <span>{t('Pytasz o: {title}', { title })}</span>
            <button type="button" aria-label={t('Zapytaj o coś innego')} onClick={() => { setContext(undefined); focusField(); }}>
              <Icon name="close" />
            </button>
          </div>
        ) : null}

        {chat.length === 0 ? (
          <div className="chat-hello">
            <span className="ai-orb chat-hello-orb"><AssistantFace alive /></span>
            <h2>{t('W czym pomóc?')}</h2>
            <p>{t(AI_NOTE)}</p>
          </div>
        ) : null}
        {chat.length === 0 && done.length ? (
          <Group label={t('Załatwione z asystentem')}>
            {done.map((c) => (
              <Row key={c.id} icon={{ name: 'check', tint: 'green' }} title={fillTemplate(t(c.title), now, t.lang)}
                subtitle={`${t(c.sentTitle)} · ${personaState.cases[c.id]!.reference}`} chevron
                onClick={() => act({ kind: 'openCase', caseId: c.id, label: '' })} />
            ))}
          </Group>
        ) : null}

        <div className="chat-log" role="log" aria-live="polite" aria-label={t('Rozmowa z asystentem')}>
          {chat.map((m) => m.agent && (m.agent.kind === 'step' || m.agent.kind === 'consent' || m.agent.kind === 'exit' || m.agent.kind === 'paused') ? (
            <GuideMessage key={m.id} m={m} latest={activeGuideId(chat, m.agent.caseId) === m.id}
              onOpenCase={(caseId) => act({ kind: 'openCase', caseId, label: '' })} />
          ) : m.agent?.kind === 'payment' ? (
            <PaymentMessage key={m.id} m={m} latest={m.id === last?.id} />
          ) : m.agent?.kind === 'intro' ? (
            <PlanMessage key={m.id} m={m} />
          ) : (
            <Message key={m.id} m={m} stream={m.id === fresh} onGrow={scrollToEnd} onDone={finishStream}
              onAction={act} onSource={(l) => { nav.pop(); nav.openSource(l); }} />
          ))}
          {waiting ? <p className="chat-msg bot chat-thinking">{t('Myślę…')}</p> : null}
        </div>
      </div>

      <form className="chat-compose" onSubmit={onSubmit}>
        {undo ? (
          // Kliknięcie w dymek go zamyka (myszą i palcem); z klawiatury przycisk ✕.
          <div className={undo.leaving ? 'chat-undo out' : 'chat-undo'} role="status" onClick={dismissUndo}>
            <span>{t('Poprzednia rozmowa jest w historii.')}</span>
            {undo.back ? <button type="button" onClick={(e) => { e.stopPropagation(); restore(); }}>{t('Cofnij')}</button> : null}
            <button type="button" className="chat-undo-x" aria-label={t('Zamknij')}><Icon name="close" /></button>
          </div>
        ) : null}
        {micNote ? (
          <div className="chat-note" role="status">
            <span className="chat-note-ic"><Icon name="micOff" /></span>
            <p><b>{t(micNote.title)}</b> {t(micNote.hint)}</p>
            <button type="button" aria-label={t('Zamknij')} onClick={() => setMicNote(null)}><Icon name="close" /></button>
          </div>
        ) : null}
        {chips.length ? (
          <div className={chat.length ? 'chat-sugg chat-more' : 'chat-sugg'} role="group"
            aria-label={t(chat.length ? 'Możesz też zapytać' : 'Przykładowe pytania')}>
            {chips.map((s) => (
              // Podpowiedź wysyła pytanie bez otwierania klawiatury.
              <button key={s} type="button" className={agentAsk(s) ? 'ai-edge' : undefined} onClick={() => send(t(s))}>
                <Icon name={TIP_ICON[matchRule(inputOf(s))]} />{t(s)}
              </button>
            ))}
          </div>
        ) : null}
        <div className="chat-field">
          {tips.length ? (
            <button type="button" className="chat-tips" aria-label={t('Podpowiedzi')} onClick={() => setPanel('tips')}>
              <Icon name="tips" />
            </button>
          ) : null}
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
          {mic ? (
            <button type="button" className={`chat-mic${dictating ? ' on' : ''}`} aria-pressed={dictating}
              aria-label={t(dictating ? 'Zatrzymaj dyktowanie' : 'Dyktuj')} onClick={dictate}>
              <Icon name={dictating ? 'stop' : 'mic'} />
            </button>
          ) : null}
          {/* Jak w ChatGPT: puste pole zamiast „Wyślij” ma rozmowę głosową. */}
          {mic && !draft.trim() && !dictating ? (
            <button type="button" className="chat-send" aria-label={t('Rozmowa głosowa')} onClick={() => setPanel('voice')}>
              <Icon name="voice" />
            </button>
          ) : (
            <button type="submit" className="chat-send" aria-label={t('Wyślij')} disabled={!draft.trim() || waiting}>
              <Icon name="send" />
            </button>
          )}
        </div>
      </form>
      {panel === 'voice' ? <VoiceMode last={last} onSend={send} onClose={() => { setPanel(null); focusField(); }} /> : null}
      {panel === 'tips' ? (
        <Sheet title={t('Podpowiedzi')} onClose={() => setPanel(null)}>
          <Group>
            {tips.map((s) => (
              <Row key={s} icon={{ name: TIP_ICON[matchRule(inputOf(s))], tint: 'violet' }} title={t(s)} onClick={() => { setPanel(null); send(t(s)); }} />
            ))}
          </Group>
        </Sheet>
      ) : null}
      {panel === 'history' ? (
        <Sheet title={t('Historia rozmów')} onClose={() => setPanel(null)}>
          <Group>
            {personaState.chats.map((c) => {
              const at = new Date(c.at);
              return (
                <Row key={c.id} icon={{ name: 'history', tint: 'burgundy' }} title={fillTemplate(t(c.title), now, t.lang)} chevron
                  subtitle={`${formatShort(at, t.lang)}, ${at.toLocaleTimeString(t.lang, { hour: '2-digit', minute: '2-digit' })}`}
                  onClick={() => { setPanel(null); openChat(c.id); }} />
              );
            })}
          </Group>
        </Sheet>
      ) : null}
      </>}
    </div>
    </div>
  );
}
