import { Em } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { CountdownButton } from '../../design-system/components';
import './interstitials.css';

type Variant = 'onboarding-cover' | 'more-styles' | 'what-to-skip';

/** time on an interstitial before it moves on by itself: ring drains, then the button "press" */
const STAY_MS = 10000;
const PRESS_MS = 248;

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

/**
 * Cover interstitials.
 *  - onboarding-cover → 395:13217 "Nice to meet you, {name}!"
 *  - more-styles      → 363:5774  blurred bob photo, "Here are more styles that suit you"
 *  - what-to-skip     → 403:6103  blurred long-hair photo, "Here's what to skip."
 */
export default function Interstitial({ variant = 'onboarding-cover' }: { variant?: Variant }) {
  const { next, data } = useFlow();
  const name = data.name.trim() || 'Samantha';
  // when the countdown "presses" the button (or the user taps it) → push to the next screen
  const advance = () => next({ transition: 'push' });

  const photo = variant === 'more-styles' ? 'int-more-styles-cover.jpg' : variant === 'what-to-skip' ? 'int-what-to-skip-cover.jpg' : null;

  return (
    <div className={`int int--${variant}`}>
      {photo && (
        <>
          <img className="int__photo" src={asset(photo)} alt="" />
          <div className="int__blur" />
          <div className="int__fade" />
        </>
      )}

      <div className="int__headline">
        {variant === 'onboarding-cover' && (
          <>
            <p className="int__lead">Nice to meet you,</p>
            <h1 className="int__title">{name}!</h1>
          </>
        )}
        {variant === 'more-styles' && (
          <>
            <p className="int__lead">Your top match isn't the only one.</p>
            <h1 className="int__title">
              Here are more styles that <Em>suit you</Em>
            </h1>
          </>
        )}
        {variant === 'what-to-skip' && (
          <>
            <p className="int__lead">Some cuts break your facial balance or weigh down your hair.</p>
            <h1 className="int__title">
              Here's what to <Em>skip.</Em>
            </h1>
          </>
        )}
      </div>

      <CountdownButton className="int__cta" onClick={advance} onComplete={advance} drainMs={STAY_MS - PRESS_MS} cycleMs={STAY_MS + 1150} track />
    </div>
  );
}
