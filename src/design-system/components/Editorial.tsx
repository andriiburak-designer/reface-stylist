import type { ReactNode } from 'react';
import { Icon } from './Icon';

/** "N°01 ——" kicker */
export function Kicker({ children }: { children: ReactNode }) {
  return (
    <div className="ds-kicker">
      <span className="ds-text ds-text--eyebrow">{children}</span>
      <span className="ds-kicker__rule" />
    </div>
  );
}

/** Uppercase section head with a strong hairline under it ("YOUR FEATURES"). */
export function SectionHeader({ children }: { children: ReactNode }) {
  return (
    <div className="ds-section-head">
      <span className="ds-text ds-text--section-head">{children}</span>
    </div>
  );
}

/** Spec sheet — label/value rows with hairlines. */
export function SpecSheet({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <div className="ds-spec">
      {rows.map((r) => (
        <div className="ds-spec__row" key={r.label}>
          <span className="ds-text ds-text--spec-label ds-tone--secondary">{r.label}</span>
          <span className="ds-text ds-text--strong ds-spec__value">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Feature / reason entry: eyebrow → serif title → body. size md = "Why this cut" reasons (24px), lg = analysis features (28px). */
export function Entry({ eyebrow, title, children, size = 'lg' }: { eyebrow?: ReactNode; title: ReactNode; children?: ReactNode; size?: 'md' | 'lg' }) {
  return (
    <div className="ds-entry">
      {eyebrow && <span className="ds-text ds-text--eyebrow ds-tone--secondary">{eyebrow}</span>}
      <span className={`ds-text ds-text--title-${size}`}>{title}</span>
      {children && <div className="ds-text ds-text--body ds-tone--body">{children}</div>}
    </div>
  );
}

/** List of entries separated by hairlines. divider: strong (reasons) | subtle (features) */
export function EntryList({ children, divider = 'subtle', topRule }: { children: ReactNode; divider?: 'strong' | 'subtle'; topRule?: boolean }) {
  return <div className={`ds-entry-list ds-entry-list--${divider} ${topRule ? 'has-top-rule' : ''}`}>{children}</div>;
}

/** Check (recommend) / cross (avoid) list item. */
export function CheckItem({ kind = 'check', title, children }: { kind?: 'check' | 'cross'; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="ds-check">
      <span className={`ds-check__icon ds-check__icon--${kind}`}>
        <Icon name={kind === 'check' ? 'check' : 'close'} size={14} strokeWidth={2.4} />
      </span>
      <div className="ds-check__text">
        <span className="ds-text ds-text--list-title">{title}</span>
        {children && <span className="ds-text ds-text--body ds-tone--body">{children}</span>}
      </div>
    </div>
  );
}

export function PullQuote({ children, caption }: { children: ReactNode; caption?: ReactNode }) {
  return (
    <figure className="ds-quote">
      <blockquote className="ds-text ds-text--quote">{children}</blockquote>
      {caption && <figcaption className="ds-text ds-text--eyebrow ds-tone--secondary">{caption}</figcaption>}
    </figure>
  );
}

/** Color swatch dot (hex or gradient) with a faint inner ring so dark/light shades read on black. */
export function Swatch({ color, size = 24, label }: { color: string; size?: number; label?: string }) {
  return <span className="ds-swatch" style={{ width: size, height: size, background: color }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

/** Row of named swatches (palette cards): 40px dots, name below. */
export function SwatchRow({ swatches }: { swatches: { name: string; color: string }[] }) {
  return (
    <div className="ds-swatch-row">
      {swatches.map((s) => (
        <span className="ds-swatch-row__item" key={s.name}>
          <Swatch color={s.color} size={40} />
          <span className="ds-text ds-text--meta ds-tone--secondary">{s.name}</span>
        </span>
      ))}
    </div>
  );
}

/** Shade list item: swatch → name → body → optional "Best for" meta line. Same rhythm as CheckItem. */
export function ShadeItem({ color, name, children, meta }: { color: string; name: ReactNode; children?: ReactNode; meta?: ReactNode }) {
  return (
    <div className="ds-check ds-shade">
      <Swatch color={color} />
      <div className="ds-check__text">
        <span className="ds-text ds-text--list-title">{name}</span>
        {children && <span className="ds-text ds-text--body ds-tone--body">{children}</span>}
        {meta && <span className="ds-text ds-text--caption ds-shade__meta">{meta}</span>}
      </div>
    </div>
  );
}
