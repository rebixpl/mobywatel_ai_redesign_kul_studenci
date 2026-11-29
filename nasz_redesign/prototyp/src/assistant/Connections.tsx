import { createContext, useContext, useState, type PropsWithChildren } from 'react';
import { apiBase, type ModelConnection } from './live';

const modelSession = 'mobywatel.model.session';
const voiceSession = 'mobywatel.elevenlabs.session';

function restoredModel(): ModelConnection | null {
  try {
    const config = JSON.parse(sessionStorage.getItem(modelSession) ?? 'null');
    if (typeof config?.model === 'string' && config.model && typeof config.key === 'string')
      return { url: apiBase(config.url), key: config.key, model: config.model };
  } catch { /* Pamięć sesji może być zablokowana. */ }
  return null;
}

function useConnectionState() {
  const [model, updateModel] = useState<ModelConnection | null>(restoredModel);
  function setModel(connection: ModelConnection | null) {
    try {
      if (connection) sessionStorage.setItem(modelSession, JSON.stringify(connection));
      else sessionStorage.removeItem(modelSession);
    } catch { /* Przy zablokowanej pamięci połączenie działa do odświeżenia. */ }
    updateModel(connection);
  }
  const [voiceKey, updateVoiceKey] = useState(() => {
    try { return sessionStorage.getItem(voiceSession)?.trim() ?? ''; }
    catch { return ''; }
  });
  function setVoiceKey(value: string) {
    const key = value.trim();
    try {
      if (key) sessionStorage.setItem(voiceSession, key);
      else sessionStorage.removeItem(voiceSession);
    } catch { /* Przy zablokowanej pamięci klucz działa w bieżącym widoku. */ }
    updateVoiceKey(key);
  }
  return { model, setModel, voiceKey, setVoiceKey };
}
const Context = createContext<ReturnType<typeof useConnectionState>>({
  model: null, setModel: () => {}, voiceKey: '', setVoiceKey: () => {},
});
export const useConnections = () => useContext(Context);
export function Connections({ children }: PropsWithChildren) {
  return <Context.Provider value={useConnectionState()}>{children}</Context.Provider>;
}
