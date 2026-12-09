import type { ReactNode } from 'react';

/**
 * Screen — fills the app viewport. Content scrolls; `footer` floats at the bottom
 * over a black fade (Bottom CTA). Use `center` for vertically-centered screens.
 */
export function Screen({
  children,
  footer,
  center,
  padded = true,
  className = '',
  overlay,
}: {
  children: ReactNode;
  footer?: ReactNode;
  center?: boolean;
  padded?: boolean;
  className?: string;
  /** absolutely positioned layer above content (sheets, toasts) */
  overlay?: ReactNode;
}) {
  return (
    <div className={`ds-screen ${className}`}>
      <div className={`ds-screen__scroll ${center ? 'is-center' : ''} ${padded ? 'is-padded' : ''} ${footer ? 'has-footer' : ''}`}>
        {children}
      </div>
      {footer && <div className="ds-bottom-cta">{footer}</div>}
      {overlay}
    </div>
  );
}

/** Vertical stack with token gap. */
export function Stack({ gap = 16, align, children, className = '', style }: { gap?: number; align?: 'start' | 'center' | 'end' | 'stretch'; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`ds-stack ${className}`} style={{ gap, alignItems: align, ...style }}>
      {children}
    </div>
  );
}

export function Hairline({ tone = 'subtle' }: { tone?: 'strong' | 'medium' | 'subtle' }) {
  return <div className={`ds-hairline ds-hairline--${tone}`} role="separator" />;
}

/** Nav bar (64px): glass back button + centered title. */
export function NavBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="ds-navbar">
      {onBack && (
        <button className="ds-glass ds-glass--44 ds-navbar__back" aria-label="Back" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 5-7 7 7 7" /></svg>
        </button>
      )}
      <span className="ds-navbar__title">{title}</span>
      {right && <span className="ds-navbar__right">{right}</span>}
    </div>
  );
}

/** Segmented onboarding progress (15 segments in Figma). */
export function SegmentedProgress({ total = 15, done }: { total?: number; done: number }) {
  return (
    <div className="ds-progress" aria-label={`Step ${done} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < done ? 'is-done' : ''} />
      ))}
    </div>
  );
}
