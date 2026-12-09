import type { ReactNode } from 'react';

/** Score ring — 72px black disc + 8px arc, sweep = value%. */
export function ScoreRing({ value, size = 72 }: { value: number; size?: number }) {
  const r = 32; // Figma: arc on a 64px circle, 8px stroke centred → spans radius 28–36 in a 72 box
  const c = 2 * Math.PI * r;
  return (
    <div className="ds-score" style={{ width: size, height: size }}>
      <svg viewBox="0 0 72 72" width={size} height={size}>
        <circle cx="36" cy="36" r="36" fill="#000" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="var(--color-score)"
          strokeWidth="8"
          strokeDasharray={`${(c * value) / 100} ${c}`}
          transform="rotate(-90 36 36)"
        />
      </svg>
      <span className="ds-score__value">{value}%</span>
    </div>
  );
}

/** Hero photo card (392×525, r12) with green/black overlay, score ring, eyebrow and serif title. */
export function HeroCard({ src, eyebrow, title, score, children, aspect = '392 / 525' }: { src?: string; eyebrow?: ReactNode; title?: ReactNode; score?: number; children?: ReactNode; aspect?: string }) {
  return (
    <div className="ds-hero" style={{ aspectRatio: aspect }}>
      {src ? <img src={src} alt="" className="ds-hero__img" /> : <div className="ds-hero__img ds-hero__img--empty" />}
      {children}
      {(eyebrow || title || score !== undefined) && (
        <div className="ds-hero__overlay">
          {score !== undefined && <ScoreRing value={score} />}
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
