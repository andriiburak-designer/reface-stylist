/**
 * Copy for the color & makeup reports (Figma: Section 8 — 419:14376, 419:14544, 419:14624, 419:14745).
 * Re-laid-out in the editorial "analysis report" format. Edit text here — the screens render
 * whatever is in these objects.
 *
 * Title parts: `[text, italic?]` — italic parts render in Newsreader Medium Italic.
 */

export interface Swatch {
  name: string;
  /** any CSS background (hex or gradient) */
  color: string;
}

export interface StyleEntry {
  eyebrow?: string;
  title: string;
  body: string;
  /** swatch row under the title (palette cards) */
  swatches?: Swatch[];
  /** one big swatch next to the title (hair color top 3) */
  swatch?: string;
}

export interface Shade {
  color: string;
  name: string;
  body: string;
  /** "Best for: …" line */
  bestFor?: string;
}

export type StyleSection =
  | { kind: 'entries'; heading: string; eyebrow?: string; intro?: string; items: StyleEntry[]; footnote?: string }
  | { kind: 'shades'; heading: string; eyebrow?: string; intro?: string; items: Shade[] }
  | { kind: 'checks'; heading: string; icon: 'check' | 'cross'; items: { title: string; body: string }[] }
  | { kind: 'quote'; caption: string; text: string };

export interface StyleReportCopy {
  number: string;
  title: [string, boolean?][];
  /** hero card with baked-in labels (public/assets/figma), 392×525 */
  hero: string;
  heroAlt: string;
  intro?: string;
  spec?: { label: string; value: string }[];
  /** green "What it means for you" box → pull quote */
  takeaway?: { caption: string; text: string };
  sections: StyleSection[];
  nextTitle: string;
}

const TAKEAWAY = 'What it means for you';

export const colorReport: StyleReportCopy = {
  number: 'N°04',
  title: [['Your color '], ['analysis', true]],
  hero: 'color-analysis-hero.jpg',
  heroAlt: 'Your color type: Soft Summer. Skin, eyes and hair close-ups, your palette and the colors to avoid',
  intro:
    'Your skin, eyes and hair share the same quality: light, slightly cool and softly muted, with very little contrast between them. That combination defines a Soft Summer.',
  spec: [
    { label: 'Color type', value: 'Soft Summer' },
    { label: 'Undertone', value: 'Neutral-cool' },
    { label: 'Contrast', value: 'Low' },
  ],
  takeaway: {
    caption: TAKEAWAY,
    text: 'Colors that repeat these qualities make your skin look even and your eyes brighter. Colors that break them, by being warm, bright or stark, take attention away from your face.',
  },
  sections: [
    {
      kind: 'entries',
      heading: 'Your coloring',
      items: [
        {
          eyebrow: 'Skin',
          title: 'Light Neutral-Cool',
          body: 'Your skin sits between neutral and cool, with a soft rosy-beige base. Slightly cool shades blend into it, while strong warm tones make it look sallow.',
        },
        {
          eyebrow: 'Eyes',
          title: 'Soft Gray-Green',
          body: 'Your eyes mix gray and green with no sharp ring around the iris. Muted rose, mauve and plum sit opposite green on the color wheel, so they make your eye color look clearer.',
        },
        {
          eyebrow: 'Hair',
          title: 'Wavy Ash Gray',
          body: 'Your hair has no gold or red in it. Its ash tone confirms your cool side and sets the softness of your whole palette.',
        },
      ],
    },
    {
      kind: 'entries',
      heading: 'Your scales',
      items: [
        { eyebrow: 'Cool / Warm', title: 'Slightly cool of neutral', body: 'You suit cool and soft neutral shades, not strongly warm ones.' },
        { eyebrow: 'Light / Deep', title: 'Light to medium', body: 'Mid-tone colors look natural on you, while very dark shades overpower your features.' },
        { eyebrow: 'Soft / Clear', title: 'Soft', body: 'Grayed, dusty colors match your coloring. Pure, bright colors look harsh next to it.' },
        { eyebrow: 'Contrast', title: 'Low', body: 'Your features are close in depth, so blended, tone-on-tone combinations look most harmonious.' },
      ],
    },
    {
      kind: 'entries',
      heading: 'Your palette',
      items: [
        {
          eyebrow: 'Neutrals',
          title: 'Your base shades',
          swatches: [
            { name: 'Soft Taupe', color: '#A8978A' },
            { name: 'Gray Taupe', color: '#8E8780' },
            { name: 'Charcoal', color: '#45464A' },
          ],
          body: 'They replace black and beige and stay soft next to your skin.',
        },
        {
          eyebrow: 'Accents',
          title: 'Color for your face',
          swatches: [
            { name: 'Dusty Rose', color: '#C99A9E' },
            { name: 'Sage', color: '#A3B39A' },
            { name: 'Mauve', color: '#A9808F' },
          ],
          body: 'They bring color to your face without raising contrast. Rose warms your skin softly, sage echoes your eyes, mauve makes them look brighter.',
        },
        {
          eyebrow: 'Depth',
          title: 'Your deepest shades',
          swatches: [
            { name: 'Slate Blue', color: '#6D7F99' },
            { name: 'Soft Navy', color: '#3F4A66' },
          ],
          body: 'Still muted enough to keep your low contrast.',
        },
        {
          eyebrow: 'Metal',
          title: 'Pewter',
          swatches: [{ name: 'Pewter', color: 'linear-gradient(90deg, #C7C9CC 0%, #8C8F94 50%, #B3B5B8 100%)' }],
          body: 'A soft, matte gray metal. It echoes your ash hair and stays low in shine, while yellow gold looks too warm next to your coloring.',
        },
      ],
    },
    {
      kind: 'checks',
      heading: 'What to avoid',
      icon: 'cross',
      items: [
        { title: 'Orange, rust and golden yellow', body: 'Too warm for your undertone.' },
        { title: 'Neon and saturated brights', body: 'Too clear for your soft coloring.' },
        { title: 'Pure black and stark white', body: 'Too much contrast. Charcoal and soft white do the same job, gently.' },
        { title: 'Yellow gold and high-shine metals', body: 'Too warm and too bright next to your ash hair.' },
      ],
    },
  ],
  nextTitle: 'Your hair color',
};

export const hairColorReport: StyleReportCopy = {
  number: 'N°05',
  title: [['Your hair color '], ['analysis', true]],
  hero: 'hair-color-hero.jpg',
  heroAlt: 'Colors that suit you: silver ash, ash blonde, cool taupe, soft brown, mushroom brown, cool chocolate',
  intro: 'Your natural base is ash blonde with gray, your skin has a neutral-cool undertone, and your overall contrast is low.',
  spec: [
    { label: 'Natural base', value: 'Ash blonde with gray' },
    { label: 'Top match', value: 'Ash Blonde' },
    { label: 'Contrast', value: 'Low' },
  ],
  takeaway: {
    caption: TAKEAWAY,
    text: 'The most flattering hair colors for you are cool or neutral, muted, and close to your natural depth. Staying within one or two shades of your base keeps your soft contrast and lets gray regrowth blend in instead of showing as a line.',
  },
  sections: [
    {
      kind: 'entries',
      heading: 'Why your top 3',
      items: [
        { eyebrow: 'Top #1', title: 'Ash Blonde', swatch: '#BCB09A', body: 'Keeps your natural tone and makes gray blend in.' },
        { eyebrow: 'Top #2', title: 'Mushroom Blonde', swatch: '#8F8272', body: 'Adds depth without warmth, so fine hair looks fuller.' },
        { eyebrow: 'Top #3', title: 'Cool Taupe', swatch: '#786C61', body: 'Frames your face with soft dimension and keeps your contrast low.' },
      ],
      footnote:
        'All three are cool, muted and within two shades of your base, so they grow out softly. An ash or pearl gloss every 6–8 weeks keeps them from turning brassy.',
    },
    {
      kind: 'shades',
      heading: 'All your shades',
      items: [
        { color: '#D6D4CF', name: 'Silver Blonde', body: 'Works with your gray instead of covering it. The lightest, coolest option, and the easiest to maintain.' },
        { color: '#E3D3C6', name: 'Pearl Blonde', body: 'A light blonde with a soft pink-pearl sheen that brightens neutral-cool skin.' },
        { color: '#BCB09A', name: 'Ash Blonde', body: 'Your natural base, refreshed. Its cool tone matches your undertone and blends gray seamlessly.' },
        { color: '#C9B08E', name: 'Beige Blonde', body: 'A neutral blonde with a hint of warmth. Wear it muted, as a soft beige, not golden.' },
        { color: '#8F8272', name: 'Mushroom Blonde', body: 'A cool gray-brown blonde, slightly deeper than your base. It adds dimension while staying muted.' },
        { color: '#786C61', name: 'Cool Taupe', body: 'A soft brown-gray that gives fine hair the look of more depth and body.' },
        { color: '#5E5248', name: 'Ash Brown', body: "A deeper cool shade. It raises contrast, so it's a bolder change for your coloring." },
        { color: '#3E3530', name: 'Smoky Brunette', body: 'The darkest option. It creates the most contrast with your skin and shows gray regrowth fastest.' },
      ],
    },
  ],
  nextTitle: 'Your makeup',
};

export const makeupReport: StyleReportCopy = {
  number: 'N°06',
  title: [['Your makeup '], ['analysis', true]],
  hero: 'makeup-analysis-hero.jpg',
  heroAlt: 'Makeup looks that suit you: daytime, office, soft glam, date night, evening',
  intro:
    "You're a Soft Summer with an oval face, balanced proportions and defined cheekbones. Your coloring is slightly cool, muted and low in contrast: your neutral-cool skin, ash gray hair and soft gray-green eyes sit close to each other in depth and tone.",
  spec: [
    { label: 'Undertone', value: 'Neutral-cool' },
    { label: 'Contrast', value: 'Low' },
    { label: 'Intensity', value: 'Muted' },
  ],
  takeaway: {
    caption: TAKEAWAY,
    text: 'Your makeup should follow the same logic: cool-leaning, softly blended shades that enhance your features without creating sharp contrast.',
  },
  sections: [
    {
      kind: 'entries',
      heading: 'Your features',
      items: [
        {
          eyebrow: 'Undertone',
          title: 'Neutral-cool',
          body: 'Your skin sits between neutral and cool, with a soft rosy-beige base. Cool and soft neutral shades blend into it, while orange and golden shades sit on top and look separate from your skin.',
        },
        {
          eyebrow: 'Contrast',
          title: 'Low',
          body: 'Your hair, eyes and skin are close in depth. High-contrast makeup, like black liner or a bright lip, becomes the first thing people see and overpowers your features. Medium-depth, blended shades keep your face in focus.',
        },
        {
          eyebrow: 'Intensity',
          title: 'Muted',
          body: 'Soft Summer colors are slightly grayed, not pure or bright. Dusty and smoky shades match the softness of your natural coloring.',
        },
        {
          eyebrow: 'Eyes',
          title: 'Soft gray-green',
          body: 'Plum, mauve and muted rose sit opposite green on the color wheel, so they make the green in your eyes look clearer. Taupe adds soft depth without competing with it.',
        },
        {
          eyebrow: 'Face structure',
          title: 'Balanced',
          body: "Your proportions are balanced, so you don't need heavy contouring. Your cheekbones are your strongest feature, and your jawline already tapers, so definition belongs on the cheekbones, not the jaw.",
        },
      ],
    },
    {
      kind: 'checks',
      heading: 'What we recommend',
      icon: 'check',
      items: [
        { title: 'Skin: A sheer, cool-neutral base.', body: 'It evens tone without covering the natural softness of your coloring.' },
        { title: 'Cheeks: Cool pink or dusty rose blush on the cheekbones, blended up toward the temples.', body: 'It lifts and highlights your widest zone.' },
        { title: 'Glow: A soft pearl or pink-champagne highlight on the top of the cheekbones.', body: 'It catches light where your face is most defined.' },
        { title: 'Eyes: Taupe, mauve, plum and slate shadows, blended with no hard edges.', body: 'Plum and mauve bring out the green in your eyes, taupe and slate add depth.' },
        { title: 'Liner: Gray-brown or soft plum, smudged along the lash line.', body: 'It defines the eye without breaking your low contrast.' },
        { title: 'Brows: An ash or taupe pencil, a shade close to your hair.', body: "Darker brows would create contrast your coloring doesn't have." },
        { title: 'Lips: Rose, mauve and berry.', body: 'For red, a cool raspberry with a blue base.' },
      ],
    },
    {
      kind: 'checks',
      heading: 'What to avoid',
      icon: 'cross',
      items: [
        { title: 'Orange, coral and peach', body: 'Their warm base clashes with your cool-leaning undertone.' },
        { title: 'Golden bronzer and gold highlight', body: 'They look muddy on your neutral-cool skin.' },
        { title: 'Black liner and black smoky eyes', body: 'Too much contrast for your coloring.' },
        { title: 'Bright neon pink and fuchsia', body: 'Too saturated for a muted palette.' },
        { title: 'Contour along the jaw', body: 'Your jawline already tapers, and contour would make the lower face look narrower.' },
      ],
    },
  ],
  nextTitle: 'Best makeup tips',
};

export const makeupShadesReport: StyleReportCopy = {
  number: 'N°07',
  title: [['Best makeup '], ['tips', true]],
  hero: 'makeup-shades-hero.jpg',
  heroAlt: 'Your best eye and lip shades',
  sections: [
    {
      kind: 'shades',
      eyebrow: 'Eyes',
      heading: 'Your eye shades',
      intro:
        'Your soft gray-green eyes and low-contrast coloring work best with cool, muted, mid-depth shades. Mauve and plum sit opposite green on the color wheel, so they make your eye color look clearer, while grayed tones keep the look soft.',
      items: [
        { color: '#9C8B80', name: 'Soft Taupe', body: 'A cool gray-brown close to the natural shadow of your lid. It adds depth without looking like makeup.', bestFor: 'every day' },
        { color: '#A98393', name: 'Dusty Mauve', body: 'A grayed pink-violet that makes the green in your eyes look brighter.', bestFor: 'daytime and soft glam' },
        { color: '#5F6B78', name: 'Slate Smudge', body: 'A blue-gray smudged along the lash line. It picks up the gray in your eyes and adds definition without harsh contrast.', bestFor: 'the office' },
        { color: '#8E7F98', name: 'Cool Heather', body: 'A soft purple-gray that adds color while staying muted.', bestFor: 'soft glam and date night' },
        { color: '#3F4045', name: 'Muted Charcoal', body: "A soft gray-black, the deepest shade that still suits your low contrast. Smudge it, don't draw a sharp line.", bestFor: 'evening' },
      ],
    },
    {
      kind: 'shades',
      eyebrow: 'Lips',
      heading: 'Your lip shades',
      intro:
        'Your neutral-cool undertone calls for cool-leaning pinks and berries. Your low contrast means mid-depth shades look natural, while very dark or neon lips overpower your features.',
      items: [
        { color: '#D6A9A2', name: 'Sheer Balm', body: 'A tinted balm that evens out lip color.', bestFor: 'natural looks' },
        { color: '#C98C93', name: 'Soft Rose', body: 'A cool pink close to your natural lip tone, your lips but slightly brighter.', bestFor: 'daytime and the office' },
        { color: '#B07E88', name: 'Dusty Mauve', body: 'A grayed rose with a hint of violet. Pair it with Dusty Mauve on the eyes for a soft monochrome look.', bestFor: 'the office and soft glam' },
        { color: '#A35A72', name: 'Berry Rose', body: 'A deeper cool pink with a berry note.', bestFor: 'date night' },
        { color: '#A63A5C', name: 'Cool Raspberry', body: 'Your red. Its blue base suits your cool-leaning undertone, while orange-reds would clash with it.', bestFor: 'date night' },
        { color: '#6E3F55', name: 'Soft Plum', body: 'The deepest shade in your palette, muted enough to stay in harmony with your coloring.', bestFor: 'evening' },
      ],
    },
    { kind: 'quote', caption: 'One focus at a time', text: 'With low contrast, choose either a deeper eye or a deeper lip, and keep the other soft.' },
  ],
  nextTitle: 'Your look book',
};
