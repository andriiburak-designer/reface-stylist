import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary';

/** Button/primary (white pill) and secondary (glass pill). 56px, full width by default. */
export function Button({
  variant = 'primary',
  icon,
  fullWidth = true,
  className = '',
  children,
  ...rest
}: { variant?: ButtonVariant; icon?: IconName; fullWidth?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`ds-btn ds-btn--${variant} ${fullWidth ? 'ds-btn--block' : ''} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={20} strokeWidth={2} />}
      <span>{children}</span>
    </button>
  );
}

/** Button/next — white pill with a small "Next" label, a title and a chevron. */
export function NextButton({ label = 'Next', title, ...rest }: { label?: string; title: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className="ds-next" {...rest}>
      <span className="ds-next__text">
        <span className="ds-next__label">{label}</span>
        <span className="ds-next__title">{title}</span>
      </span>
      <Icon name="chevron-right" size={24} strokeWidth={2.2} />
    </button>
  );
}

/** Glass circle button (back). size 56 (default) or 44 (nav). */
export function GlassButton({ icon = 'chevron-left', size = 56, label = 'Back', ...rest }: { icon?: IconName; size?: 56 | 44; label?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`ds-glass ds-glass--${size}`} aria-label={label} {...rest}>
      <Icon name={icon} size={24} strokeWidth={2.2} />
    </button>
  );
}

/** Outline circle icon button (thumbs up/down). `selected` = filled white. */
export function IconButton({ icon, selected, label, ...rest }: { icon: IconName; selected?: boolean; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`ds-iconbtn ${selected ? 'is-selected' : ''}`} aria-label={label} aria-pressed={selected} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
