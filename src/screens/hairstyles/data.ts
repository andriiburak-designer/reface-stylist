/**
 * Hairstyle detail content — the "Best hairstyle — editorial" page is fully data-driven.
 *
 * HairstyleDetail renders, top to bottom:
 *   1. photo stage   — hero card (photo + score ring + eyebrow + name) for the active angle,
 *                       or the "photo missing" / "generating" states for an angle with no photo
 *   2. angle tabs     — Front / Angle / Side / Back (switch the photo)
 *   3. why            — serif title + lead paragraph + reasons list (eyebrow / title / body; optional)
 *   4. sections       — OPTIONAL extra editorial blocks (see HairstyleSection) — for styles whose
 *                       Figma frames are taller and carry more content than the lob
 *   5. poll           — "Rate this look" (thumbs up / down → reason sheet)
 *   6. save card      — "Save for your hairdresser"
 *   7. footer         — back + Next pill (title + target screen id), or a full-width primary
 *                       button (`next.variant: 'button'`, the "more styles" frames)
 *
 * The same entry also feeds HairstyleResult (the "result" carousel card: photos.result, eyebrow,
 * name, score, accent).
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
 *  - 'spec'      → SectionHeader + SpecSheet (label / value rows, value right-aligned)
 *  - 'rows'      → SectionHeader + cut-notes table (88px uppercase label column + left-aligned value)
 *  - 'checklist' → SectionHeader + CheckItem rows (kind 'check' = recommend, 'cross' = avoid)
 *  - 'entries'   → SectionHeader + EntryList of Entry (eyebrow / serif title / body)
 *  - 'quote'     → PullQuote with optional caption
 *  - 'text'      → optional serif title + lead paragraph
 */
export type HairstyleSection =
  | { kind: 'spec'; heading?: string; rows: { label: string; value: string }[] }
  | { kind: 'rows'; heading?: string; rows: { label: string; value: string }[] }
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
  /** trailing part of `name` set in serif italic in the hero ("Blunt bob with heavy *bangs*") */
  nameItalic?: string;
  /** hero title size: 'xl' (32/40, default) or 'md' (24/32 — long names) */
  nameSize?: 'xl' | 'md';
  /** hero eyebrow, default "Your best hairstyle" (match label: "Great match", "Good match", "Worth a try") */
  eyebrow?: string;
  /** match colour: score ring + tint of the hero gradient. Default --color-score (green). */
  accent?: string;
  /** match score in % (score ring) */
  score: number;
  /**
   * Photo per angle. `hero` (optional) is shown for the Front tab on the "best" hero screen
   * when it differs from the regular front shot. An angle without a photo renders the
   * "photo missing" state.
   */
  photos: Partial<Record<Angle | 'hero' | 'result', string>>;
  why: {
    title?: string; // default "Why this cut?"
    intro: string;
    reasons?: HairstyleReason[];
  };
  /** optional extra sections (taller frames) */
  sections?: HairstyleSection[];
  /** overrides for the poll copy */
  poll?: Partial<PollCopy>;
  /** overrides for the save card copy */
  save?: { title?: string; subtitle?: string };
  /** Footer CTA: Next pill (default) or full-width primary button ('button', title = label) */
  next?: { title: string; to: string; variant?: 'pill' | 'button' };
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
      help: `How to take a good ${noun}${noun.endsWith('photo') ? '' : ' photo'}`,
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

  // ── More styles (Figma 395:12384… result carousel, 398:5857… editorial frames)
  bob: {
    id: 'bob',
    name: 'Blunt bob with heavy bangs',
    nameItalic: 'bangs',
    nameSize: 'md',
    eyebrow: 'Great match',
    accent: '#ddff55',
    score: 82,
    photos: {
      result: asset('res-bob.jpg'),
      front: asset('bob-front.jpg'),
      angle: asset('bob-angle.jpg'),
      side: asset('bob-side.jpg'),
      back: asset('bob-back.jpg'),
    },
    why: { intro: 'Heavy bangs shorten a long face. A blunt one-length line makes fine hair look thicker.' },
    sections: [
      {
        kind: 'rows',
        heading: 'The cut',
        rows: [
          { label: 'Length', value: 'Jaw line, all the way around' },
          { label: 'Shape', value: 'One-length bob, straight horizontal line' },
          { label: 'Layers', value: 'None, no graduation' },
          { label: 'Back', value: 'Same line as the sides' },
          { label: 'Part', value: 'No visible part, hair falls straight' },
          { label: 'Bangs', value: 'Heavy and blunt, at the eyebrows, blended into the sides at the temples' },
          { label: 'Ends', value: 'Cut blunt, slightly turned under' },
          { label: 'Color', value: 'Solid medium cool brown, no gray showing' },
          { label: 'Styling', value: 'Blow-dry smooth and straight' },
        ],
      },
      {
        kind: 'checklist',
        heading: 'What to avoid',
        items: [
          { kind: 'cross', title: 'Thinning the ends' },
          { kind: 'cross', title: 'Layers or a stacked back' },
          { kind: 'cross', title: 'Bangs shorter than the eyebrows' },
        ],
      },
    ],
    next: { title: 'Continue', to: 'result-lilac', variant: 'button' },
  },

  lilac: {
    id: 'lilac',
    name: 'Lilac spiral curls',
    nameItalic: 'curls',
    eyebrow: 'Good match',
    accent: '#ffeb55',
    score: 74,
    photos: {
      result: asset('res-lilac.jpg'),
      front: asset('lilac-front.jpg'),
      // angle: the three-quarter shot is missing in Figma (empty "Three-Quarter" sprite cell) →
      // the Angle tab shows the "Add your angled photo" state
      side: asset('lilac-side.jpg'),
      back: asset('lilac-back.jpg'),
    },
    why: { intro: 'Round volume at the sides adds width to a long face. Soft curls frame the face.' },
    sections: [
      {
        kind: 'rows',
        heading: 'The cut',
        rows: [
          { label: 'Length', value: 'Chin to the top of the shoulders, measured dry' },
          { label: 'Shape', value: 'Round, the same volume all around' },
          { label: 'Layers', value: 'Curly layers so the shape stays round, not a triangle' },
          { label: 'Back', value: 'Same length as the sides' },
          { label: 'Part', value: 'Center' },
          { label: 'Bangs', value: 'None' },
          { label: 'Texture', value: 'Tight ringlets. My hair is naturally wavy, so this needs a perm' },
          { label: 'Color', value: 'Pastel lilac over a silver base' },
          { label: 'Styling', value: 'Diffuse dry, no brushing' },
        ],
      },
      {
        kind: 'checklist',
        heading: 'What to avoid',
        items: [
          { kind: 'cross', title: 'Cutting curls wet and too short: they shrink' },
          { kind: 'cross', title: 'Thinning shears' },
          { kind: 'cross', title: 'Brushing the curls out' },
        ],
      },
    ],
    next: { title: 'Continue', to: 'result-pixie', variant: 'button' },
  },

  pixie: {
    id: 'pixie',
    name: 'Silver pixie',
    nameItalic: 'pixie',
    eyebrow: 'Worth a try',
    accent: '#ffc721',
    score: 68,
    photos: {
      result: asset('res-pixie.jpg'),
      front: asset('pixie-front.jpg'),
      angle: asset('pixie-angle.jpg'),
      side: asset('pixie-side.jpg'),
      back: asset('pixie-back.jpg'),
    },
    why: { intro: 'A long side fringe shortens a long face. Short sides keep fine hair neat.' },
    sections: [
      {
        kind: 'rows',
        heading: 'The cut',
        rows: [
          { label: 'Length', value: 'Short: longest on top, short at the sides' },
          { label: 'Shape', value: 'Tapered pixie' },
          { label: 'Top', value: 'Longer, piecey, soft lift at the crown' },
          { label: 'Sides', value: 'Short and neat around the ears, ears visible' },
          { label: 'Back', value: 'Tapered close at the nape' },
          { label: 'Part', value: 'Side' },
          { label: 'Bangs', value: 'Long side fringe across the forehead' },
          { label: 'Color', value: 'Bright silver-white, cool platinum, no yellow' },
          { label: 'Styling', value: 'A little paste, top swept to the side' },
        ],
      },
      {
        kind: 'checklist',
        heading: 'What to avoid',
        items: [
          { kind: 'cross', title: 'Clipper-short sides' },
          { kind: 'cross', title: 'Too much height on top' },
          { kind: 'cross', title: 'Cutting the fringe short' },
        ],
      },
    ],
    next: { title: 'Continue', to: 'what-to-skip', variant: 'button' },
  },
};

/** Order of the "more styles" result carousel (result-bob → result-lilac → result-pixie). */
export const resultStyles = ['bob', 'lilac', 'pixie'] as const;
export type ResultStyleId = (typeof resultStyles)[number];

export function getHairstyle(id: string | undefined): HairstyleData {
  return (id && hairstyles[id]) || hairstyles.lob;
}
