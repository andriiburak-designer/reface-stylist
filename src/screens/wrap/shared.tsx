const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;
export { asset };

/** Fanned report cards (hair −9° / colors +9° / best hairstyle on top) over a mint glow — Figma 419:14024. */
export function ReportFan() {
  return (
    <div className="wrp-fan" aria-hidden>
      <span className="wrp-fan__glow" />
      <span className="wrp-fan__card wrp-fan__card--left">
        <img src={asset('s8-card-hair.jpg')} alt="" />
      </span>
      <span className="wrp-fan__card wrp-fan__card--right">
        <img src={asset('s8-card-colors.jpg')} alt="" />
      </span>
      <span className="wrp-fan__card wrp-fan__card--main">
        <img src={asset('s8-card-result.jpg')} alt="" />
        <span className="wrp-fan__label">Best hairstyle</span>
      </span>
    </div>
  );
}

/** Two-digit countdown units (days / hours / minutes) — static, like the design. */
export const COUNTDOWN = [
  { value: '02', unit: 'Days', short: 'd' },
  { value: '07', unit: 'Hours', short: 'h' },
  { value: '41', unit: 'Min', short: 'm' },
];
