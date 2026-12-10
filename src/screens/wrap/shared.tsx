const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;
export { asset };

/** Two-digit countdown units (days / hours / minutes) — static, like the design. */
export const COUNTDOWN = [
  { value: '02', unit: 'Days', short: 'd' },
  { value: '07', unit: 'Hours', short: 'h' },
  { value: '41', unit: 'Min', short: 'm' },
];
