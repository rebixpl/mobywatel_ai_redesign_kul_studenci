import { useEffect, useRef, useState } from 'react';
import { useConnections } from '../assistant/Connections';
import { connectModel } from '../assistant/live';

export function ConnectionPanel() {
  const { model, setModel, voiceKey, setVoiceKey } = useConnections();
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [voice, setVoice] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController>();
  useEffect(() => () => { pending.current?.abort(); pending.current = undefined; }, []);
  async function connect() {
    pending.current?.abort();
    const ctrl = new AbortController();
    pending.current = ctrl;
    setBusy(true);
    setMessage('');
    const timeout = setTimeout(() => ctrl.abort(new Error('Serwer modelu nie odpowiedział na czas.')), 15000);
    try {
      const conn = await connectModel(url, key, ctrl.signal);
      if (!ctrl.signal.aborted) { setModel(conn); setKey(''); }
    } catch (err) {
      if (pending.current === ctrl) setMessage(err instanceof TypeError ? 'Sprawdź adres, połączenie i ustawienia CORS serwera.' : err instanceof Error ? err.message : 'Błąd połączenia.');
    } finally {
      clearTimeout(timeout);
      if (pending.current === ctrl) setBusy(false);
    }
  }
  return <details className="demo-api">
    <summary>Połączenia AI · {model?.model ?? 'tryb demonstracyjny'}</summary>
    <form onSubmit={e => { e.preventDefault(); void connect(); }}>
      <strong>Model rozmowy</strong>
      {model ? <><span role="status">{model.model} · {model.url}</span><button type="button" onClick={() => { setModel(null); setMessage(''); }}>Rozłącz model</button></> : <>
        <label>Adres API<input type="url" required value={url} disabled={busy} placeholder="https://serwer/v1" onChange={e => setUrl(e.target.value)} /></label>
        <label>Klucz API modelu<input type="password" autoComplete="off" disabled={busy} value={key} onChange={e => setKey(e.target.value)} /></label>
        <small>Pytania, historia rozmowy i dane bieżącego scenariusza trafią na podany serwer. Po odświeżeniu połączenie wraca w tej karcie. „Rozłącz model” usuwa zapisany klucz.</small>
        <button disabled={busy}>{busy ? 'Łączenie…' : 'Połącz model'}</button>
        {message && <span role="alert">{message}</span>}
      </>}
    </form>
    <form onSubmit={e => { e.preventDefault(); setVoiceKey(voice); setVoice(''); }}>
      <strong>Rozmowa głosowa · ElevenLabs</strong>
      {voiceKey ? <button type="button" onClick={() => setVoiceKey('')}>Odłącz ElevenLabs</button> : <>
        <label>Klucz API ElevenLabs<input type="password" autoComplete="off" value={voice} onChange={e => setVoice(e.target.value)} /></label>
        <small>W trybie głosowym ElevenLabs otrzyma nagranie i tekst odpowiedzi. Po odświeżeniu tej karty ElevenLabs pozostaje włączone. „Odłącz ElevenLabs” usuwa klucz.</small>
        <button disabled={!voice.trim()}>Włącz ElevenLabs</button>
      </>}
    </form>
  </details>;
}
