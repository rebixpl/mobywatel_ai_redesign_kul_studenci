import { localeOf, type Lang } from '../i18n';

interface Alternative { transcript: string }
interface Result { isFinal: boolean; 0: Alternative }
interface Recognition {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
type RecognitionCtor = new () => Recognition;

/** Rozpoznawanie mowy przeglądarki (Chrome, Edge, Safari); w Firefoksie go nie ma i przyciski mikrofonu się nie pokazują. */
export function canListen(): boolean {
  return Boolean(ctor());
}
function ctor(): RecognitionCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Co się stało i co zrobić (klucze tłumaczeń). */
export interface MicProblem { title: string; hint: string }

/**
 * Komunikat dla osoby, gdy słuchanie się nie udało; null, gdy to nie błąd (cisza, przerwanie).
 * 'network': przeglądarka ma API, ale nie ma usługi rozpoznawania (Brave, Chromium bez usług Google).
 */
export function micProblem(code: string): MicProblem | null {
  if (code === 'not-allowed') return { title: 'Brak dostępu do mikrofonu', hint: 'Zezwól na mikrofon w ustawieniach strony.' };
  if (code === 'audio-capture') return { title: 'Nie widzę mikrofonu', hint: 'Sprawdź, czy jest podłączony.' };
  if (code === 'network' || code === 'service-not-allowed' || code === 'language-not-supported') {
    return { title: 'Ta przeglądarka nie rozpoznaje mowy', hint: 'Otwórz prototyp w Chrome albo Edge.' };
  }
  return code === 'no-speech' || code === 'aborted' ? null : { title: 'Nie udało się włączyć mikrofonu', hint: 'Spróbuj jeszcze raz.' };
}

export interface Listening {
  /** Kończy słuchanie; ostatni wynik jeszcze przychodzi, potem `onEnd`. */
  stop(): void;
  /** Przerywa bez wyniku i bez `onEnd` (wyjście z ekranu, wysłanie). */
  abort(): void;
}

/**
 * Słucha w języku interfejsu. `onText` dostaje cały dotąd rozpoznany tekst (z tymczasowymi wynikami),
 * `final`, gdy przeglądarka już go nie zmieni. `continuous`: dyktowanie trwa do `stop()`; bez niego kończy się po pauzie.
 * Błędy: 'not-allowed' (brak zgody na mikrofon), 'no-speech' (cisza), 'network' i inne.
 */
export function listen(
  lang: Lang, continuous: boolean,
  on: { onText: (text: string, final: boolean) => void; onEnd: () => void; onError?: (code: string) => void },
): Listening | undefined {
  const Rec = ctor();
  if (!Rec) return undefined;
  const r = new Rec();
  r.lang = localeOf(lang);
  r.continuous = continuous;
  r.interimResults = true;
  r.onresult = (e) => {
    const all = Array.from(e.results);
    on.onText(all.map((x) => x[0].transcript).join('').replace(/\s+/g, ' ').trim(), all.every((x) => x.isFinal));
  };
  r.onerror = (e) => on.onError?.(e.error);
  r.onend = on.onEnd;
  try {
    r.start();
  } catch {
    return undefined;
  }
  return {
    stop: () => r.stop(),
    abort: () => { r.onresult = null; r.onerror = null; r.onend = null; r.abort(); },
  };
}
