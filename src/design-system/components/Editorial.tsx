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
      {children && <p className="ds-text ds-text--body ds-tone--body">{children}</p>}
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
