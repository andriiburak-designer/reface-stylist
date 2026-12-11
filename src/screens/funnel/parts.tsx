import { useEffect, useState, type ReactNode } from 'react';

/** Web funnel (Figma Section 4, 176:3797) — shared pieces. All art is exported from the Figma file. */
export const F = `${import.meta.env.BASE_URL}assets/figma/funnel/`;

export const asset = (name: string) => `${F}${name}`;

/** the three photos of the filled upload frame (104:10882) — also in the demo camera roll */
export const FUNNEL_DEMO_PHOTOS = ['u1.jpg', 'u2.jpg', 'u3.jpg'].map(asset);

/** Header: back chevron, Reface logo, optional right action (Figma "Navigation Bar"). */
export function FunnelHeader({ onBack, right }: { onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="fn-header">
      {onBack ? (
        <button className="fn-header__side" aria-label="Back" onClick={onBack}>
          <img src={asset('icon-back.svg')} width={24} height={24} alt="" />
        </button>
      ) : (
        <span className="fn-header__side" aria-hidden />
      )}
      <img className="fn-header__logo" src={asset('reface-logo.svg')} width={88} height={24} alt="reface" />
      <span className="fn-header__side fn-header__side--right">{right}</span>
    </div>
  );
}

export function FunnelProgress({ value }: { value: number }) {
  return (
    <div className="fn-progress" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="fn-progress__track">
        <div className="fn-progress__bar" style={{ width: `${value * 100}%` }} />
      </div>
    </div>
  );
}

/** Payment-method marks (Figma "Payment Method/*", 35×24). Logos without their own frame sit on a white base. */
const PM: Record<string, { src: string; inset?: string }> = {
  paypal: { src: 'pm-paypal.svg', inset: '13.14% 21.43% 14.29% 21.43%' },
  applepay: { src: 'pm-applepay.svg' },
  visa: { src: 'pm-visa.svg' },
  mastercard: { src: 'pm-mastercard.svg', inset: '20.83% 17.14% 21.64% 18.57%' },
  maestro: { src: 'pm-maestro.svg', inset: '21.77% 17.29% 20.71% 18.42%' },
  discover: { src: 'pm-discover.svg', inset: '37.5% 2.86% 4.17% 11.43%' },
  amex: { src: 'pm-amex.svg' },
  // checkout sheet variants (104:12406)
  'co-maestro': { src: 'co-maestro.svg', inset: '21.13% 16.77% 20.53% 17.51%' },
  'co-amex': { src: 'co-amex.svg' },
  'co-diners': { src: 'co-diners.svg' },
  'co-discover': { src: 'co-discover.svg' },
};

export function PayMark({ name }: { name: keyof typeof PM | string }) {
  const m = PM[name];
  if (!m) return null;
  return (
    <span className={`fn-pm ${m.inset ? 'has-base' : ''}`}>
      <img src={asset(m.src)} alt="" style={m.inset ? { inset: m.inset } : undefined} />
    </span>
  );
}

export function PayMarks({ names = ['paypal', 'applepay', 'visa', 'mastercard', 'maestro', 'discover', 'amex'] }: { names?: string[] }) {
  return (
    <div className="fn-pms">
      {names.map((n) => (
        <PayMark key={n} name={n} />
      ))}
    </div>
  );
}

/** Green "Safe & Secure" pill (shield art = Figma "ChatGPT Image …" bitmap). */
export function SafeBadge({ children = 'Safe & Secure', glow }: { children?: ReactNode; glow?: boolean }) {
  return (
    <span className="fn-safe">
      <span className="fn-safe__icon">
        {glow && <img className="fn-safe__glow" src={asset('shield.png')} alt="" />}
        <img src={asset('shield.png')} alt="" />
      </span>
      <span>{children}</span>
    </span>
  );
}

/** One "?" card of the fit carousel (loader + paywall). */
const CARDS = [
  { img: 'h1.jpg', ring: 'ring-95.svg', fit: 95, tilt: -6, x: -66, y: 8 },
  { img: 'h3.jpg', ring: 'ring-85.svg', fit: 85, tilt: -3, x: 51, y: 0 },
  { img: 'h1.jpg', ring: 'ring-90.svg', fit: 90, tilt: 0, x: 168, y: 0 },
  { img: 'h2.jpg', ring: 'ring-95.svg', fit: 95, tilt: 3, x: 285, y: 0 },
  { img: 'h1.jpg', ring: 'ring-95.svg', fit: 95, tilt: 6, x: 402, y: 8 },
];

export function FitCards({ animate }: { animate?: boolean }) {
  return (
    <div className={`fn-cards ${animate ? 'is-animated' : ''}`} aria-hidden>
      {CARDS.map((c, i) => (
        <div
          key={i}
          className="fn-card"
          style={{ left: `calc(50% - 220px + ${c.x}px)`, top: c.y, transform: `rotate(${c.tilt}deg)`, animationDelay: `${i * 120}ms` }}
        >
          <img className="fn-card__img" src={asset(c.img)} alt="" />
          <div className="fn-card__blur" />
          <div className="fn-card__mid">
            <span className="fn-card__ring">
              <img src={asset('ring-track.svg')} alt="" />
              <img className="fn-card__arc" src={asset(c.ring)} alt="" />
              <b>?</b>
            </span>
            <span className="fn-card__fit">{c.fit}% fit</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** "mm:ss" countdown that stops at zero. */
export function useCountdown(from: number) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    const t = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, []);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
