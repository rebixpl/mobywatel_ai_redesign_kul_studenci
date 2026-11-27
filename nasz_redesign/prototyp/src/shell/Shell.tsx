import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { useApp } from '../state/AppProvider';
import { translate } from '../i18n';
import { PhoneFrame } from './PhoneFrame';
import { AgeCheck } from './AgeCheck';
import { useKiosk } from '../state/kiosk';
import { Icon, IconSprite } from '../ui/Icon';
import { TAB_ORDER, TabBar } from '../ui/TabBar';
import { AskBar, askTarget } from '../ui/AskBar';
import { useT } from '../i18n/useT';
import { renderScreen, renderSheet, renderTab, viewKey } from './routes';

/** `srOnly`: tylko dla czytnika, gdy ten sam tekst już widać na ekranie. */
type Announce = (text: string, opts?: { srOnly?: boolean }) => void;
const AnnounceContext = createContext<Announce>(() => {});

/** Ogłasza krótki komunikat w jedynym globalnym obszarze `role="status"`. */
export function useAnnounce(): Announce {
  return useContext(AnnounceContext);
}

const TOAST_MS = 4000;

/** Ostatnia zmiana widoku, dla animacji przejść (`.app[data-nav]`). */
type NavChange = 'push' | 'pop' | 'tab' | 'none';

function StatusBar({ now, offline }: { now: Date; offline: boolean }) {
  const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  return (
    <div className="sb" aria-hidden="true">
      <time>{time}</time>
      <span className="island" />
      <span className="sb-indicators">
        <span className="sb-signal"><i /><i /><i /><i /></span>
        {offline ? <Icon name="wifiOff" /> : <span className="sb-wifi" />}
        <span className="batt" />
      </span>
    </div>
  );
}

export function Shell({ children }: { children?: ReactNode }) {
  const kioskPhone = useKiosk().phone;
  const { state, now, dispatch, persona } = useApp();
  const t = useT();
  const mainRef = useRef<HTMLElement>(null);
  const [message, setMessage] = useState<{ text: string; id: number; srOnly?: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const announce = useCallback<Announce>((text, opts) => {
    if (timer.current) clearTimeout(timer.current);
    // Nowy klucz wymienia węzeł, więc czytnik ogłasza także powtórzony tekst.
    setMessage((prev) => ({ text, id: (prev?.id ?? 0) + 1, srOnly: opts?.srOnly }));
    timer.current = setTimeout(() => setMessage(null), TOAST_MS);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Komunikat poprzedniej osoby (np. „Wróć, gdy sprawdzisz fakturę.”) nie zostaje u następnej.
  const toastFor = useRef(state.personaId);
  useEffect(() => {
    if (toastFor.current === state.personaId) return;
    toastFor.current = state.personaId;
    if (timer.current) clearTimeout(timer.current);
    setMessage(null);
  }, [state.personaId]);

  const { contrast, largeText, simulateOffline, lang, theme } = state.settings;
  const systemDark = useSystemDark();
  // Wysoki kontrast ma własną, jasną paletę, więc zawsze wygrywa z ciemnym motywem.
  const dark = !contrast && (theme === 'dark' || (theme === 'auto' && systemDark));
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const { tab, stack, sheet } = state.nav;
  // Asystent to arkusz nad ekranem: ten pod nim zostaje (bez przewinięcia na górę) i tylko jest wyłączony.
  const overlay = stack[stack.length - 1]?.name === 'assistant' ? stack[stack.length - 1] : undefined;
  const base = overlay ? stack.slice(0, -1) : stack;
  const top = base[base.length - 1];
  const showTabs = !children && !top;
  const ask = !children && top ? askTarget(top, persona, t) : null;
  const key = viewKey(tab, base);
  const inert = overlay && !children ? { inert: '' } : {};

  // Liczone w renderze (wzorzec „stan z poprzedniego renderu”), żeby atrybut był już przy montowaniu nowego ekranu.
  const [view, setView] = useState<{ key: string; depth: number; sheet: typeof sheet; nav: NavChange; tab: typeof tab; dir: 'next' | 'prev' }>(
    { key, depth: base.length, sheet, nav: 'none', tab, dir: 'next' });
  if (view.key !== key || view.sheet !== sheet) {
    const nav: NavChange = view.key === key ? 'none'
      : base.length > view.depth ? 'push'
      : base.length < view.depth ? 'pop'
      : base.length === 0 ? 'tab' : 'push';
    // Zakładka dalej na pasku wsuwa się z prawej, wcześniejsza z lewej.
    const dir = TAB_ORDER.indexOf(tab) < TAB_ORDER.indexOf(view.tab) ? 'prev' : 'next';
    setView({ key, depth: base.length, sheet, nav, tab, dir });
  }

  // Po zmianie ekranu: przewinięcie do góry i fokus na tytuł (nie przy pierwszym renderze).
  const appRef = useRef<HTMLDivElement>(null);
  const firstView = useRef(true);
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    const main = mainRef.current;
    if (!main) return;
    const active = document.activeElement;
    // Ekran mógł już sam ustawić fokus (np. na statusie po wysyłce).
    if (main.contains(active) && active !== main) return;
    main.scrollTop = 0;
    // Fokus poza telefonem (panel demonstracji obok) zostaje na miejscu.
    if (active && active !== document.body && !appRef.current?.contains(active)) return;
    const heading = main.querySelector<HTMLElement>('h1');
    heading?.focus({ preventScroll: true });
  }, [key]);

  // Safari barwi swoje paski (i pasek stanu aplikacji z ekranu początkowego) kolorem theme-color i tłem strony:
  // oba biorą tło aplikacji, więc w ciemnym motywie nie zostają jasne pasy u góry i na dole.
  useEffect(() => {
    const bg = appRef.current ? getComputedStyle(appRef.current).getPropertyValue('--n-bg').trim() : '';
    if (!bg) return;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
    document.documentElement.style.setProperty('--app-bg', bg);
  }, [dark, contrast]);

  return (
    <AnnounceContext.Provider value={announce}>
      <IconSprite />
      <PhoneFrame>
        <div className={`app${showTabs ? ' has-tabs' : ''}${ask ? ' has-ask' : ''}`} ref={appRef} data-nav={view.nav} data-dir={view.dir}
          data-contrast={contrast ? 'on' : 'off'} data-large={largeText ? 'on' : 'off'} data-theme={dark ? 'dark' : 'light'}>
          <StatusBar now={now} offline={simulateOffline} />
          {/* Poza paskiem stanu, bo ten widać tylko w ramce na komputerze. */}
          {simulateOffline ? <p className="offline-ind">{translate(lang, 'Brak połączenia')}</p> : null}
          <main className="app-body" tabIndex={-1} ref={mainRef} key={children ? undefined : key} {...inert}>
            {children ?? (top ? renderScreen(top) : renderTab(tab))}
          </main>
          {showTabs ? (
            <div className="tabs-slot" {...inert}>
              <TabBar
                tab={tab}
                onTab={(t) => dispatch({ type: 'selectTab', tab: t })}
                onAssistant={() => dispatch({ type: 'push', screen: { name: 'assistant' } })}
              />
            </div>
          ) : null}
          {ask ? (
            <div className="ask-slot" {...inert}>
              <AskBar label={ask.label}
                onOpen={() => dispatch({ type: 'push', screen: { name: 'assistant', context: ask.context, ask: ask.ask } })} />
            </div>
          ) : null}
          {overlay && !children ? renderScreen(overlay) : null}
          {children ? null : renderSheet(sheet)}
          {/* Kasa samoobsługowa z panelu demonstracji zeskanowała kod: sprawdzanie twarzy nad wszystkim. */}
          {kioskPhone && !children ? <AgeCheck /> : null}
          <div className="toast" role="status" aria-live="polite">
            {message ? <span key={message.id} className={message.srOnly ? 'sr-only' : undefined}>{message.text}</span> : null}
          </div>
        </div>
      </PhoneFrame>
    </AnnounceContext.Provider>
  );
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Czy system ma włączony ciemny wygląd (śledzi zmiany na żywo). */
function useSystemDark(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia?.(DARK_QUERY);
      mq?.addEventListener?.('change', onChange);
      return () => mq?.removeEventListener?.('change', onChange);
    },
    () => window.matchMedia?.(DARK_QUERY).matches ?? false,
    () => false,
  );
}
