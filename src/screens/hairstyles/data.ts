/**
 * Hairstyle detail content — the "Best hairstyle — editorial" page is fully data-driven.
 *
 * HairstyleDetail renders, top to bottom:
 *   1. photo stage   — hero card (photo + score ring + eyebrow + name) for the active angle,
 *                       or the "photo missing" / "generating" states for an angle with no photo
 *   2. angle tabs     — Front / Angle / Side / Back (switch the photo)
 *   3. why            — serif title + lead paragraph + reasons list (eyebrow / title / body)
 *   4. sections       — OPTIONAL extra editorial blocks (see HairstyleSection) — for styles whose
 *                       Figma frames are taller and carry more content than the lob
 *   5. poll           — "Rate this look" (thumbs up / down → reason sheet)
 *   6. save card      — "Save for your hairdresser"
 *   7. footer         — back + Next pill (title + target screen id)
 *
 * To add a style: add an entry to `hairstyles` keyed by its id. Only `id`, `name`, `score`,
 * `photos` and `why` are required; everything else falls back to `defaultCopy`.
 * Unknown ids fall back to `hairstyles.lob` (see getHairstyle).
 */

export type Angle = 'front' | 'angle' | 'side' | 'back';

export const angles: { id: Angle; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'angle', label: 'Angle' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
];

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

/** One "Why this cut?" reason: uppercase eyebrow → serif title (24px) → body. */
export interface HairstyleReason {
  eyebrow: string;
  title: string;
  body: string;
}

/**
 * Optional extra editorial blocks, rendered between the reasons and the poll, in order.
 * Every kind maps onto a design-system component:
 *  - 'spec'      → SectionHeader + SpecSheet (label / value rows)
 *  - 'checklist' → SectionHeader + CheckItem rows (kind 'check' = recommend, 'cross' = avoid)
 *  - 'entries'   → SectionHeader + EntryList of Entry (eyebrow / serif title / body)
 *  - 'quote'     → PullQuote with optional caption
 *  - 'text'      → optional serif title + lead paragraph
 */
export type HairstyleSection =
  | { kind: 'spec'; heading?: string; rows: { label: string; value: string }[] }
  | { kind: 'checklist'; heading?: string; items: { kind?: 'check' | 'cross'; title: string; body?: string }[] }
  | { kind: 'entries'; heading?: string; entries: HairstyleReason[] }
  | { kind: 'quote'; quote: string; caption?: string }
  | { kind: 'text'; title?: string; body: string };

/** Copy for an angle that has no photo yet ("photo missing" + "generating" states). */
export interface MissingAngleCopy {
  title: string;
  body: string;
  cta: string;
  help: string;
  generatingTitle: string;
  generatingBody: string;
}

export interface HairstyleData {
  id: string;
  /** "Textured collarbone lob" — hero title */
  name: string;
  /** hero eyebrow, default "Your best hairstyle" */
  eyebrow?: string;
  /** match score in % (score ring) */
  score: number;
  /**
   * Photo per angle. `hero` (optional) is shown for the Front tab on the "best" hero screen
   * when it differs from the regular front shot. An angle without a photo renders the
   * "photo missing" state.
   */
  photos: Partial<Record<Angle | 'hero', string>>;
  why: {
    title?: string; // default "Why this cut?"
    intro: string;
    reasons: HairstyleReason[];
  };
  /** optional extra sections (taller frames) */
  sections?: HairstyleSection[];
  /** overrides for the poll copy */
  poll?: Partial<PollCopy>;
  /** overrides for the save card copy */
  save?: { title?: string; subtitle?: string };
  /** Next pill in the footer */
  next?: { title: string; to: string };
  /** overrides for the missing/generating copy of a given angle */
  missing?: Partial<Record<Angle, Partial<MissingAngleCopy>>>;
}

export interface PollCopy {
  heading: string;
  question: string;
  thanks: string;
  sheetTitle: string;
  sheetSubtitle: string;
  reasons: string[];
  placeholder: string;
  send: string;
}

const angleNoun: Record<Angle, string> = {
  front: 'front photo',
  angle: 'angled photo',
  side: 'side profile',
  back: 'back view',
};

/** Shared copy (Figma), used unless a style overrides it. */
export const defaultCopy = {
  eyebrow: 'Your best hairstyle',
  whyTitle: 'Why this cut?',
  poll: {
    heading: 'Rate this look',
    question: 'Do you like this result?',
    thanks: 'Thanks! Glad you like it.',
    sheetTitle: "What didn't you like?",
    sheetSubtitle: 'Choose all that apply. It helps us find better looks for you.',
    reasons: ["Doesn't look like me", 'Not my style', 'Wrong length', 'Hair color', 'Looks unrealistic', 'Something else'],
    placeholder: 'Tell us more (optional)',
    send: 'Send',
  } satisfies PollCopy,
  save: { title: 'Save for your hairdresser', subtitle: 'All angles and cut notes in one image' },
  next: { title: 'Other good matches', to: 'more-styles' },
  missing: (angle: Angle): MissingAngleCopy => {
    const noun = angleNoun[angle];
    return {
      title: `Add your ${noun}`,
      body: `We don't have a photo of your ${noun} yet. Upload one and we'll create this view of the look.`,
      cta: `Upload ${noun}`,
      help: `How to take a good ${noun} photo`,
      generatingTitle: `Creating your ${noun}…`,
      generatingBody: 'This takes about 5–10 seconds.',
    };
  },
};

export const hairstyles: Record<string, HairstyleData> = {
  lob: {
    id: 'lob',
    name: 'Textured collarbone lob',
    score: 96,
    photos: {
      hero: asset('lob-hero.jpg'),
      front: asset('lob-front.jpg'),
      angle: asset('lob-angle.jpg'),
      side: asset('lob-side.jpg'),
      back: asset('lob-back.jpg'),
    },
    why: {
      intro: 'It works with your face, not against it. We matched it to your analysis:',
      reasons: [
        { eyebrow: 'Length below the jaw', title: 'Completes your oval', body: 'The collarbone length adds width where your face tapers.' },
        { eyebrow: 'Layers at the cheekbones', title: 'Highlights your best feature', body: 'Face-framing layers start at your cheekbones, your strongest feature.' },
        { eyebrow: 'Solid ends', title: 'Gives fine hair body', body: 'The solid perimeter makes fine hair look thicker.' },
      ],
    },
    next: { title: 'Other good matches', to: 'more-styles' },
  },
};

export function getHairstyle(id: string | undefined): HairstyleData {
  return (id && hairstyles[id]) || hairstyles.lob;
}
