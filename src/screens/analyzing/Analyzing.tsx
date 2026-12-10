/**
 * Analyzing loader (Figma 395:12879 … 395:12981) with a live "face scan" photo,
 * modelled on the reference video "Face scan / feature zoom" (19 s): full portrait →
 * landmark dots → camera zooms into one zone at a time (hair/forehead, eyes, nose,
 * mouth-chin-jaw) with corner brackets, a landmark mesh and a sweeping light band,
 * zooming back out between zones → ends on the full portrait.
 *
 * TIMELINE (ms) — the single table to tune. Per zone:
 *
 *   ZOOM_IN ─▶ SCAN ─▶ ZOOM_OUT ─▶ GAP ─▶ next zone …
 *   │ step i becomes active (shimmer)        │ at ZOOM_OUT start: step i ✓, step i+1 active
 *
 *   INTRO     1400  full portrait, landmark dots pop in (video: 0–1.75 s)
 *   ZOOM_IN    700  camera moves into the zone, rest blurs + darkens
 *   SCAN      2800  brackets + light band sweep down/up (video: ~3 s per zone)
 *   ZOOM_OUT   600  camera back to the full portrait
 *   GAP        300  beat on the full portrait between zones
 *   DONE_BEAT 1200  after the last zoom-out, all four ✓, then next() → analysis-ready
 *   DONE_ONLY 1500  startStep 4: static all-done state, then next()
 *
 * → full run from startStep 0 ≈ 1.4 + 4 × 4.4 − 0.3 + 1.2 ≈ 19.9 s (video 19.1 s).
 */
import { useEffect, useRef, useState } from 'react';
import { Text } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { FaceScan } from './FaceScan';
import './analyzing.css';

export const TIMELINE = {
  INTRO: 1400,
  ZOOM_IN: 700,
  SCAN: 2800,
  ZOOM_OUT: 600,
  GAP: 300,
  DONE_BEAT: 1200,
  DONE_ONLY: 1500,
} as const;

/** Step labels, in ZONES order (faceScanModel.ts): hair, eyes, nose, chin. */
const STEPS = ['Reading hair texture', 'Measuring eye shape & spacing', 'Tracing nose profile', 'Defining chin & jawline'];

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

interface ScanState {
  /** active step 0..3; 4 = all done */
  step: number;
  zone: number | null;
  focused: boolean;
  scanning: boolean;
  dots: boolean;
  moveMs: number;
}

function usePrefersReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia?.(q).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(q);
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

function Check() {
  return (
    <svg className="analyzing__check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 8.6 6.2 12.2 13.5 3.8" />
    </svg>
  );
}

/**
 * startStep 0..4 (0 = hair … 3 = chin, 4 = all done). Runs the timeline from startStep to
 * the end in place (no route change per step), then calls next().
 * Steps < active are done (✓, white), active = gradient shimmer + "...", later = 60% white.
 */
export default function Analyzing({ startStep = 0 }: { startStep?: number }) {
  const { next, data } = useFlow();
  const reduced = usePrefersReducedMotion();
  const nextRef = useRef(next);
  nextRef.current = next;

  const first = Math.max(0, Math.min(4, Math.round(startStep)));
  const [s, setS] = useState<ScanState>(() => ({
    step: first,
    zone: null,
    focused: false,
    scanning: false,
    dots: false,
    moveMs: TIMELINE.ZOOM_IN,
  }));

  useEffect(() => {
    const T = TIMELINE;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const patch = (p: Partial<ScanState>) => setS((prev) => ({ ...prev, ...p }));

    setS({ step: first, zone: null, focused: false, scanning: false, dots: false, moveMs: T.ZOOM_IN });

    if (first >= 4) {
      at(T.DONE_ONLY, () => nextRef.current());
    } else {
      at(30, () => patch({ dots: true }));
      let t = T.INTRO;
      for (let i = first; i < 4; i++) {
        at(t, () => patch({ step: i, zone: i, focused: true, scanning: false, moveMs: T.ZOOM_IN }));
        t += T.ZOOM_IN;
        at(t, () => patch({ scanning: true }));
        t += T.SCAN;
        at(t, () => patch({ step: i + 1, focused: false, scanning: false, moveMs: T.ZOOM_OUT }));
        t += T.ZOOM_OUT;
        if (i < 3) t += T.GAP;
      }
      at(t + T.DONE_BEAT, () => nextRef.current());
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [first]);

  return (
    <div className="analyzing" aria-busy={s.step < 4}>
      <FaceScan
        src={data.photoUrl ?? asset('ana-portrait-hd.jpg')}
        zone={s.zone}
        focused={s.focused}
        scanning={s.scanning}
        dots={s.dots}
        reduced={reduced}
        moveMs={s.moveMs}
      />
      <Text as="h1" variant="heading-sans" align="center" className="analyzing__title">
        Analyzing what makes your look unique…
      </Text>
      <ol className="analyzing__steps" aria-live="polite">
        {STEPS.map((label, i) => {
          const state = i < s.step ? 'done' : i === s.step ? 'active' : 'pending';
          return (
            <li key={label} className={`analyzing__step is-${state}`}>
              {state === 'done' && <Check />}
              <span className="analyzing__label">{state === 'active' ? `${label}...` : label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
