import stukUrl from '../assets/dzwieki/stuk.mp3';

/** Najkrótsza przerwa między stukami, żeby szybkie pisanie nie zlewało się w terkot. */
export const TICK_GAP_MS = 80;

let ctx: AudioContext | null = null;
let buffer: AudioBuffer | null = null;
let loading = false;
let last = -Infinity;

/** Starsze Safari ma tylko webkitAudioContext. */
type AudioCtor = typeof AudioContext;
const audioCtor = (): AudioCtor | undefined =>
  typeof AudioContext !== 'undefined' ? AudioContext
    : typeof window !== 'undefined' ? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext : undefined;

/** Kontekst audio i wczytanie stuku; null bez Web Audio (testy, stare przeglądarki). */
function prepare(): AudioContext | null {
  const Ctor = audioCtor();
  if (!ctx && !Ctor) return null;
  ctx ??= new Ctor!();
  // Safari zawiesza kontekst nie tylko jako „suspended”, ale też „interrupted”
  if (ctx.state !== 'running') void ctx.resume();
  if (!buffer && !loading) {
    loading = true;
    const audio = ctx;
    fetch(stukUrl)
      .then((r) => r.arrayBuffer())
      .then((data) => audio.decodeAudioData(data))
      .then((decoded) => { buffer = decoded; })
      .catch(() => { loading = false; });
  }
  return ctx;
}

/**
 * Wywołać w obsłudze kliknięcia (wysłanie pytania): Safari i Chrome pozwalają
 * włączyć dźwięk tylko wtedy, a stuk zdąży się wczytać przed odpowiedzią.
 */
export function unlockTypingSound(): void {
  try {
    const audio = prepare();
    if (!audio) return;
    void audio.resume();
    // Safari odblokowuje dźwięk dopiero, gdy w kliknięciu coś faktycznie zagra: jedna cicha próbka
    const silent = audio.createBufferSource();
    silent.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    silent.connect(audio.destination);
    silent.start(0);
  } catch {
    // bez dźwięku asystent działa tak samo
  }
}

/**
 * Cichy stuk palca w szybkę, gdy asystent dopisuje tekst. Nagranie z ElevenLabs,
 * przycięte do 45 ms (src/assets/dzwieki/stuk.mp3).
 */
export function typingTick(now: number): void {
  if (now - last < TICK_GAP_MS) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  try {
    const audio = prepare();
    if (!audio || !buffer) return;
    last = now;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    // lekka różnica między stukami, żeby nie brzmiały jak metronom
    source.playbackRate.value = 0.92 + Math.random() * 0.16;
    source.connect(audio.destination);
    source.start(audio.currentTime);
  } catch {
    // dźwięk to dodatek: błąd audio nie może zatrzymać odpowiedzi
  }
}
