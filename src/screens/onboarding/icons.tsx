/**
 * Onboarding-local icons (redraws of the Figma SVG assets; 24px grid unless noted, currentColor).
 */
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number, rest: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...rest,
});

export const ArrowRight = ({ size = 28, ...r }: P) => (
  <svg {...base(size, r)} strokeWidth={1.6}>
    <path d="M4.5 12h15m-5.5-5.5L19.5 12 14 17.5" />
  </svg>
);

/** Multicolor sun + cloud + raindrop (location card, 28px). */
export const WeatherIcon = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="1.5 2 23 23" aria-hidden>
    <g stroke="#FFC233" strokeWidth="1.6" strokeLinecap="round">
      <path d="M9 3.2v1.6M4.2 5.2l1.1 1.1M2.6 10h1.6M13.8 5.2l-1.1 1.1" />
    </g>
    <path d="M6 11.2a3.3 3.3 0 0 1 6.3-1.4" stroke="#FFC233" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M9.2 20.5a4.2 4.2 0 0 1-.4-8.4 5.6 5.6 0 0 1 10.7 1.4 3.5 3.5 0 0 1 .3 7Z" fill="#fff" />
    <path d="M14.5 18.2c1.3 1.6 2.1 2.8 2.1 3.8a2.1 2.1 0 0 1-4.2 0c0-1 .8-2.2 2.1-3.8Z" fill="#4DA6FF" stroke="#1A1B1F" strokeWidth=".8" />
  </svg>
);

export const Check = ({ size = 20, ...r }: P) => (
  <svg {...base(size, r)} strokeWidth={r.strokeWidth ?? 2.2}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const Plus = ({ size = 24, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const Pencil = ({ size = 18, ...r }: P) => (
  <svg {...base(size, r)} strokeWidth={r.strokeWidth ?? 2}>
    <path d="m14.5 5.5 4 4M4 20l1-5L15.5 4.5a1.4 1.4 0 0 1 2 0l2 2a1.4 1.4 0 0 1 0 2L9 19l-5 1Z" />
  </svg>
);

/* ── Photo-check slot glyphs (56px, grey) ────────────────────────── */
export const SmileFace = ({ size = 56 }: { size?: number }) => (
  <svg {...base(size, {})} viewBox="5 5 46 46" strokeWidth={2.2}>
    <circle cx="28" cy="28" r="18" />
    <circle cx="21.5" cy="24" r="1.6" fill="currentColor" stroke="none" />
    <circle cx="34.5" cy="24" r="1.6" fill="currentColor" stroke="none" />
    <path d="M20.5 32c4 4.5 11 4.5 15 0" />
  </svg>
);

/** Head in profile facing right; pass mirrored for left profile. */
export const ProfileHead = ({ size = 56, mirrored }: { size?: number; mirrored?: boolean }) => (
  <svg {...base(size, {})} viewBox="5 5 46 46" strokeWidth={2.2} style={mirrored ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M19 46c-5-4-8.5-9.5-8.5-17C10.5 17.5 19 10 28.5 10 36.5 10 42 15.5 42 22.5l3.5 6.5-3.3 1.2v4c0 2.4-1.8 4.2-4.2 4.2h-3l-.6 7.4" />
    <circle cx="37" cy="23.5" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

/* ── Tips (20px, mint) ───────────────────────────────────────────── */
export const TipSun = () => (
  <svg {...base(20, {})} viewBox="0 0 20 20" strokeWidth={1.5}>
    <circle cx="10" cy="10" r="3.3" />
    <path d="M10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M4.3 15.7l1.3-1.3M14.4 5.6l1.3-1.3" />
  </svg>
);
export const TipUser = () => (
  <svg {...base(20, {})} viewBox="0 0 20 20" strokeWidth={1.6}>
    <circle cx="10" cy="6.5" r="3.3" />
    <path d="M3.5 17.5c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5" />
  </svg>
);
export const TipGlasses = () => (
  <svg {...base(20, {})} viewBox="0 0 20 20" strokeWidth={1.6}>
    <circle cx="5.5" cy="11.5" r="3" />
    <circle cx="14.5" cy="11.5" r="3" />
    <path d="M8.5 11.5c1-.9 2-.9 3 0M2 4l16 13" />
  </svg>
);
export const TipHair = () => (
  <svg {...base(20, {})} viewBox="0 0 20 20" strokeWidth={1.6}>
    <path d="M3.5 17.5V10a6.5 6.5 0 0 1 13 0v7.5" />
    <path d="M7 17.5V10.5a3 3 0 0 1 6 0v7" />
  </svg>
);

/* ── Look Book empty tiles (40px, grey) ──────────────────────────── */
export const Scissors = () => (
  <svg {...base(40, {})} viewBox="4 4 32 32" strokeWidth={1.7}>
    <circle cx="12" cy="29" r="4" />
    <circle cx="28" cy="29" r="4" />
    <path d="M14.8 26.2 27 9M25.2 26.2 13 9" />
  </svg>
);
export const Cosmetic = () => (
  <svg {...base(40, {})} viewBox="4 4 32 32" strokeWidth={1.7}>
    <path d="M7 32V18.5h7V32Z" />
    <path d="M8 18.5V13l5-3v8.5" />
    <circle cx="26" cy="18" r="6.5" />
    <path d="M26 24.5V32m-4 0h8" />
  </svg>
);
export const Hanger = () => (
  <svg {...base(40, {})} viewBox="4 4 32 32" strokeWidth={1.7}>
    <path d="M17 12.5a3 3 0 1 1 3 3v3L6 27.5a1 1 0 0 0 .6 1.8h26.8a1 1 0 0 0 .6-1.8L20 18.5" />
  </svg>
);

/** Edit glyph on filled photo slots (Figma shows a short diagonal stroke). */
export const EditSlash = ({ size = 14 }: { size?: number }) => (
  <svg {...base(size, {})} strokeWidth={2.6}>
    <path d="M7 17 17 7" />
  </svg>
);
