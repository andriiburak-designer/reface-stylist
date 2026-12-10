import { useEffect } from 'react';
import { Screen } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { ArrowRight } from './icons';
import './onboarding.css';

/** Figma AFTER_DELAY: the countdown ring empties (2.76s), the button pulses, then the flow advances. */
const AUTO_ADVANCE_MS = 3000;

export default function Welcome(_props: Record<string, unknown>) {
  const { next } = useFlow();

  useEffect(() => {
    const t = window.setTimeout(() => next({ transition: 'push' }), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [next]);

  return (
    <Screen padded={false} className="onb-welcome no-enter">
      <div className="onb-welcome__glow" />
      <div className="onb-welcome__text">
        <p className="onb-welcome__pre">Welcome to</p>
        <p className="onb-welcome__brand">Reface</p>
      </div>
      <button className="onb-welcome__go" aria-label="Continue" onClick={() => next({ transition: 'push' })}>
        <svg className="onb-welcome__ring" viewBox="0 0 95 95" width="95" height="95" aria-hidden>
          <circle cx="47.5" cy="47.5" r="47" strokeDasharray="295.31 295.31" transform="rotate(-90 47.5 47.5)" />
        </svg>
        <ArrowRight size={28} />
      </button>
    </Screen>
  );
}
