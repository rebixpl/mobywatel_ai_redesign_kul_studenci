import type { ReactNode } from 'react';

/** Ramka telefonu na komputerze. Na telefonie CSS ją spłaszcza do pełnego okna. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="phone-holder">
      <div className="phone-frame">
        <div className="phone-screen">{children}</div>
      </div>
    </div>
  );
}
