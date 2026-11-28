import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import type { IconName } from '../domain/types';
import { Icon } from './Icon';

const CLASS = {
  primary: 'n-btn',
  danger: 'n-btn danger',
  secondary: 'n-btn sec',
  tint: 'n-btn tint',
  /** przycisk prowadzący do asystenta: obwódka znaku AI */
  ai: 'n-btn tint ai-edge',
} as const;

export const Button = forwardRef<HTMLButtonElement, {
  children: ReactNode;
  variant?: keyof typeof CLASS;
  onClick?: () => void;
  disabled?: boolean;
  icon?: IconName;
}>(function Button(p, ref) {
  const variant = p.variant ?? 'primary';
  return (
    <button
      ref={ref}
      type="button"
      className={CLASS[variant]}
      onClick={p.onClick}
      disabled={p.disabled}
    >
      {p.icon ? <Icon name={p.icon} /> : null}
      <span>{p.children}</span>
    </button>
  );
});
