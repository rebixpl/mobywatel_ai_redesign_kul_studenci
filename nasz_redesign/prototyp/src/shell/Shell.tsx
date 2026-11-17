import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useApp } from '../state/AppProvider';
import { PhoneFrame } from './PhoneFrame';
import { IconSprite } from '../ui/Icon';
import { TabBar } from '../ui/TabBar';
import { renderScreen, renderSheet, renderTab, viewKey } from './routes';

type Announce = (text: string) => void;
const AnnounceContext = createContext<Announce>(() => {});

/** Ogłasza krótki komunikat w jedynym globalnym obszarze `role="status"`. */
export function useAnnounce(): Announce {
  return useContext(AnnounceContext);
}

const TOAST_MS = 4000;

function StatusBar({ now }: { now: Date }) {
  const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  return (
    <div className="sb" aria-hidden="true">
      <span>{time}</span>
      <span className="island" />
      <span className="batt" />
    </div>
  );
}

export function Shell({ children }: { children?: ReactNode }) {
  const { state, now, dispatch } = useApp();
  const mainRef = useRef<HTMLElement>(null);
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const announce = useCallback<Announce>((text) => {
    if (timer.current) clearTimeout(timer.current);
    // Nowy klucz wymienia węzeł, więc czytnik ogłasza także powtórzony tekst.
    setMessage((prev) => ({ text, id: (prev?.id ?? 0) + 1 }));
    timer.current = setTimeout(() => setMessage(null), TOAST_MS);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const { contrast, largeText } = state.settings;
  const { tab, stack, sheet } = state.nav;
  const top = stack[stack.length - 1];
  const showTabs = !children && !top;
  const key = viewKey(tab, stack);

  // Po zmianie ekranu: przewinięcie do góry i fokus na tytuł (nie przy pierwszym renderze).
  const firstView = useRef(true);
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    const main = mainRef.current;
    if (!main) return;
    // Ekran mógł już sam ustawić fokus (np. na statusie po wysyłce).
    if (main.contains(document.activeElement) && document.activeElement !== main) return;
    main.scrollTop = 0;
    const heading = main.querySelector<HTMLElement>('h1');
    heading?.focus({ preventScroll: true });
  }, [key]);

  return (
    <AnnounceContext.Provider value={announce}>
      <IconSprite />
      <PhoneFrame>
        <div className={`app${showTabs ? ' has-tabs' : ''}`} data-contrast={contrast ? 'on' : 'off'} data-large={largeText ? 'on' : 'off'}>
          <StatusBar now={now} />
          <main className="app-body" tabIndex={-1} ref={mainRef} key={children ? undefined : key}>
            {children ?? (top ? renderScreen(top) : renderTab(tab))}
          </main>
          {showTabs ? (
            <TabBar
              tab={tab}
              onTab={(t) => dispatch({ type: 'selectTab', tab: t })}
              onAssistant={() => dispatch({ type: 'push', screen: { name: 'assistant' } })}
            />
          ) : null}
          {children ? null : renderSheet(sheet)}
          <div className="toast" role="status" aria-live="polite">
            {message ? <span key={message.id}>{message.text}</span> : null}
          </div>
          <span className="home-ind" aria-hidden="true" />
        </div>
      </PhoneFrame>
    </AnnounceContext.Provider>
  );
}
