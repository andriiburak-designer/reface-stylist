import { useState } from 'react';
import { Button, Em, Icon, Screen, Text, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { asset, COUNTDOWN } from './shared';
import './wrap.css';

/** "Your outfit guides are on the way" — locked looks + countdown (Figma 419:14132). */
export default function NewLooks() {
  const { next } = useFlow();
  const [remind, setRemind] = useState(0);
  return (
    <Screen
      className="wrp wrp--looks"
      footer={
        <div className="wrp-cta">
          <Button icon="bell" onClick={() => setRemind((n) => n + 1)}>
            Remind me when it’s ready
          </Button>
          <Button variant="secondary" onClick={() => next()}>
            Continue
          </Button>
        </div>
      }
      overlay={<Toast open={remind > 0} id={remind} title="We’ll remind you" caption="Your outfit guides unlock in 2 days" onClose={() => setRemind(0)} />}
    >
      <div className="wrp-backdrop" aria-hidden>
        <img src={asset('s8-look-1.jpg')} alt="" />
      </div>
      <div className="wrp-locked" aria-hidden>
        {(['s8-look-2.jpg', 's8-look-3.jpg', 's8-look-1.jpg'] as const).map((img, i) => (
          <span key={img} className={`wrp-locked__card ${i === 2 ? 'is-main' : i === 0 ? 'is-left' : 'is-right'}`}>
            <img src={asset(img)} alt="" />
            <span className="wrp-locked__badge">
              <Icon name="lock" size={i === 2 ? 24 : 18} />
            </span>
          </span>
        ))}
      </div>
      <div className="wrp-text">
        <span className="wrp-pill">
          <Icon name="sparkle" size={14} />
          New looks · Free for you
        </span>
        <Text as="h1" variant="title-xl" align="center">
          Your outfit guides<br />are <Em>on the way</Em>
        </Text>
        <Text variant="body" tone="secondary" align="center">
          Come back later to unlock new looks picked to suit you perfectly.
        </Text>
      </div>
      <div className="wrp-timer" role="timer" aria-label="Unlocks in 2 days 7 hours 41 minutes">
        {COUNTDOWN.map((u, i) => (
          <span key={u.unit} className="wrp-timer__group">
            {i > 0 && <span className="wrp-timer__colon">:</span>}
            <span className="wrp-timer__unit">
              <span className="wrp-timer__value">{u.value}</span>
              <span className="ds-text ds-text--meta ds-tone--placeholder">{u.unit.toUpperCase()}</span>
            </span>
          </span>
        ))}
      </div>
      <p className="wrp-note ds-text ds-text--caption ds-tone--tertiary">
        <Icon name="gift" size={16} />
        Included in your report. No payment needed.
      </p>
    </Screen>
  );
}
