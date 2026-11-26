import { useEffect, useSyncExternalStore } from 'react';

/**
 * Kasa samoobsługowa z pokazu (napój 18+). Kasa skanuje kod QR z telefonu, telefon sam sprawdza twarz,
 * a kasa dostaje tylko odpowiedź: pełnoletni, niepełnoletni albo nic (twarz się nie zgadza, anulowane).
 * Stan tylko na czas pokazu, poza zapisem aplikacji.
 */
export type KioskPhase = 'idle' | 'checking' | 'ok' | 'minor' | 'mismatch' | 'cancelled';
export interface KioskState {
  phase: KioskPhase;
  /** Ekran sprawdzania jest otwarty w telefonie (wynik zostaje na kasie po jego zamknięciu). */
  phone: boolean;
  /** Ile ekranów pokazuje teraz kod QR do zeskanowania (zakładka Kod QR, kod QR mDowodu). */
  qrShown: number;
  /** Przełącznik w panelu: telefon uzna, że twarz nie pasuje do zdjęcia z mDowodu. */
  faceMismatch: boolean;
}

let state: KioskState = { phase: 'idle', phone: false, qrShown: 0, faceMismatch: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<KioskState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

export const kiosk = {
  scan: () => set({ phase: 'checking', phone: true }),
  finish: (phase: Exclude<KioskPhase, 'idle' | 'checking'>) => set({ phase }),
  closePhone: () => set({ phone: false }),
  reset: () => set({ phase: 'idle', phone: false }),
  setFaceMismatch: (faceMismatch: boolean) => set({ faceMismatch }),
};

export function useKiosk(): KioskState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);
}

/** Ekran pokazuje kod QR, który kasa może zeskanować; dopóki jest otwarty, przycisk kasy w panelu działa. */
export function useQrForKiosk(active = true) {
  useEffect(() => {
    if (!active) return;
    set({ qrShown: state.qrShown + 1 });
    return () => set({ qrShown: Math.max(0, state.qrShown - 1) });
  }, [active]);
}
