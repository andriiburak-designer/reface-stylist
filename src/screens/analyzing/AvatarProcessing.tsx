/**
 * "Generate new avatar" processing — Figma "photo processing 0…100%" (Section 10, 445:16027):
 * a thin ring filling linearly with a percent counter, and the step list under it.
 * Runs once (DURATION, linear like the Figma motion), ticks the three steps off at their
 * thresholds, then goes back to "This is your AI Avatar".
 */
import { useEffect, useRef, useState } from 'react';
import { useFlow } from '../../prototype/FlowContext';
import './analyzing.css';

const STEPS = ['Analyzing your photos', 'Detecting your unique features', 'Preparing your AI avatar'];
/** progress (0..1) at which each step turns done */
const DONE_AT = [1 / 3, 2 / 3, 1];
const DURATION = 7500;
const DONE_BEAT = 700;

function Check() {
  return (
    <svg className="analyzing__check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 8.6 6.2 12.2 13.5 3.8" />
    </svg>
  );
}

function ProgressRing({ value }: { value: number }) {
  // Figma: 196 box, r 96, 4px stroke, track white 10%, progress white with round caps from 12 o'clock
  const size = 196;
  const r = 96;
  const c = 2 * Math.PI * r;
  const pct = Math.round(value * 100);
  return (
    <div className="avproc__ring" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Avatar progress">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden>
        <circle className="avproc__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={4} />
        {value > 0 && (
          <circle className="avproc__value" cx={size / 2} cy={size / 2} r={r} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
        )}
      </svg>
      <span className="avproc__pct">{pct}%</span>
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
      setP(t);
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
