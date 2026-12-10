import { useCallback, useState } from 'react';
import { BottomSheet, Button, Em, Icon, Screen, Text } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { ReportFan } from './shared';
import './wrap.css';

const REASONS = ['The hairstyles don’t suit me', 'The avatar doesn’t look like me', 'The analysis feels wrong', 'The colors don’t match me', 'Something else'];

/**
 * "Do you like your results?" (Figma 419:14085). Like it → next; Not good → "What didn't you like?"
 * sheet (419:15009): Send feedback → next, Retake with new photos → photo upload.
 */
export default function ReportFeedback({ sheetOpen = false }: { sheetOpen?: boolean }) {
  const { next, go } = useFlow();
  const [sheet, setSheet] = useState(sheetOpen);
  const [picked, setPicked] = useState<string[]>(sheetOpen ? [REASONS[1]] : []);
  const close = useCallback(() => setSheet(false), []);
  const toggle = (r: string) => setPicked((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]));

  return (
    <Screen
      className="wrp"
      footer={
        <Button variant="secondary" className="wrp-skip" onClick={() => next()}>
          Skip for now
        </Button>
      }
      overlay={
        <BottomSheet open={sheet} onClose={close}>
          <div className="wrp-sheet">
            <div className="wrp-sheet__head">
              <Text as="h2" variant="title-lg" align="center">
                What didn’t you <Em>like?</Em>
              </Text>
              <Text variant="caption" tone="tertiary" align="center">
                Choose all that apply
              </Text>
            </div>
            <div className="wrp-options" role="group" aria-label="What didn't you like?">
              {REASONS.map((r) => {
                const on = picked.includes(r);
                return (
                  <button key={r} className={`wrp-option ${on ? 'is-selected' : ''}`} aria-pressed={on} onClick={() => toggle(r)}>
                    <span className="wrp-option__box">{on && <Icon name="check" size={16} strokeWidth={2.4} />}</span>
                    <span className="ds-text ds-text--body">{r}</span>
                  </button>
                );
              })}
            </div>
            <div className="wrp-tip">
              <Icon name="camera" size={22} />
              <div>
                <span className="ds-text ds-text--caption wrp-tip__title">Want a more accurate result?</span>
                <span className="ds-text ds-text--caption ds-tone--secondary">Try again with new photos: good daylight, face straight to the camera, hair down.</span>
              </div>
            </div>
            <div className="wrp-cta">
              <Button disabled={!picked.length} onClick={() => next()}>
                Send feedback
              </Button>
              <Button variant="secondary" icon="refresh" onClick={() => go('photo')}>
                Retake with new photos
              </Button>
            </div>
          </div>
        </BottomSheet>
      }
    >
      <ReportFan />
      <div className="wrp-text">
        <Text as="h1" variant="title-xl" align="center">
          Do you like<br />your <Em>results?</Em>
        </Text>
        <Text variant="body" tone="secondary" align="center">
          Your feedback helps us pick even better looks for you.
        </Text>
      </div>
      <div className="wrp-vote">
        <button className="wrp-vote__btn" onClick={() => setSheet(true)}>
          <span className="wrp-vote__circle">
            <Icon name="thumb-down" size={30} />
          </span>
          <span className="ds-text ds-text--caption ds-tone--placeholder">Not good</span>
        </button>
        <button className="wrp-vote__btn" onClick={() => next()}>
          <span className="wrp-vote__circle">
            <Icon name="thumb-up" size={30} />
          </span>
          <span className="ds-text ds-text--caption ds-tone--placeholder">Like it!</span>
        </button>
      </div>
    </Screen>
  );
}
