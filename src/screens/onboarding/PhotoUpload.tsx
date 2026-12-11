import { Screen, Button } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { onbAssets } from './assets';
import './onboarding.css';

/**
 * Figma 395:12848 — "This is your AI Avatar / Does it look like you?".
 * Always shows the generated AI avatar (Figma art), never one of the user's raw uploads.
 * Yes → continue the flow with it; No → photo check, opened with the photos uploaded on the web
 * funnel already sorted into the slots (or "Not used").
 */
export default function PhotoUpload(_props: Record<string, unknown>) {
  const { next, go } = useFlow();
  return (
    <Screen
      center
      className="onb-photo"
      footer={
        <div className="onb-cta-stack">
          <Button icon="check" onClick={() => next()}>Yes, looks like me</Button>
          <Button variant="secondary" icon="close" onClick={() => go('photo-check-uploaded')}>
            No, try other photos
          </Button>
        </div>
      }
    >
      <div className="onb-photo__stack">
        <img className="onb-photo__img" src={onbAssets.avatar} alt="Your AI avatar" />
        <div className="onb-photo__texts">
          <p className="onb-photo__pre">This is your AI Avatar</p>
          <h1 className="onb-title-36">Does it look like you?</h1>
        </div>
      </div>
    </Screen>
  );
}
