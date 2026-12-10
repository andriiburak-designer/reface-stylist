import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Button, ScoreRing, Screen } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { AFTER_AVOID, avoidStyles, ringKey } from './data';
import './avoid.css';

/**
 * Full-screen view of the styles to avoid (Figma 419:14817 / 14913 / 14945 / 14977).
 * Swipe left / right (or tap a dot) to change card; Next goes to the next card,
 * the last card's Continue leaves the block. The route follows the card (avoid-1…4).
 */
export default function AvoidCarousel({ index: start = 0 }: { index?: number }) {
  const { go } = useFlow();
  const [index, setIndex] = useState(start);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const last = avoidStyles.length - 1;

  const slideTo = (i: number) => {
    setDx(0);
    setIndex(Math.min(last, Math.max(0, i)));
  };

  // the screen stays mounted across avoid-1…4 (shared layerKey): follow route changes from outside (sidebar, back)
  useEffect(() => setIndex(start), [start]);

  // after the slide settles, move the route (no screen transition) so deep links / back work
  useEffect(() => {
    if (index === start) return;
    const t = window.setTimeout(() => go(`avoid-${avoidStyles[index].id}`, { transition: 'none' }), 440);
    return () => window.clearTimeout(t);
  }, [index, start, go]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const mx = e.clientX - d.x;
    const my = e.clientY - d.y;
    if (Math.abs(mx) > 6 || Math.abs(my) > 6) d.moved = true;
    if (Math.abs(mx) > Math.abs(my)) {
      const atEdge = (mx > 0 && index === 0) || (mx < 0 && index === last);
      setDx(atEdge ? mx / 3 : mx);
    }
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d || d.id !== e.pointerId) return;
    const mx = e.clientX - d.x;
    const w = viewport.current?.offsetWidth ?? 392;
    if (d.moved && mx < -w * 0.18) return slideTo(index + 1);
    if (d.moved && mx > w * 0.18) return slideTo(index - 1);
    setDx(0);
  };

  const trackStyle: CSSProperties = {
    transform: `translateX(calc(${-index} * (100% + var(--space-16)) + ${dx}px))`,
    transition: dragging ? 'none' : undefined,
  };

  const isLast = index === last;

  return (
    <Screen
      className="avd"
      footer={<Button onClick={() => (isLast ? go(AFTER_AVOID) : slideTo(index + 1))}>{isLast ? 'Continue' : 'Next'}</Button>}
    >
      <div className="avd-content">
        <div
          ref={viewport}
          className="avd-viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          role="group"
          aria-roledescription="carousel"
          aria-label="Hairstyles to avoid"
        >
          <div className="avd-track" style={trackStyle}>
            {avoidStyles.map((s, i) => (
              <article key={s.id} className="avd-card" aria-hidden={i !== index}>
                <img className="avd-card__img" src={s.photo} alt="" style={{ objectPosition: s.focus }} draggable={false} />
                <div className="avd-card__overlay">
                  <ScoreRing value={s.score} play={i === index} onceKey={ringKey(s.id)} />
                  <span className="ds-text ds-text--eyebrow avd-card__eyebrow">{s.eyebrow}</span>
                  <span className="ds-text ds-text--name-serif avd-card__title">{s.name}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="avd-dots" role="tablist" aria-label="Choose a hairstyle">
          {avoidStyles.map((s, i) => (
            <button key={s.id} role="tab" aria-selected={i === index} aria-label={s.name} className={`avd-dot ${i === index ? 'is-active' : ''}`} onClick={() => slideTo(i)} />
          ))}
        </div>
      </div>
    </Screen>
  );
}
