import { useEffect, useRef, useState, type ReactNode } from 'react';

/** keys of rings that already played their fill animation (so a remount doesn't replay it) */
const playedRings = new Set<string>();
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Score ring — 72px glass disc (black 20% + background blur 64) with a white 5% track and an 8px arc, sweep = value%.
 * When it becomes visible (and `play` is true) the arc fills from 0 and the number counts up
 * together. `onceKey`: play only the first time for this key (e.g. a hero card remounted per tab).
 */
export function ScoreRing({
  value,
  size = 72,
  play = true,
  delay = 350,
  duration = 1300,
  onceKey,
}: {
  value: number;
  size?: number;
  /** start the fill once visible; false holds it empty until it turns true (e.g. carousel card becomes active) */
  play?: boolean;
  delay?: number;
  duration?: number;
  onceKey?: string;
}) {
  const r = 32; // Figma: arc on a 64px circle, 8px stroke centred → spans radius 28–36 in a 72 box
  const c = 2 * Math.PI * r;
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const skip = reduced || (onceKey !== undefined && playedRings.has(onceKey));
  const [shown, setShown] = useState(skip ? value : 0);
  const [visible, setVisible] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  const done = useRef(skip);

  useEffect(() => {
    const node = el.current;
    if (!node || done.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.6 });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (done.current) {
      setShown(value);
      return;
    }
    if (!play || !visible) return;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      setShown(value * easeOutCubic(t));
      if (t < 1) raf = requestAnimationFrame(tick);
      else done.current = true;
    };
    const timer = window.setTimeout(() => {
      // remounts after this point (e.g. switching the angle tab) show the full value right away
      if (onceKey !== undefined) playedRings.add(onceKey);
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [play, visible, value, delay, duration, onceKey]);

  return (
    <div className="ds-score" style={{ width: size, height: size }} ref={el}>
      <svg viewBox="0 0 72 72" width={size} height={size}>
        {/* track under the arc: white 5% */}
        <circle cx="36" cy="36" r={r} fill="none" stroke="var(--color-score-track)" strokeWidth="8" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="var(--color-score)"
          strokeWidth="8"
          strokeDasharray={`${(c * shown) / 100} ${c}`}
          transform="rotate(-90 36 36)"
        />
      </svg>
      <span className="ds-score__value" aria-label={`${value}%`}>
        {Math.round(shown)}%
      </span>
    </div>
  );
}

/** Hero photo card (392×525, r12) with green/black overlay, score ring, eyebrow and serif title. */
export function HeroCard({ src, eyebrow, title, score, scoreKey, children, aspect = '392 / 525' }: { src?: string; eyebrow?: ReactNode; title?: ReactNode; score?: number; /** ScoreRing onceKey */ scoreKey?: string; children?: ReactNode; aspect?: string }) {
  return (
    <div className="ds-hero" style={{ aspectRatio: aspect }}>
      {src ? <img src={src} alt="" className="ds-hero__img" /> : <div className="ds-hero__img ds-hero__img--empty" />}
      {children}
      {(eyebrow || title || score !== undefined) && (
        <div className="ds-hero__overlay">
          {score !== undefined && <ScoreRing value={score} onceKey={scoreKey} />}
          {eyebrow && <span className="ds-text ds-text--eyebrow ds-tone--secondary">{eyebrow}</span>}
          {title && <span className="ds-text ds-text--title-xl">{title}</span>}
        </div>
      )}
    </div>
  );
}

/** Underlined tabs (Front / Angle / Side / Back). */
export function Tabs<T extends string>({ items, value, onChange }: { items: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div className="ds-tabs" role="tablist">
      {items.map((t) => (
        <button key={t.id} role="tab" aria-selected={t.id === value} className={`ds-tab ${t.id === value ? 'is-active' : ''}`} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
