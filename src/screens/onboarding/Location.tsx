import { useState } from 'react';
import { Screen, Text, Button, Icon } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { SystemAlert } from '../../prototype/device/SystemAlert';
import { WeatherIcon } from './icons';
import './onboarding.css';

export default function Location(_props: Record<string, unknown>) {
  const { data, update, next, mode } = useFlow();
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [city, setCity] = useState(data.city);

  const confirm = () => {
    if (!city.trim()) return;
    update({ city: city.trim() });
    next();
  };

  // "No, use my location" → system location permission prompt.
  // Allow → we have the location, continue. Don't Allow → let the user type the city.
  const granted = () => {
    setAsking(false);
    next();
  };
  const denied = () => {
    setAsking(false);
    setCity('');
    setEditing(true);
  };
  const askLocation = () => {
    if (mode === 'phone' && 'geolocation' in navigator) {
      // on a real device the browser shows its own prompt
      navigator.geolocation.getCurrentPosition(granted, denied, { timeout: 15000 });
    } else {
      setAsking(true);
    }
  };

  return (
    <Screen
      padded={false}
      footer={
        <div className="onb-cta-stack" style={{ gap: 12, marginBottom: -8 }}>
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
                askLocation();
              }
            }}
          >
            {editing ? 'Use detected city' : 'No, use my location'}
          </Button>
        </div>
      }
    >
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
      {asking && (
        <SystemAlert
          title={'\u201cweb.reface.app\u201d Would Like to Use Your Current Location'}
          actions={[
            { label: "Don\u2019t Allow", onPress: denied },
            { label: 'Allow', onPress: granted, bold: true },
          ]}
        />
      )}
    </Screen>
  );
}
