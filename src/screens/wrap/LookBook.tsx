import { useState } from 'react';
import { Button, Em, Icon, Screen, Text, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { ReportFan } from './shared';
import './wrap.css';

const INSIDE = [
  { icon: 'face', text: 'Face shape & proportions' },
  { icon: 'scissors', text: 'Your best hairstyles with photos' },
  { icon: 'palette', text: 'Color type & your best shades' },
] as const;

/** "Your full look book, in one PDF" — export upsell (Figma 419:14023). */
export default function LookBook() {
  const { next } = useFlow();
  const [saved, setSaved] = useState(0);
  return (
    <Screen
      className="wrp"
      footer={
        <div className="wrp-cta">
          <Button icon="download" onClick={() => setSaved((n) => n + 1)}>
            Export report as PDF
          </Button>
          <Button variant="secondary" onClick={() => next()}>
            Continue
          </Button>
        </div>
      }
      overlay={<Toast open={saved > 0} id={saved} title="Download started" caption="Your look book · PDF" onClose={() => setSaved(0)} />}
    >
      <ReportFan />
      <div className="wrp-text">
        <Text as="h1" variant="title-xl" align="center">
          Your full look book,<br />in <Em>one PDF</Em>
        </Text>
        <Text variant="body" tone="secondary" align="center">
          Show it to your stylist, keep it for your next salon visit or share it with friends.
        </Text>
      </div>
      <ul className="wrp-inside">
        {INSIDE.map((r) => (
          <li key={r.text}>
            <Icon name={r.icon} size={24} />
            <span className="ds-text ds-text--body">{r.text}</span>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
