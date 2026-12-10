/**
 * "Avoid following hairstyles" (Figma Section 8: grid 419:14849, cards 419:14817 / 14913 / 14945 / 14977).
 * Edit copy / scores here. `focus` = object-position of the photo crop.
 */
export interface AvoidStyle {
  id: string;
  eyebrow: string;
  name: string;
  score: number;
  photo: string;
  /** overlay tint at the bottom of the full-screen card */
  tint: string;
  focus?: string;
}

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

export const avoidStyles: AvoidStyle[] = [
  { id: '1', eyebrow: 'Not your best', name: 'Long straight hair with blunt bangs', score: 29, photo: asset('avoid-1.jpg'), tint: 'rgba(221, 255, 85, 0.2)', focus: 'center bottom' },
  { id: '2', eyebrow: 'Not your best', name: 'Tousled waves with side bangs', score: 26, photo: asset('avoid-2.jpg'), tint: 'rgba(255, 235, 85, 0.2)' },
  { id: '3', eyebrow: 'Better to skip', name: 'Bouffant updo', score: 18, photo: asset('avoid-3.jpg'), tint: 'rgba(255, 199, 33, 0.2)' },
  { id: '4', eyebrow: 'Better to skip', name: 'Chin-length blunt bob', score: 14, photo: asset('avoid-4.jpg'), tint: 'rgba(255, 199, 33, 0.2)' },
];

/** screen the carousel's last "Continue" and the grid's "Continue" lead to */
export const AFTER_AVOID = 'colors-intro';

/** visit id: rings fill once per visit of the block, not again when the carousel route changes */
let visit = Date.now();
export const newAvoidVisit = () => (visit = Date.now());
export const ringKey = (id: string) => `avoid-${visit}-${id}`;
