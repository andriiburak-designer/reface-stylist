/**
 * Copy for the three analysis reports (Figma: Section 7 → "Analysis reports").
 * Edit text here — the screens render whatever is in these objects.
 *
 * Title parts: `[text, italic?]` — italic parts render in Newsreader Medium Italic.
 */

export interface ReportItem {
  title: string;
  /** body line, shown in the full report only */
  body: string;
}

export interface ReportEntry {
  eyebrow: string;
  title: string;
  body: string;
}

export interface ReportCopy {
  /** "N°01" */
  number: string;
  title: [string, boolean?][];
  /** image with baked-in overlay labels (public/assets/figma) */
  photo: string;
  photoAlt: string;
  /** label/value rows of the spec sheet */
  spec: { label: string; value: string }[];
  pullQuoteCaption: string;
  /** "YOUR FEATURES" / "YOUR HAIR" / "YOUR LENGTH" */
  entriesHeading: string;
  entries: ReportEntry[];
  recommendHeading: string;
  recommend: ReportItem[];
  avoidHeading?: string;
  avoid?: ReportItem[];
  full: { intro: string; pullQuote: string };
  summary: { kicker: string; intro: string; pullQuote: string; showFull: string };
  /** Next pill title in the bottom CTA */
  nextTitle: string;
  /** design has a back button next to the Next pill */
  hasBack: boolean;
  /** typographic scale: 'lg' = face report (42px title), 'md' = hair & length (36px title) */
  scale: 'lg' | 'md';
}

export const faceReport: ReportCopy = {
  number: 'N°01',
  title: [['Your face '], ['analysis', true]],
  photo: 'face-photo.jpg',
  photoAlt: 'Face analysis: face shape oval; forehead, midface and lower face balanced; widest zone cheekbones; jawline tapered',
  spec: [
    { label: 'Proportions', value: 'Equal thirds' },
    { label: 'Widest zone', value: 'Cheekbones' },
    { label: 'Jawline', value: 'Tapered' },
  ],
  pullQuoteCaption: 'What it means for you',
  entriesHeading: 'Your features',
  entries: [
    {
      eyebrow: 'Proportions',
      title: 'Equal thirds',
      body: "Forehead, midface and lower face sit close to equal thirds. This is the reference point stylists use for balance, so no zone needs to be visually shortened or lengthened. That's why both centre and side partings work for you.",
    },
    {
      eyebrow: 'Widest zone',
      title: 'Cheekbones',
      body: 'Your face reaches its full width at the cheekbones and narrows above and below. This is your strongest feature, so the cut should frame this zone, not hide it.',
    },
    {
      eyebrow: 'Jawline',
      title: 'Tapered',
      body: 'From the cheekbones, the contour narrows softly to the chin. The lower face needs a bit of visual width to keep the oval complete.',
    },
  ],
  recommendHeading: 'What we recommend',
  recommend: [
    { title: 'Length between the jaw and the collarbone.', body: 'Hair ending below the jaw adds width where your face narrows and completes the oval.' },
    { title: 'Face-framing layers that start at cheekbone level.', body: 'They lead the eye to your widest point and make the cheekbones look more defined.' },
    { title: 'Long internal layers.', body: 'They remove weight so your waves form at jaw level, where the extra width balances the tapered chin.' },
    { title: 'Curtain bangs, if you want a fringe.', body: 'They part at the cheekbones and keep the forehead third visible, so the balance stays intact.' },
  ],
  avoidHeading: 'What to avoid',
  avoid: [
    { title: 'A blunt bob ending exactly at the chin.', body: 'The line sits at the narrowest point and makes the chin look sharper.' },
    { title: 'Heavy blunt bangs.', body: 'They cover most of the forehead and break the equal thirds, making the lower face look longer.' },
    { title: 'Extra volume at the crown.', body: 'It adds height and stretches the oval.' },
    { title: 'Puffy volume at cheekbone level.', body: "It widens the zone that's already the widest." },
  ],
  full: {
    intro: 'Your face is a balanced oval: its length is greater than its width, the three facial zones are close to equal, and the contour peaks at the cheekbones before tapering to a soft chin.',
    pullQuote: "This is the most flexible face structure to work with. Your cut doesn't need to fix proportions. Its job is to highlight your cheekbones and give your waves the right shape.",
  },
  summary: {
    kicker: 'Summary',
    intro: 'A balanced oval: equal thirds, with the cheekbones as your widest point.',
    pullQuote: 'A flexible face shape. Your cut should highlight the cheekbones, not fix proportions.',
    showFull: 'Show full analysis',
  },
  nextTitle: 'Your hair analysis',
  hasBack: false,
  scale: 'lg',
};

export const hairReport: ReportCopy = {
  number: 'N°02',
  title: [['Your '], ['hair', true], [' '], ['analysis', true]],
  photo: 'hair-photo.jpg',
  photoAlt: 'Hair analysis: texture wavy type 2B, density medium, thickness fine, color ash blonde and grey',
  spec: [
    { label: 'Texture', value: 'Wavy 2B' },
    { label: 'Thickness', value: 'Fine' },
    { label: 'Density', value: 'Medium' },
    { label: 'Color', value: 'Ash blonde with grey' },
  ],
  pullQuoteCaption: 'What it means for you',
  entriesHeading: 'Your hair',
  entries: [
    {
      eyebrow: 'Texture',
      title: 'Wavy 2B',
      body: '2B hair forms defined S-shaped waves from mid-length down, while the roots stay flatter. Weight pulls waves straight, so length and layering decide how much of your wave shows.',
    },
    {
      eyebrow: 'Thickness',
      title: 'Fine',
      body: 'Each strand has a small diameter. Fine hair holds shape less easily and is quickly weighed down by length and heavy products.',
    },
    {
      eyebrow: 'Density',
      title: 'Medium',
      body: 'You have enough strands to carry layers without looking thin, as long as the ends keep some weight.',
    },
    {
      eyebrow: 'Color',
      title: 'Ash blonde with grey',
      body: 'A cool, low-contrast palette. Grey strands tend to be drier and can turn yellow over time, so a cool tone keeps the color clean and bright.',
    },
  ],
  recommendHeading: 'What we recommend',
  recommend: [
    { title: 'Shoulder-to-collarbone length.', body: "Short enough that weight doesn't stretch your waves, and long enough to add width below the jaw, where your face tapers." },
    { title: 'A few long layers with a solid perimeter.', body: 'Layers release the wave, and solid ends keep fine hair looking full.' },
    { title: 'A dry, wave-by-wave cut.', body: 'Cutting dry shows where each wave actually falls, so the shape holds after styling.' },
    { title: 'Lightweight styling.', body: 'Mousse or a light gel at the roots adds lift without weighing strands down.' },
    { title: 'An ash or pearl gloss every 6–8 weeks.', body: 'It keeps the tone cool, softens the grey and adds shine.' },
  ],
  avoidHeading: 'What to avoid',
  avoid: [
    { title: 'Thinning shears and razor cuts.', body: 'They thin out fine ends and make waves frizzy.' },
    { title: 'Lots of short layers.', body: 'They leave too little hair at the ends, so waves look sparse.' },
    { title: 'Length well past the shoulders.', body: 'The weight stretches the waves and flattens the roots.' },
    { title: 'Heavy oils and butters.', body: 'They coat fine strands and make waves fall flat.' },
    { title: 'Warm golden tones.', body: 'They fight your cool base and turn brassy next to grey.' },
  ],
  full: {
    intro: 'Your hair is fine, medium-density and wavy (type 2B), with an ash blonde and grey palette. Each strand is light, but there are enough of them, and your waves form naturally from mid-length.',
    pullQuote: 'Your cut needs to keep fullness at the ends and let the waves spring up instead of being pulled flat.',
  },
  summary: {
    kicker: 'Summary',
    intro: 'Fine, medium-density 2B waves in ash blonde with grey.',
    pullQuote: 'Keep fullness at the ends and let the waves spring up.',
    showFull: 'Show full analysis',
  },
  nextTitle: 'Your length & condition',
  hasBack: true,
  scale: 'md',
};

export const lengthReport: ReportCopy = {
  number: 'N°03',
  title: [['Your '], ['length & ', true], ['condition', true]],
  photo: 'len-photo.jpg',
  photoAlt: 'Length & condition: chin, shoulders, collarbone and mid-back marks; length collarbone, density medium, ends dry',
  spec: [
    { label: 'Length', value: 'Collarbone' },
    { label: 'Density', value: 'Medium' },
    { label: 'Ends', value: 'Dry' },
  ],
  pullQuoteCaption: 'What it means for you',
  entriesHeading: 'Your length',
  entries: [
    {
      eyebrow: 'Length',
      title: 'Collarbone',
      body: "This length sits just below the jaw, adding width where your face tapers, while staying light enough for 2B waves to keep their spring. It's your working length: we'll shape it, not shorten it.",
    },
    {
      eyebrow: 'Density',
      title: 'Medium',
      body: "There's enough hair through the lengths to hold a clean, solid line at the collarbone, so the ends can look full after a trim.",
    },
    {
      eyebrow: 'Ends',
      title: 'Dry',
      body: 'Dry ends have a lifted, damaged cuticle. On fine hair this shows quickly: the ends frizz, the waves stop clumping, and split ends travel higher up the strand if left uncut.',
    },
  ],
  recommendHeading: 'What we recommend',
  recommend: [
    { title: 'A trim of about an inch (2–3 cm).', body: 'It removes the dry ends while keeping your collarbone length.' },
    { title: 'A solid line at the ends.', body: 'Cutting the perimeter straight makes fine hair look thicker from behind.' },
    { title: 'A trim every 8–10 weeks.', body: 'Fine hair shows damage early, and regular trims stop split ends from travelling up.' },
    { title: 'Leave-in conditioner on the ends only.', body: 'It seals the cuticle without weighing down the roots.' },
    { title: 'Low heat with a heat protectant.', body: 'Grey and fine strands lose moisture faster under hot tools.' },
  ],
  full: {
    intro: 'Your hair falls to the collarbone, which is already the ideal length for your face and wave type.',
    pullQuote: "The length can stay. What needs work is the last few centimetres: the ends are dry, and on fine wavy hair that's where shape and fullness are lost first.",
  },
  summary: {
    kicker: 'Summary',
    intro: 'Collarbone length is already ideal. Only the dry ends need work.',
    pullQuote: 'Keep the length, fix the ends.',
    showFull: 'Show full analysis',
  },
  nextTitle: 'Your best hairstyle',
  hasBack: true,
  scale: 'md',
};
