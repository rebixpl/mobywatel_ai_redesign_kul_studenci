import type { ReactNode } from 'react';
import type { IconName } from '../domain/types';
import { Icon } from './Icon';

const CLASS = {
  primary: 'n-btn',
  secondary: 'n-btn sec',
  tint: 'n-btn tint',
  pill: 'n-pill',
  link: 'n-link',
} as const;

export function Button(p: {
  children: ReactNode;
  variant?: keyof typeof CLASS;
  onClick?: () => void;
  disabled?: boolean;
  icon?: IconName;
  full?: boolean;
}) {
  const variant = p.variant ?? 'primary';
  return (
    <button
      type="button"
      className={`${CLASS[variant]}${p.full ? ' full' : ''}`}
      onClick={p.onClick}
      disabled={p.disabled}
    >
      {p.icon ? <Icon name={p.icon} /> : null}
      <span>{p.children}</span>
    </button>
  );
}
