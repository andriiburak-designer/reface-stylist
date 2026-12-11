/**
 * "Generate new avatar" processing — the Analyzing loader's layout and step list, with a
 * circular progress ring and a percent counter in place of the face-scan photo.
 * Runs once (DURATION), ticks the three steps off at their thresholds, then goes back to
 * "This is your AI Avatar" with the new avatar.
 */
import { useEffect, useRef, useState } from 'react';
import { Text } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import './analyzing.css';

const STEPS = ['Analyzing your photos', 'Detecting your unique features', 'Preparing your AI avatar'];
/** progress (0..1) at which each step turns done */
const DONE_AT = [0.34, 0.7, 1];
const DURATION = 6400;
const DONE_BEAT = 700;

/** slow start, steady middle, settles into 100 */
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) * 0.35 + t * 0.65;

function Check() {
  return (
    <svg className="analyzing__check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 8.6 6.2 12.2 13.5 3.8" />
    </svg>
  );
}

function ProgressRing({ value }: { value: number }) {
  const size = 216;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.round(value * 100);
  return (
    <div className="avproc__ring" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Avatar progress">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden>
        <defs>
          <linearGradient id="avproc-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#0a83ff" />
          </linearGradient>
        </defs>
        <circle className="avproc__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle
          className="avproc__value"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          stroke="url(#avproc-grad)"
          strokeLinecap="round"
          strokeDasharray={`${c * value} ${c}`}
        />
      </svg>
      <span className="avproc__pct">
        {pct}
        <small>%</small>
      </span>
    </div>
  );
}

export default function AvatarProcessing() {
  const { go } = useFlow();
  const goRef = useRef(go);
  goRef.current = go;
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    let done: number | undefined;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      setP(ease(t));
      if (t < 1) raf = requestAnimationFrame(tick);
      else done = window.setTimeout(() => goRef.current('photo'), DONE_BEAT);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(done);
    };
  }, []);

  const step = DONE_AT.findIndex((d) => p < d);
  const active = step === -1 ? STEPS.length : step;

  return (
    <div className="analyzing avproc" aria-busy={active < STEPS.length}>
      <ProgressRing value={p} />
      <Text as="h1" variant="heading-sans" align="center" className="analyzing__title">
        Creating your AI avatar…
      </Text>
      <ol className="analyzing__steps" aria-live="polite">
        {STEPS.map((label, i) => {
          const state = i < active ? 'done' : i === active ? 'active' : 'pending';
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
