import { useRef, useState, type PointerEvent } from 'react';
import { Screen } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { PayMarks, SafeBadge, asset } from './parts';
import './funnel.css';

type Pick = 'bundle' | 'transform' | 'touch';

const EXTRA = [
  { id: 'transform' as const, title: 'Full Transformation', sub: 'The version of you that’s been waiting', price: '$14.99' },
  { id: 'touch' as const, title: 'Final Touch', sub: 'Pro retouch, lighting and HD on every look', price: '$12.99' },
];

const GETS = [
  {
    emoji: '🪄',
    title: 'Full Transformation',
    sub: 'Go beyond the look you’ve already found.',
    before: 'up-orig.jpg',
    items: [
      ['Countless hairstyles', '— including ones you’d never risk in a chair.'],
      ['Full makeup and beauty', '— looks you’d wear and looks you’d only dare.'],
      ['New settings and scenarios', '— see yourself living a completely different life.'],
    ],
  },
  {
    emoji: '📸',
    title: 'Final Touch',
    sub: 'From selfie to studio-quality shots.',
    before: 'up-orig2.jpg',
    items: [
      ['Pro retouch', '— skin, hair and detail cleaned up automatically.'],
      ['Studio lighting', '— the difference between a selfie and a shoot.'],
      ['Full HD output', '— sharp enough to post, print or show your stylist.'],
    ],
  },
];

/** Web funnel · post-purchase upsell — Figma 104:9949. */
export default function FunnelUpsell() {
  const { next } = useFlow();
  const [pick, setPick] = useState<Pick>('bundle');
  const label = pick === 'bundle' ? 'Continue with Bundle' : 'Continue';

  return (
    <Screen padded={false} className="fn fn-upsell">
      <div className="fn-bg fn-bg--paywall" aria-hidden>
        <img src={asset('bg-upsell.svg')} alt="" />
      </div>
      <div className="fn-header">
        <span className="fn-header__side" aria-hidden />
        <img className="fn-header__logo" src={asset('reface-logo.svg')} width={88} height={24} alt="reface" />
        <span className="fn-header__side" aria-hidden />
        <button className="fn-skip" onClick={() => next()}>
          Skip
        </button>
      </div>

      <div className="fn-upsell__body">
        <div className="fn-title">
          <h1>
            Take your transformation
            <br />
            to the next level
          </h1>
          <p>
            You've explored one part of your look.
            <br />
            Unlock everything else.
          </p>
        </div>

        <div className="fn-offer">
          <button className={`fn-bundle ${pick === 'bundle' ? 'is-on' : ''}`} onClick={() => setPick('bundle')} aria-pressed={pick === 'bundle'}>
            <span className="fn-bundle__flag">🔥 most popular</span>
            <span className="fn-bundle__card">
              <span className="fn-bundle__head">
                <b>Premium Bundle</b>
                <span className="fn-bundle__label">ONE-TIME</span>
              </span>
              <span className="fn-bundle__item">
                <span className="fn-bundle__thumb fn-bundle__thumb--split">
                  <span className="fn-split">
                    <img src={asset('up-ft-a.jpg')} alt="" />
                    <img className="fn-split__half" src={asset('up-ft-b.jpg')} alt="" />
                    <img className="fn-split__line" src={asset('split-line.svg')} alt="" />
                  </span>
                </span>
                <span className="fn-bundle__txt">
                  <b>Full Transformation</b>
                  <span>Enhance every look</span>
                </span>
                <img src={asset('check-white.svg')} width={20} height={20} alt="" />
              </span>
              <span className="fn-bundle__item">
                <span className="fn-bundle__thumb fn-bundle__thumb--stack">
                  <img className="fn-stack__a" src={asset('up-fin-a.jpg')} alt="" />
                  <img className="fn-stack__b" src={asset('up-fin-b.jpg')} alt="" />
                </span>
                <span className="fn-bundle__txt">
                  <b>Final Touch</b>
                  <span>Pro retouch &amp; lighting</span>
                </span>
                <img src={asset('check-white.svg')} width={20} height={20} alt="" />
              </span>
              <span className="fn-bundle__price">
                <span className="fn-bundle__save">
                  <span>You save $7.99</span>
                  <span className="fn-off">29% OFF</span>
                </span>
                <span className="fn-bundle__sum">
                  <s>$27.98</s>
                  <b>$19.99</b>
                </span>
              </span>
            </span>
          </button>

          <div className="fn-or">
            <img src={asset('divider-l.png')} alt="" />
            <span>Or choose separately:</span>
            <img src={asset('divider-r.png')} alt="" />
          </div>

          {EXTRA.map((e) => (
            <button key={e.id} className={`fn-extra ${pick === e.id ? 'is-on' : ''}`} onClick={() => setPick(e.id)} aria-pressed={pick === e.id}>
              <span className="fn-extra__txt">
                <b>{e.title}</b>
                <span>{e.sub}</span>
              </span>
              <b className="fn-extra__price">{e.price}</b>
              {pick === e.id ? <img src={asset('check-green2.svg')} width={24} height={24} alt="" /> : <img src={asset('radio-off.svg')} width={24} height={24} alt="" />}
            </button>
          ))}
        </div>

        <BuyBlock label={label} onBuy={() => next()} />

        <section className="fn-sec">
          <div className="fn-title">
            <h2>What you'll get</h2>
          </div>
          {GETS.map((g) => (
            <div key={g.title} className="fn-getcard">
              <div className="fn-getcard__head">
                <span className="fn-getcard__emoji">{g.emoji}</span>
                <span>
                  <b>{g.title}</b>
                  <span>{g.sub}</span>
                </span>
              </div>
              <Compare before={asset(g.before)} after={asset('up-edit.jpg')} />
              <ul className="fn-getcard__list">
                {g.items.map(([b, t]) => (
                  <li key={b}>
                    <img src={asset('check-green2.svg')} width={24} height={24} alt="" />
                    <p>
                      <b>{b}</b> <span>{t}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <BuyBlock label={label} onBuy={() => next()} />
        </section>
      </div>
    </Screen>
  );
}

function BuyBlock({ label, onBuy }: { label: string; onBuy: () => void }) {
  return (
    <div className="fn-buyblock">
      <div className="fn-buyblock__cta">
        <button className="fn-btn fn-btn--primary fn-btn--tall" onClick={onBuy}>
          <span>{label}</span>
          <small>
            One-time <b>·</b> no subscription
          </small>
        </button>
        <p className="fn-note">These features remain unlocked only while your Reface subscription stays active</p>
      </div>
      <div className="fn-buyblock__badges">
        <SafeBadge glow />
        <SafeBadge glow>100% money-back guarantee</SafeBadge>
      </div>
      <PayMarks />
      <div className="fn-disclaimer">
        You agree to a one-time payment of $XX.XX for the Premium Bundle / Full Transformation Bundle / Studio Finish Bundle — not a subscription. It's
        added to your account right after payment and stays available while your plan is active. If you have questions about your purchase, contact
        support at <a>hello@reface.ai</a>
      </div>
    </div>
  );
}

/** Before/after slider (Figma "slide right side of this frame"): drag the handle to reveal the edit. */
function Compare({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(0.5);
  const box = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(0.97, Math.max(0.03, (e.clientX - r.left) / r.width)));
  };
  return (
    <div
      ref={box}
      className="fn-compare"
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.buttons && move(e)}
    >
      <img className="fn-compare__before" src={before} alt="" draggable={false} />
      <div className="fn-compare__after" style={{ clipPath: `inset(0 ${(1 - pos) * 100}% 0 0)` }}>
        <img src={before} alt="" draggable={false} />
        <img src={after} alt="" draggable={false} />
      </div>
      <div className="fn-compare__line" style={{ left: `${pos * 100}%` }}>
        <span className="fn-compare__knob">
          <img src={asset('slider-arrows.svg')} width={20} height={20} alt="" />
        </span>
      </div>
    </div>
  );
}
