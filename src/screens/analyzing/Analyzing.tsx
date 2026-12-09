import { useEffect } from 'react';
import { Text } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import './analyzing.css';

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

const STEPS = ['Measuring eye shape & spacing', 'Tracing nose profile', 'Defining chin & jawline'];

/** Figma AFTER_DELAY auto-advance (prototype uses ~1.2s; slowed so each step is readable). */
const ADVANCE_MS = 2500;

function Check() {
  return (
    <svg className="ana__check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 8.6 6.2 12.2 13.5 3.8" />
    </svg>
  );
}

/**
 * Analyzing loader, steps 1–4 (395:12879 / 12913 / 12947 / 12981).
 * step N: steps < N are done (✓, white), step N is active (gradient shimmer + "..."),
 * steps > N pending (60% white). step 4 = all three done.
 */
export default function Analyzing({ step = 1 }: { step?: number }) {
  const { next, data } = useFlow();

  useEffect(() => {
    const t = window.setTimeout(next, ADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [next]);

  return (
    <div className="ana" aria-busy={step < 4}>
      <img className="ana__photo" src={data.photoUrl ?? asset('ana-portrait.jpg')} alt="Your photo" />
      <Text as="h1" variant="heading-sans" align="center" className="ana__title">
        Analyzing what makes your look unique…
      </Text>
      <ol className="ana__steps" aria-live="polite">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const state = n < step ? 'done' : n === step ? 'active' : 'pending';
          return (
            <li key={label} className={`ana__step is-${state}`}>
              {state === 'done' && <Check />}
              <span className="ana__label">{state === 'active' ? `${label}...` : label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
