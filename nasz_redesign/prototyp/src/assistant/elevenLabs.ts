import type { Lang } from '../i18n';
import { speechNumbers } from './speechNumbers';

const api = 'https://api.elevenlabs.io/v1';

export async function transcribe(key: string, audio: Blob, signal: AbortSignal) {
  const form = new FormData();
  form.set('model_id', 'scribe_v2');
  form.set('tag_audio_events', 'false');
  form.set('file', audio, audio.type.includes('mp4') ? 'voice.mp4' : 'voice.webm');
  const r = await fetch(api + '/speech-to-text', { method: 'POST', headers: { 'xi-api-key': key }, body: form, signal, redirect: 'error' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const data = await r.json();
  if (typeof data?.text !== 'string') throw new Error('Empty transcript');
  return data.text.trim() as string;
}

export async function voiceAudio(key: string, text: string, signal: AbortSignal, lang: Lang = 'pl') {
  const r = await fetch(api + '/text-to-speech/JBFqnCBsd6RMkjVDRZzb', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'xi-api-key': key },
    body: JSON.stringify({ text: speechNumbers(text, lang), model_id: 'eleven_multilingual_v2', apply_text_normalization: 'on' }), signal, redirect: 'error',
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.blob();
}
