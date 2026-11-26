import { useCallback, useEffect, useState } from 'react';
import { localeOf, type Lang } from '../i18n';
import { useLang } from '../state/AppProvider';

function voiceFor(lang: Lang): SpeechSynthesisVoice | null {
  try {
    return window.speechSynthesis?.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang)) ?? null;
  } catch {
    return null;
  }
}

/**
 * Czytanie na głos, tylko gdy przeglądarka ma głos w danym języku.
 * `forLang`: język czytanego tekstu (pytania w sprawach są po polsku); domyślnie język interfejsu.
 */
/** Przerywa czytanie (bez syntezy mowy nic nie robi). */
export function stopSpeech() {
  try { window.speechSynthesis?.cancel(); } catch { /* bez syntezy mowy */ }
}

/**
 * Czyta tekst głosem systemu i woła `onEnd` po skończeniu (także po przerwaniu).
 * Bez głosu w tym języku nic nie mówi i zwraca false.
 */
export function say(text: string, lang: Lang, onEnd: () => void): boolean {
  const voice = voiceFor(lang);
  if (!voice) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = localeOf(lang);
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
  return true;
}

export function useSpeech(forLang?: Lang): { available: boolean; speak: (text: string) => void } {
  const current = useLang();
  const lang = forLang ?? current;
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(() => voiceFor(lang));
  useEffect(() => {
    setVoice(voiceFor(lang));
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!synth?.addEventListener) return;
    const update = () => setVoice(voiceFor(lang));
    synth.addEventListener('voiceschanged', update);
    return () => synth.removeEventListener('voiceschanged', update);
  }, [lang]);
  // Wyjście z ekranu (także przy zmianie osoby) przerywa czytanie.
  useEffect(() => stopSpeech, []);
  const speak = useCallback((text: string) => {
    if (!voice) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = localeOf(lang);
    synth.speak(u);
  }, [voice, lang]);
  return { available: voice !== null, speak };
}
