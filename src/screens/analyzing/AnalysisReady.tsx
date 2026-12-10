import { Icon } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { CountdownButton } from '../../design-system/components';
import '../interstitials/interstitials.css';
import './analyzing.css';

const ITEMS = ['Face analysis', 'Hair analysis', 'Hair length & condition', 'New hairstyles', 'Color analysis', 'Makeup analysis'];

/** 7s on screen: the countdown ring drains, then the button "press" (~0.25s) → next screen. */
const STAY_MS = 7000;
const PRESS_MS = 248;

function DoubleCheck() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 29.5 14.5 38 33 18" />
      <path d="M26.5 35.5 29 38 47.5 18" />
    </svg>
  );
}

/** Analysis complete (395:13015). */
export default function AnalysisReady() {
  const { next } = useFlow();
  const advance = () => next({ transition: 'push' });

  return (
    <div className="ready">
      <div className="ready__glow" />
      <div className="ready__content">
        <div className="ready__head">
          <DoubleCheck />
          <div className="ready__texts">
            <h1 className="ready__title">Deep analysis complete</h1>
            <p className="ready__subtitle">Your hairstyle match is ready!</p>
          </div>
        </div>
        <ul className="ready__list">
          {ITEMS.map((label, i) => (
            <li key={label} className="ready__row" style={{ animationDelay: `${i * 70}ms` }}>
              <span className="ready__tick">
                <Icon name="check" size={14} strokeWidth={2.4} />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
      <CountdownButton className="ready__cta" onClick={advance} onComplete={advance} drainMs={STAY_MS - PRESS_MS} cycleMs={STAY_MS + 1150} />
    </div>
  );
}
