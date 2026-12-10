import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Button, ScoreRing, Screen } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { getHairstyle, resultStyles, type ResultStyleId } from './data';
import './hairstyle-result.css';

/**
 * "Best hairstyle — result (scroll)" — Figma 395:12384 / 395:12424 / 395:12464.
 * A 3-card carousel (bob → lilac → pixie) with a dot stepper.
 *  - swipe left / right on the card (or tap a dot) → slides to result-<style>
 *  - drag up or tap the card (Figma ON_DRAG on "details") / Continue → <style>-front
 */
export default function HairstyleResult({ styleId }: { styleId: ResultStyleId }) {
  const { go } = useFlow();
  const start = Math.max(0, resultStyles.indexOf(styleId));
  const [index, setIndex] = useState(start);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const viewport = useRef<HTMLDivElement>(null);

  const current = resultStyles[index];
  const openDetail = () => go(`${current}-front`);

  const slideTo = (i: number) => {
    const target = Math.min(resultStyles.length - 1, Math.max(0, i));
    setDx(0);
    if (target === index) return;
    setIndex(target);
  };

  // after the slide transition settles (420ms), move the route so deep links / back work
  useEffect(() => {
    if (resultStyles[index] === styleId) return;
    const t = window.setTimeout(() => go(`result-${resultStyles[index]}`), 440);
    return () => window.clearTimeout(t);
  }, [index, styleId, go]);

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
      // rubber-band at the ends
      const atEdge = (mx > 0 && index === 0) || (mx < 0 && index === resultStyles.length - 1);
      setDx(atEdge ? mx / 3 : mx);
    }
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d || d.id !== e.pointerId) return;
    const mx = e.clientX - d.x;
    const my = e.clientY - d.y;
    const w = viewport.current?.offsetWidth ?? 392;
    if (!d.moved) return openDetail(); // tap
    if (Math.abs(mx) > Math.abs(my)) {
      if (mx < -w * 0.18) return slideTo(index + 1);
      if (mx > w * 0.18) return slideTo(index - 1);
    } else if (my < -40) {
      setDx(0);
      return openDetail(); // drag up → details
    }
    setDx(0);
  };

  const trackStyle: CSSProperties = {
    transform: `translateX(calc(${-index} * (100% + var(--space-16)) + ${dx}px))`,
    transition: dragging ? 'none' : undefined,
  };

  return (
    <Screen className="res" footer={<Button onClick={openDetail}>Continue</Button>}>
      <div className="res-content">
        <div
          ref={viewport}
          className="res-viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
            setDragging(false);
            setDx(0);
          }}
          role="group"
          aria-roledescription="carousel"
          aria-label="Other good matches"
        >
          <div className="res-track" style={trackStyle}>
            {resultStyles.map((id, i) => (
              <ResultCard key={id} styleId={id} active={i === index} />
            ))}
          </div>
        </div>

        <div className="res-dots" role="tablist" aria-label="Choose a hairstyle">
          {resultStyles.map((id, i) => (
            <button
              key={id}
              role="tab"
              aria-selected={i === index}
              aria-label={getHairstyle(id).name}
              className={`res-dot ${i === index ? 'is-active' : ''}`}
              onClick={() => slideTo(i)}
            />
          ))}
        </div>
      </div>
    </Screen>
  );
}

/** One carousel card: photo, accent ring, match label, sans title (Figma "result"). */
function ResultCard({ styleId, active }: { styleId: ResultStyleId; active: boolean }) {
  const s = getHairstyle(styleId);
  return (
    <article
      className="res-card"
      aria-hidden={!active}
      style={{ '--accent': s.accent ?? 'var(--color-score)' } as CSSProperties}
    >
      <img className="res-card__img" src={s.photos.result ?? s.photos.front} alt="" draggable={false} />
      <div className="res-card__overlay">
        <span className="res-card__label">{s.eyebrow}</span>
        <span className="res-card__title">{s.name}</span>
      </div>
      <div className="res-card__ring">
        <ScoreRing value={s.score} play={active} />
      </div>
    </article>
  );
}
