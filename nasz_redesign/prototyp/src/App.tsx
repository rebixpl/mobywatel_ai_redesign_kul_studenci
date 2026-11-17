import { safeLocalStorage } from './lib/storage';
import { AppProvider } from './state/AppProvider';
import { STORAGE_KEY } from './state/persistence';
import { DemoPanel } from './shell/DemoPanel';
import { ErrorBoundary } from './shell/ErrorBoundary';
import { Shell } from './shell/Shell';

function clearSaved() {
  try { safeLocalStorage()?.removeItem(STORAGE_KEY); } catch { /* bez pamięci nie ma czego czyścić */ }
}

export default function App() {
  return (
    <ErrorBoundary onReset={clearSaved}>
      <AppProvider>
        <div className="page">
          <Shell />
          <DemoPanel variant="side" />
        </div>
      </AppProvider>
    </ErrorBoundary>
  );
}
