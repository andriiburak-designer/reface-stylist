import type { CSSProperties, ReactNode } from 'react';
import { HeroCard } from '../../design-system/components';
import type { MissingAngleCopy } from './data';

export type PhotoStatus = 'ready' | 'missing' | 'generating';

/** 32px "add photo" glyph (image frame + plus) — local, not in the DS icon set. */
function ImagePlusIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
      <path d="M18 2.5v6M15 5.5h6" />
      <circle cx="9" cy="9.5" r="1.6" />
      <path d="m4.5 18.5 5-5 3.5 3.5 2.5-2.5 4 4" />
    </svg>
  );
}

/** 20px upload glyph (arrow up out of a tray). */
function UploadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 15V4m-5 5 5-5 5 5" />
      <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
    </svg>
  );
}

/**
 * The 392×525 photo area of the hairstyle page.
 *  - ready      → DS HeroCard (photo, score ring, eyebrow, title)
 *  - missing    → dashed empty card with upload CTA
 *  - generating → blurred photo + dim + title/body + animated progress bar;
 *                 calls onGenerated when the bar completes
 *
 * `accent` (more-styles frames): recolours the score ring + hero tint and pins the ring at a fixed
 * spot (22px into the 175px overlay), as in Figma 398:5857 etc.
 */
export function PhotoStage({
  status,
  src,
  placeholderSrc,
  eyebrow,
  title,
  score,
  scoreKey,
  accent,
  titleSize = 'xl',
  copy,
  onUpload,
  onGenerated,
}: {
  status: PhotoStatus;
  src?: string;
  /** image blurred behind the generating state */
  placeholderSrc?: string;
  eyebrow: string;
  title: ReactNode;
  score: number;
  /** the hero is remounted per angle: the score ring animates only the first time for this key */
  scoreKey?: string;
  accent?: string;
  titleSize?: 'xl' | 'md';
  copy: MissingAngleCopy;
  onUpload: () => void;
  onGenerated: () => void;
}) {
  if (status === 'missing') {
    return (
      <div className="lob-stage lob-stage--missing">
        <div className="lob-empty">
          <span className="lob-empty__icon">
            <ImagePlusIcon />
          </span>
          <div className="lob-empty__text">
            <p className="lob-empty__title">{copy.title}</p>
            <p className="ds-text ds-text--body ds-tone--secondary">{copy.body}</p>
          </div>
          <button className="lob-upload" onClick={onUpload}>
            <UploadIcon />
            <span>{copy.cta}</span>
          </button>
          <button className="lob-link" type="button">
            {copy.help}
          </button>
        </div>
      </div>
    );
  }

  if (status === 'generating') {
    return (
      <div className="lob-stage lob-stage--generating" aria-busy="true">
        {placeholderSrc && <img src={placeholderSrc} alt="" className="lob-stage__blur" />}
        <div className="lob-stage__dim" />
        <div className="lob-generating" role="status">
          <p className="lob-empty__title">{copy.generatingTitle}</p>
          <p className="ds-text ds-text--body ds-tone--secondary">{copy.generatingBody}</p>
          <div className="lob-progress">
            <span className="lob-progress__fill" onAnimationEnd={onGenerated} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`lob-stage lob-stage--ready ${accent ? 'lob-stage--accent' : ''} ${titleSize === 'md' ? 'lob-stage--title-md' : ''}`}
      style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}
    >
      <HeroCard key={src} src={src} eyebrow={eyebrow} title={title} score={score} scoreKey={scoreKey} />
    </div>
  );
}
