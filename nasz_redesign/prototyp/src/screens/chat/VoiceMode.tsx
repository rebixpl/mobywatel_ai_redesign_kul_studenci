import { useConnections } from '../../assistant/Connections';
import { transcribe, voiceAudio } from '../../assistant/elevenLabs';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '../../i18n/useT';
import type { ChatMessage } from '../../state/types';
import { AssistantFace } from '../../ui/AssistantFace';
import { Icon } from '../../ui/Icon';
import { listen, micProblem, type Listening, type MicProblem } from '../useDictation';
import { proseLanguage } from '../../assistant/language';
import { answerProse } from './answerProse';
import { say, stopSpeech } from '../useSpeech';

type Phase = 'listening' | 'thinking' | 'speaking';

const speechOnly = (text: string) => /^(?:\s*(?:\[[^\]]*\]|\([^()]*\))\s*)+$/u.test(text) ? '' : text.trim();

/**
 * Rozmowa głosowa jak w ChatGPT: słucha, wysyła pytanie do tej samej rozmowy, czyta odpowiedź i znów słucha,
 * aż ktoś zamknie. Pytania i odpowiedzi zostają w czacie pod spodem.
 */
export function VoiceMode({ last, onSend, onClose, caseTitle, stepLabel, result, resultText, cardRef, cardId, guideSpeech, receipt }: {
  last: ChatMessage | undefined; onSend: (text: string) => void; onClose: () => void;
  result?: ReactNode; resultText?: string; caseTitle?: string; stepLabel?: string; cardId?: string; cardRef: (node: HTMLDivElement | null) => void; guideSpeech?: string; receipt?: string;
}) {
  const t = useT();
  const { voiceKey } = useConnections();
  const recorder = useRef<MediaRecorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const voiceError = () => {
    setProblem({ title: 'Błąd połączenia głosowego', hint: 'Sprawdź klucz ElevenLabs, uprawnienia i limit konta.' });
    setMuted(true);
    setPhase('listening');
  };
  const [phase, setPhase] = useState<Phase>('listening');
  const [muted, setMuted] = useState(false);
  const [heard, setHeard] = useState('');
  const [said, setSaid] = useState('');
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const seen = useRef(last?.agent ? undefined : last?.id);
  const cardScroll = useRef<HTMLElement>(null);
  useEffect(() => { if (cardScroll.current) cardScroll.current.scrollTop = 0; }, [cardId, last?.id]);
  useEffect(() => {
    const el = cardScroll.current;
    if (!el) return;
    const edges = () => {
      el.style.setProperty('--fade-top', el.scrollTop > 1 ? '18px' : '0px');
      el.style.setProperty('--fade-bottom', el.scrollHeight - el.clientHeight - el.scrollTop > 1 ? '24px' : '0px');
    };
    edges();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(edges) : undefined;
    for (const node of [el, ...el.children]) observer?.observe(node);
    el.addEventListener('scroll', edges, { passive: true });
    return () => { observer?.disconnect(); el.removeEventListener('scroll', edges); };
  }, [cardId, last?.id, caseTitle, Boolean(result)]);
  const lastReceipt = useRef(receipt);
  const sendRef = useRef(onSend);
  sendRef.current = onSend;
  const firstRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !firstRef.current?.closest('.voice')?.querySelector('.sheet-layer')) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Słuchanie: po pauzie przeglądarka kończy; z tekstem idzie pytanie, po ciszy słucha od nowa.
  useEffect(() => {
    if (phase !== 'listening' || muted || voiceKey) return;
    let rec: Listening | undefined;
    let got = '';
    let stopped = false;
    const start = () => {
      setHeard('');
      got = '';
      rec = listen(t.lang, false, {
        onText: (text, final) => { setHeard(text); if (final) got = speechOnly(text); },
        onError: (code) => {
          const text = micProblem(code);
          if (!text) return;
          stopped = true;
          setProblem(text);
          setMuted(true);
        },
        onEnd: () => {
          if (stopped) return;
          if (got) { setPhase('thinking'); sendRef.current(got); } else start();
        },
      });
    };
    start();
    return () => { stopped = true; rec?.abort(); };
  }, [phase, muted, voiceKey, t.lang, last?.id]);

  useEffect(() => {
    if (!voiceKey || phase !== 'listening' || muted) return;
    const ctrl = new AbortController();
    let stream: MediaStream | undefined;
    let limit: ReturnType<typeof setTimeout> | undefined;
    setHeard('');
    const release = () => stream?.getTracks().forEach(track => track.stop());
    async function record() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (ctrl.signal.aborted) { release(); return; }
        const rec = new MediaRecorder(stream);
        recorder.current = rec;
        const chunks: Blob[] = [];
        rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        rec.onerror = () => { if (!ctrl.signal.aborted) voiceError(); };
        rec.onstop = async () => {
          release();
          clearTimeout(limit);
          if (ctrl.signal.aborted) return;
          setRecording(false);
          setTranscribing(true);
          try {
            const text = await transcribe(voiceKey, new Blob(chunks, { type: rec.mimeType }),
              AbortSignal.any([ctrl.signal, AbortSignal.timeout(45000)]));
            if (ctrl.signal.aborted) return;
            const spoken = speechOnly(text);
            if (!spoken) { void record(); return; }
            setHeard(spoken);
            setPhase('thinking');
            sendRef.current(spoken);
          } catch { if (!ctrl.signal.aborted) voiceError(); }
          finally { if (!ctrl.signal.aborted) setTranscribing(false); }
        };
        rec.start();
        setRecording(true);
        limit = setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 60000);
      } catch (error) {
        release();
        if (ctrl.signal.aborted) return;
        setProblem(micProblem(error instanceof DOMException && error.name === 'NotAllowedError' ? 'not-allowed' : 'audio-capture'));
        setMuted(true);
      }
    }
    void record();
    return () => {
      ctrl.abort();
      clearTimeout(limit);
      if (recorder.current?.state === 'recording') recorder.current.stop();
      recorder.current = null;
      release();
      setRecording(false);
      setTranscribing(false);
    };
  }, [voiceKey, phase, muted, t.lang, last?.id]);

  // Nowa odpowiedź po pytaniu: czytamy ją.
  useEffect(() => {
    if (receipt && receipt !== lastReceipt.current) {
      lastReceipt.current = receipt;
      seen.current = last?.id;
      setSaid(receipt);
      setPhase('speaking');
      return;
    }
    if (!last || last.role !== 'assistant' || last.id === seen.current || last.agent?.kind === 'intro') return;
    seen.current = last.id;
    setSaid(resultText ?? answerProse(guideSpeech ?? last.text));
    setPhase('speaking');
  }, [last?.id, guideSpeech, receipt, resultText]);

  useEffect(() => {
    if (phase !== 'speaking') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const next = () => !stopped && setPhase((p) => (p === 'speaking' ? 'listening' : p));
    const language = proseLanguage(said) ?? t.lang;
    if (voiceKey) {
      const ctrl = new AbortController();
      const audio = new Audio();
      let url = '';
      void voiceAudio(voiceKey, said, AbortSignal.any([ctrl.signal, AbortSignal.timeout(45000)]), language).then(blob => {
        if (ctrl.signal.aborted) return;
        url = URL.createObjectURL(blob);
        audio.onended = next;
        audio.onerror = voiceError;
        audio.src = url;
        return audio.play();
      }).catch(() => { if (!ctrl.signal.aborted) voiceError(); });
      return () => { ctrl.abort(); audio.onended = null; audio.onerror = null; audio.pause(); if (url) URL.revokeObjectURL(url); };
    }
    if (!say(said, language, next)) timer = setTimeout(next, Math.min(9000, 1200 + said.length * 45));
    return () => { stopped = true; clearTimeout(timer); stopSpeech(); };
  }, [phase, voiceKey, said, t.lang]);

  const status = phase === 'speaking' ? t('Mówię…') : transcribing ? t('Rozpoznaję mowę…') : phase === 'thinking' ? t('Myślę…')
    : muted ? t(problem?.title ?? 'Mikrofon wyłączony') : t('Słucham…');
  const shownOnCard = said === resultText || (last?.agent?.kind === 'step' && last.id === cardId);
  const caption = phase === 'speaking' ? (shownOnCard ? '' : said) : muted && problem ? t(problem.hint) : heard;

  return (
    <div className={`voice ${caseTitle || result ? 'with-case ' : ''}${phase}${muted ? ' muted' : ''}`} role="dialog" aria-modal="true" aria-label={t('Rozmowa głosowa')}>
      <div className="voice-stage">
        {phase === 'speaking' ? (
          // Jak w ChatGPT: dotknięcie kuli przerywa odpowiedź i asystent znów słucha.
          <button type="button" className="ai-orb voice-orb" aria-label={t('Przerwij odpowiedź')} onClick={() => setPhase('listening')}>
            <AssistantFace alive />
          </button>
        ) : (
          <span className="ai-orb voice-orb"><AssistantFace alive /></span>
        )}
        <p className="voice-status" role="status">{status}</p>
        <p className="voice-text" lang={phase === 'speaking' ? undefined : t.lang}>{caption}</p>
      </div>
      {(caseTitle || result) && <section className="voice-case" ref={cardScroll} aria-label={caseTitle ? [caseTitle, stepLabel].filter(Boolean).join('. ') : t('Asystent AI')}>
        {result}
        <div ref={cardRef} />
      </section>}
      <div className="voice-bar">
        <button ref={firstRef} type="button" className={`voice-btn${muted ? ' on' : ''}`} aria-pressed={muted}
          aria-label={t('Wycisz mikrofon')} onClick={() => { setProblem(null); setMuted((m) => !m); }}>
          <Icon name={muted ? 'micOff' : 'mic'} />
        </button>
        {recording && <button type="button" className="n-btn tint" onClick={() => { if (recorder.current?.state === 'recording') recorder.current.stop(); }}>{t('Wyślij nagranie')}</button>}
        <button type="button" className="voice-btn voice-end" aria-label={t('Zakończ rozmowę głosową')} onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
    </div>
  );
}
