import { useState } from 'react';
import { Button, Em, Icon, Screen, Text, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { asset, COUNTDOWN } from './shared';
import './wrap.css';

/** Placeholder address for the prototype — the real one comes from the user's account. */
const USER_EMAIL = 'andrewjackson@yahoo.com';

/**
 * "Your outfit guides are on the way" — locked looks + countdown (Figma 419:14132), recomposed to fit
 * one screen: the card fan flexes with the viewport.
 * "Remind me" turns into a disabled "We'll notify you via email" state and shows a toast with the address.
 */
export default function NewLooks() {
  const { next } = useFlow();
  const [reminded, setReminded] = useState(false);
  const [toast, setToast] = useState(0);
  const remind = () => {
    setReminded(true);
    setToast((n) => n + 1);
  };
  return (
    <Screen
      className="wrp wrp--looks"
      footer={
        <div className="wrp-cta">
          {reminded ? (
            <Button variant="secondary" icon="check" className="wrp-remind is-done" disabled>
              We’ll notify you via email
            </Button>
          ) : (
            <Button icon="bell" className="wrp-remind" onClick={remind}>
              Remind me when it’s ready
            </Button>
          )}
          <Button variant="secondary" onClick={() => next()}>
            Continue
          </Button>
        </div>
      }
      overlay={
        <Toast
          open={toast > 0}
          id={toast}
          title="You’re on the list"
          caption={`We’ll email ${USER_EMAIL} as soon as your outfit guides are ready.`}
          onClose={() => setToast(0)}
        />
      }
    >
      <div className="wrp-backdrop" aria-hidden>
        <img src={asset('s8-look-1.jpg')} alt="" />
      </div>

      <div className="wrp-locked" aria-hidden>
        {(['s8-look-2.jpg', 's8-look-1.jpg', 's8-look-3.jpg'] as const).map((img, i) => (
          <span key={img} className={`wrp-locked__card ${['is-left', 'is-main', 'is-right'][i]}`}>
            <img src={asset(img)} alt="" />
            <span className="wrp-locked__badge">
              <Icon name="lock" size={i === 1 ? 22 : 16} />
            </span>
          </span>
        ))}
      </div>

      <div className="wrp-text">
        <Text as="h1" variant="title-xl" align="center">
          Your outfit guides<br />are <Em>on the way</Em>
        </Text>
        <Text variant="body" tone="secondary" align="center">
          New looks picked to suit you perfectly.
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
