import { AppProvider } from './state/AppProvider';
import { DemoPanel } from './shell/DemoPanel';
import { Shell } from './shell/Shell';

export default function App() {
  return (
    <AppProvider>
      <div className="page">
        <Shell />
        <DemoPanel variant="side" />
      </div>
    </AppProvider>
  );
}
