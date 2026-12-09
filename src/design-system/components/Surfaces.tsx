import { useEffect, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

/** Action card (Save for your hairdresser). */
export function ActionCard({ icon = 'download', title, subtitle, active, onClick }: { icon?: IconName; title: ReactNode; subtitle?: ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button className="ds-action-card" onClick={onClick}>
      <span className={`ds-action-card__icon ${active ? 'is-active' : ''}`}>
        <Icon name={icon} />
      </span>
      <span className="ds-action-card__text">
        <span className="ds-text ds-text--card-title">{title}</span>
        {subtitle && <span className="ds-text ds-text--caption ds-tone--secondary">{subtitle}</span>}
      </span>
    </button>
  );
}

/** Generic card surface. tone: card (.08) | subtle (.06) */
export function Card({ children, tone = 'card', className = '', style }: { children: ReactNode; tone?: 'card' | 'subtle'; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`ds-card ds-card--${tone} ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Bottom sheet with scrim and handle. Renders inside the nearest positioned ancestor (the app viewport). */
export function BottomSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  return (
    <div className={`ds-sheet-layer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="ds-scrim" onClick={onClose} />
      <div className="ds-sheet" role="dialog" aria-modal="true">
        <span className="ds-sheet__handle" />
        {children}
      </div>
    </div>
  );
}

/** Selectable chip (multi-select). */
export function Chip({ selected, children, onClick }: { selected?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button className={`ds-chip ${selected ? 'is-selected' : ''}`} aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="ds-textarea" {...props} />;
}

/** Big centered text input (name screen). */
export function BigInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className="ds-big-input" {...props} />;
}
