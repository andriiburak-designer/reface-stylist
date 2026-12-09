import { useState } from 'react';
import { Screen, SegmentedProgress, Text, Button, Icon } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { WeatherIcon } from './icons';
import './onboarding.css';

export default function Location(_props: Record<string, unknown>) {
  const { data, update, next } = useFlow();
  const [editing, setEditing] = useState(false);
  const [city, setCity] = useState(data.city);

  const confirm = () => {
    if (!city.trim()) return;
    update({ city: city.trim() });
    next();
  };

  return (
    <Screen
      padded={false}
      footer={
        <div className="onb-cta-stack" style={{ gap: 10, marginBottom: -8 }}>
          <div className="onb-privacy">
            <Icon name="lock" size={16} strokeWidth={1.6} />
            <span>We only use your city, never your exact location.</span>
          </div>
          <Button className="onb-btn" onClick={confirm} disabled={!city.trim()}>
            {editing ? 'Continue' : "Yes, that's right"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              if (editing) {
                setCity(data.city);
                setEditing(false);
              } else {
                setCity('');
                setEditing(true);
              }
            }}
          >
            {editing ? 'Use detected city' : 'No, use my location'}
          </Button>
        </div>
      }
    >
      <SegmentedProgress total={15} done={2} />
      <div className="onb-loc__head">
        <Text as="h1" variant="display-onboarding" align="center">Where do you live?</Text>
        <Text variant="subtitle" align="center">Humid or dry, sunny or cold: we'll match your cut and styling to your local weather.</Text>
      </div>
      <div className="onb-loc__body">
        <div className="onb-city">
          <span className="onb-city__icon">
            <WeatherIcon />
          </span>
          <div className="onb-city__texts">
            {editing ? (
              <>
                <label className="onb-city__label" htmlFor="onb-city">Type your city</label>
                <input
                  id="onb-city"
                  className="onb-city__input"
                  autoFocus
                  value={city}
                  placeholder="e.g. Lisbon, Portugal"
                  onChange={(e) => setCity(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && confirm()}
                />
              </>
            ) : (
              <>
                <span className="onb-city__label">Looks like you're in</span>
                <Text as="span" variant="value-lg">{city}</Text>
              </>
            )}
          </div>
        </div>
      </div>
    </Screen>
  );
}
