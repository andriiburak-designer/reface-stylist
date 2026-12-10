import { useEffect, useRef, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

/**
 * Toast — short confirmation that slides down from the top of the screen and
 * hides itself (e.g. "Download started"). Render it in <Screen overlay>.
 * Re-trigger it by changing `id` (e.g. a counter) while `open`.
 */
export function Toast({
  open,
  id,
  title,
  caption,
  icon = 'check',
  duration = 3000,
  onClose,
}: {
  open: boolean;
  id?: number;
  title: ReactNode;
  caption?: ReactNode;
  icon?: IconName;
  /** ms before it hides itself */
  duration?: number;
  onClose: () => void;
}) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => close.current(), duration);
    return () => window.clearTimeout(t);
  }, [open, id, duration]);

  return (
    <div className={`ds-toast ${open ? 'is-open' : ''}`} role="status" aria-live="polite">
      {open && (
        <div className="ds-toast__box" key={id}>
          <span className="ds-toast__icon">
            <Icon name={icon} size={18} strokeWidth={2.4} />
          </span>
          <span className="ds-toast__text">
            <span className="ds-text ds-text--strong">{title}</span>
            {caption && <span className="ds-text ds-text--caption ds-tone--secondary">{caption}</span>}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Fab — small (44px) floating glass action that sits above the bottom CTA,
 * right-aligned (e.g. "Summarize" on analysis reports). Render it in <Screen overlay>.
 */
export function Fab({ icon, children, onClick, hidden }: { icon?: IconName; children: ReactNode; onClick: () => void; hidden?: boolean }) {
  return (
    <button type="button" className={`ds-fab ${hidden ? 'is-hidden' : ''}`} onClick={onClick} tabIndex={hidden ? -1 : 0} aria-hidden={hidden}>
      {icon && <Icon name={icon} size={18} strokeWidth={1.8} />}
      <span>{children}</span>
    </button>
  );
}
