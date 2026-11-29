import { Connections } from './assistant/Connections';
import { safeLocalStorage } from './lib/storage';
import { AppProvider } from './state/AppProvider';
import { STORAGE_KEY, LEGACY_KEY } from './state/persistence';
import { DemoPanel } from './shell/DemoPanel';
import { ErrorBoundary } from './shell/ErrorBoundary';
import { Shell } from './shell/Shell';

function clearSaved() {
  try {
    const storage = safeLocalStorage();
    storage?.removeItem(STORAGE_KEY);
    storage?.removeItem(LEGACY_KEY);
  } catch { /* bez pamięci nie ma czego czyścić */ }
}

export default function App() {
  return (
    <ErrorBoundary onReset={clearSaved}>
      <Connections>
        <AppProvider>
          <div className="page">
            <Shell />
            <DemoPanel variant="side" />
          </div>
        </AppProvider>
      </Connections>
    </ErrorBoundary>
  );
}
