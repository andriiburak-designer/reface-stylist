import { useEffect, useRef, type CSSProperties } from 'react';

/** Time from the ring drained to the end of the "press" pulse (Figma: 0.7055 → 0.769 of 3.901s). */
const PRESS_MS = 248;
import { Icon } from './Icon';

/**
 * 96px circular "next" button with a countdown ring (Figma: "Frame 2087329041" +
 * "Countdown ring" + arrow-right). Motion from get_motion_context:
 *  - ring path: strokeDasharray 1 1 → 0 1, dashoffset 0 → -1, linear, until `drainMs`
 *  - button: scale 1 → 0.9 → 1 (easeOut) right after the ring has drained
 *  - the whole timeline loops every `cycleMs`
 *  - `onComplete` fires once, when the first "press" finishes (auto-advance)
 * Implemented with the Web Animations API so the keyframe offsets match Figma exactly.
 */
export function CountdownButton({
  onClick,
  onComplete,
  drainMs = 2750,
  cycleMs = 3901,
  track = false,
  label = 'Next',
  className = '',
  style,
}: {
  onClick: () => void;
  /** called once when the ring has drained and the button has been "pressed" */
  onComplete?: () => void;
  /** time for the ring to fully drain */
  drainMs?: number;
  /** full loop length (drain + pulse + rest) */
  cycleMs?: number;
  /** faint full-circle track under the ring (interstitial frames have an extra ellipse) */
  track?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const done = useRef(onComplete);
  done.current = onComplete;

  useEffect(() => {
    const t = window.setTimeout(() => done.current?.(), drainMs + PRESS_MS);
    return () => window.clearTimeout(t);
  }, [drainMs]);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !btn.current || !ring.current || !btn.current.animate) return;
    const d = drainMs / cycleMs;
    // pulse timing from Figma (offsets relative to a 3.901s loop: 0.7055 → 0.729 → 0.769)
    const p1 = Math.min(d + 92 / cycleMs, 0.99);
    const p2 = Math.min(d + PRESS_MS / cycleMs, 0.995);
    const ringAnim = ring.current.animate(
      [
        { strokeDasharray: '1 1', strokeDashoffset: 0, offset: 0 },
        { strokeDasharray: '0 1', strokeDashoffset: -1, offset: d },
        { strokeDasharray: '0 1', strokeDashoffset: -1, offset: 1 },
      ],
      { duration: cycleMs, iterations: Infinity, easing: 'linear' },
    );
    const pulse = btn.current.animate(
      [
        { transform: 'scale(1)', offset: 0 },
        { transform: 'scale(1)', offset: d, easing: 'ease-out' },
        { transform: 'scale(0.9)', offset: p1, easing: 'ease-out' },
        { transform: 'scale(1)', offset: p2 },
        { transform: 'scale(1)', offset: 1 },
      ],
      { duration: cycleMs, iterations: Infinity },
    );
    return () => {
      ringAnim.cancel();
      pulse.cancel();
    };
  }, [drainMs, cycleMs]);

  return (
    <button ref={btn} type="button" className={`ds-countdown ${className}`} style={style} onClick={onClick} aria-label={label}>
      <svg className="ds-countdown__ring" width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden>
        {track && <circle cx="48" cy="48" r="47.5" className="ds-countdown__track" />}
        <circle ref={ring} cx="48" cy="48" r="47.5" pathLength={1} className="ds-countdown__progress" />
      </svg>
      <Icon name="arrow-right" size={28} strokeWidth={1.5} className="ds-countdown__arrow" />
    </button>
  );
}
