import { Button, Em, Screen, Text, ZoomableImage } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import './style.css';

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

/** "You're a Soft Summer" — palette portrait + short description (Figma 419:14520). */
export default function ColorType() {
  const { next } = useFlow();
  return (
    <Screen className="ctype" footer={<Button onClick={() => next()}>Continue</Button>}>
      <div className="ctype__media">
        <ZoomableImage className="ctype__photo" src={asset('palette-soft-summer.jpg')} alt="Your Soft Summer palette around your portrait: dusty rose, sage, slate blue and other muted shades" width={360} height={480} />
      </div>
      <div className="ctype__text">
        <div className="ds-kicker">
          <span className="ds-text ds-text--eyebrow">Your color type</span>
          <span className="ds-kicker__rule" />
        </div>
        <Text as="h1" variant="display-serif">
          You're a Soft <Em>Summer</Em>
        </Text>
        <Text variant="lead" tone="secondary">
          Cool, gentle shades suit you best. Muted shades like dusty rose, sage and slate blue bring out your eyes without overpowering you.
        </Text>
      </div>
    </Screen>
  );
}
