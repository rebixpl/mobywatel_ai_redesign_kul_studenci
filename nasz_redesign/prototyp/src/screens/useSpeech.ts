import { useCallback, useEffect, useState } from 'react';

function polishVoice(): SpeechSynthesisVoice | null {
  try {
    return window.speechSynthesis?.getVoices().find((v) => v.lang.toLowerCase().startsWith('pl')) ?? null;
  } catch {
    return null;
  }
}

/** Czytanie na głos, tylko gdy przeglądarka ma polski głos. */
export function useSpeech(): { available: boolean; speak: (text: string) => void } {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(() => polishVoice());
  useEffect(() => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!synth?.addEventListener) return;
    const update = () => setVoice(polishVoice());
    synth.addEventListener('voiceschanged', update);
    return () => synth.removeEventListener('voiceschanged', update);
  }, []);
  // Wyjście z ekranu (także przy zmianie osoby) przerywa czytanie.
  useEffect(() => () => {
    try { window.speechSynthesis?.cancel(); } catch { /* bez syntezy mowy */ }
  }, []);
  const speak = useCallback((text: string) => {
    if (!voice) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    synth.speak(u);
  }, [voice]);
  return { available: voice !== null, speak };
}
