import { useEffect, useState } from 'react';
import { Screen } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { FitCards, FunnelHeader, asset } from './parts';
import './funnel.css';

const STEPS = ['Analyzing your answers', 'Tailoring our AI model', 'Creating your new hairstyles'];
/** when each step turns done (ms); the flow moves on a beat after the last */
const DONE_AT = [900, 1900, 3300];
const ADVANCE_AT = 3900;

/** Web funnel · "Almost there…" loader — Figma 104:12980. */
export default function FunnelLoading() {
  const { next, back } = useFlow();
  const [done, setDone] = useState(0);

  useEffect(() => {
    const ts = DONE_AT.map((ms, i) => window.setTimeout(() => setDone(i + 1), ms));
    ts.push(window.setTimeout(() => next(), ADVANCE_AT));
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [next]);

  return (
    <Screen padded={false} className="fn fn-loading">
      <div className="fn-bg fn-bg--glow" aria-hidden>
        <img src={asset('bg-glow.svg')} alt="" />
      </div>
      <FunnelHeader onBack={back} />
      <div className="fn-loading__body">
        <div className="fn-title">
          <h1>Almost there...</h1>
        </div>
        <ul className="fn-checks">
          {STEPS.map((s, i) => (
            <li key={s} className={i < done ? 'is-done' : i === done ? 'is-active' : ''}>
              <span className="fn-checks__icon">
                {i < done ? <img src={asset('check-done.svg')} alt="" /> : <img className="fn-checks__pending" src={asset('check-pending.svg')} alt="" />}
              </span>
              {s}
            </li>
          ))}
        </ul>
        <FitCards animate />
      </div>
    </Screen>
  );
}
