import { afterEach, expect, test, vi } from 'vitest';
import { TICK_GAP_MS, typingTick } from './typingSound';

afterEach(() => vi.unstubAllGlobals());

function fakeAudio(initialState = 'running') {
  const starts: number[] = [];
  let oscillators = 0;
  let fetches = 0;
  let resumes = 0;
  const node = () => ({ connect: (n: unknown) => n });
  class FakeContext {
    currentTime = 0;
    state = initialState;
    sampleRate = 44100;
    destination = {};
    resume() { resumes++; return Promise.resolve(); }
    createBuffer() { return { getChannelData: () => new Float32Array(1) }; }
    decodeAudioData() { return Promise.resolve({ duration: 0.045 }); }
    createBufferSource() { return { ...node(), buffer: null, playbackRate: { value: 1 }, start: (t: number) => starts.push(t) }; }
    createGain() { return { ...node(), gain: { value: 0 } }; }
    createOscillator() { oscillators++; return { ...node(), start: () => {}, stop: () => {} }; }
  }
  vi.stubGlobal('AudioContext', FakeContext);
  vi.stubGlobal('fetch', () => { fetches++; return Promise.resolve({ arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }); });
  return { starts, oscillators: () => oscillators, fetches: () => fetches, resumes: () => resumes };
}

test('stuk z pliku gra najwyżej raz na TICK_GAP_MS, plik ładuje się raz', async () => {
  const audio = fakeAudio();
  typingTick(0); // pierwszy stuk tylko ładuje plik
  await new Promise((r) => setTimeout(r, 0));
  typingTick(1000);
  typingTick(1000 + TICK_GAP_MS - 1);
  typingTick(1000 + TICK_GAP_MS);
  expect(audio.starts).toHaveLength(2);
  expect(audio.fetches()).toBe(1);
  // syntezowany ton brzmiał jak nuta („duszony klarnet”); gra nagrany stuk
  expect(audio.oscillators()).toBe(0);
});

test('bez Web Audio nic się nie dzieje', () => {
  vi.stubGlobal('AudioContext', undefined);
  expect(() => typingTick(5000)).not.toThrow();
});

test('wysłanie pytania (kliknięcie) odblokowuje audio i ładuje stuk przed odpowiedzią', async () => {
  vi.resetModules();
  const { typingTick: tick, unlockTypingSound: unlock } = await import('./typingSound');
  const audio = fakeAudio();
  unlock();
  expect(audio.resumes()).toBe(1);
  expect(audio.fetches()).toBe(1);
  // Safari odblokowuje dźwięk dopiero, gdy w kliknięciu coś faktycznie zagra: cicha próbka
  expect(audio.starts).toHaveLength(1);
  await new Promise((r) => setTimeout(r, 0));
  tick(1000); // pierwszy stuk odpowiedzi już gra
  expect(audio.starts).toHaveLength(2);
});

test('kontekst wstrzymany przez Safari („interrupted”) jest wznawiany przy stuku', async () => {
  vi.resetModules();
  const { typingTick: tick } = await import('./typingSound');
  const audio = fakeAudio('interrupted');
  tick(0);
  expect(audio.resumes()).toBe(1);
});
