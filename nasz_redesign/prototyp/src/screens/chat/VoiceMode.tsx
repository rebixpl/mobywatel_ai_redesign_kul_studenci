import { useEffect, useRef, useState } from 'react';
import { useT } from '../../i18n/useT';
import type { ChatMessage } from '../../state/types';
import { AssistantFace } from '../../ui/AssistantFace';
import { Icon } from '../../ui/Icon';
import { listen, micProblem, type Listening, type MicProblem } from '../useDictation';
import { say, stopSpeech } from '../useSpeech';

type Phase = 'listening' | 'thinking' | 'speaking';

/** Tekst odpowiedzi do przeczytania: bez znaczników formatowania. */
const plain = (text: string) => text.replace(/[*_#`>]/g, '').replace(/\s+/g, ' ').trim();

/**
 * Rozmowa głosowa jak w ChatGPT: słucha, wysyła pytanie do tej samej rozmowy, czyta odpowiedź i znów słucha,
 * aż ktoś zamknie. Pytania i odpowiedzi zostają w czacie pod spodem.
 * shortcut: odpowiedź czyta głos systemu (albo, bez polskiego głosu, tylko udaje mówienie przez czas zależny od długości);
 * głos ElevenLabs podłączyć tu, w `speak`, gdy będzie miejsce na klucz poza przeglądarką.
 */
export function VoiceMode({ last, onSend, onClose }: { last: ChatMessage | undefined; onSend: (text: string) => void; onClose: () => void }) {
  const t = useT();
  const [phase, setPhase] = useState<Phase>('listening');
  const [muted, setMuted] = useState(false);
  const [heard, setHeard] = useState('');
  const [said, setSaid] = useState('');
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const seen = useRef(last?.id);
  const firstRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Słuchanie: po pauzie przeglądarka kończy; z tekstem idzie pytanie, po ciszy słucha od nowa.
  useEffect(() => {
    if (phase !== 'listening' || muted) return;
    let rec: Listening | undefined;
    let got = '';
    let stopped = false;
    const start = () => {
      setHeard('');
      got = '';
      rec = listen(t.lang, false, {
        onText: (text, final) => { setHeard(text); if (final) got = text; },
        onError: (code) => {
          const text = micProblem(code);
          if (!text) return;
          stopped = true;
          setProblem(text);
          setMuted(true);
        },
        onEnd: () => {
          if (stopped) return;
          if (got) { setPhase('thinking'); onSend(got); } else start();
        },
      });
    };
    start();
    return () => { stopped = true; rec?.abort(); };
  }, [phase, muted]);

  // Nowa odpowiedź po pytaniu: czytamy ją.
  useEffect(() => {
    if (phase !== 'thinking' || !last || last.role !== 'assistant' || last.id === seen.current) return;
    seen.current = last.id;
    setSaid(plain(last.text));
    setPhase('speaking');
  }, [last?.id, phase]);

  useEffect(() => {
    if (phase !== 'speaking') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = () => setPhase((p) => (p === 'speaking' ? 'listening' : p));
    if (!say(said, t.lang, next)) timer = setTimeout(next, Math.min(9000, 1200 + said.length * 45));
    return () => { clearTimeout(timer); stopSpeech(); };
  }, [phase]);

  const status = phase === 'speaking' ? t('Mówię…') : phase === 'thinking' ? t('Myślę…')
    : muted ? t(problem?.title ?? 'Mikrofon wyłączony') : t('Słucham…');
  const caption = phase === 'speaking' ? said : muted && problem ? t(problem.hint) : heard;

  return (
    <div className={`voice ${phase}${muted ? ' muted' : ''}`} role="dialog" aria-modal="true" aria-label={t('Rozmowa głosowa')}>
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
      <div className="voice-bar">
        <button ref={firstRef} type="button" className={`voice-btn${muted ? ' on' : ''}`} aria-pressed={muted}
          aria-label={t('Wycisz mikrofon')} onClick={() => { setProblem(null); setMuted((m) => !m); }}>
          <Icon name={muted ? 'micOff' : 'mic'} />
        </button>
        <button type="button" className="voice-btn voice-end" aria-label={t('Zakończ rozmowę głosową')} onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
    </div>
  );
}
