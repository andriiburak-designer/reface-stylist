import { Button, Em, ScoreRing, Screen, Text } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { useState } from 'react';
import { avoidStyles, newAvoidVisit } from './data';
import './avoid.css';

/** "Avoid following hairstyles" — 2×2 grid with red match rings (Figma 419:14849). Tap a tile → full-screen carousel. */
export default function AvoidGrid() {
  const { go, next } = useFlow();
  useState(newAvoidVisit); // a fresh visit each time the grid mounts
  return (
    <Screen className="avd" footer={<Button onClick={() => next()}>Continue</Button>}>
      <div className="avd-grid">
        {avoidStyles.map((s, i) => (
          <button key={s.id} className="avd-tile" onClick={() => go(`avoid-${s.id}`)} aria-label={`${s.name}, ${s.score}% match`}>
            <img className="avd-tile__img" src={s.photo} alt="" style={{ objectPosition: s.focus }} draggable={false} />
            <span className="avd-tile__ring">
              <ScoreRing value={s.score} size={56} delay={350 + i * 120} />
            </span>
          </button>
        ))}
      </div>
      <Text as="h1" variant="title-xl" align="center" className="avd-title">
        Avoid following <Em>hairstyles</Em>
      </Text>
    </Screen>
  );
}
