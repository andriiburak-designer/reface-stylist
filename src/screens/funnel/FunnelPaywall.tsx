import { useEffect, useRef, useState } from 'react';
import { Screen } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { FitCards, PayMark, PayMarks, SafeBadge, asset, useCountdown } from './parts';
import './funnel.css';

type PlanId = 'week' | 'month' | 'quarter';
const PLANS: { id: PlanId; name: string; was: string; now: string; suffix?: string; int: string; cents: string; popular?: boolean }[] = [
  { id: 'week', name: '1-WEEK', was: '$15.99', now: '$7.99', suffix: ' only', int: '1', cents: '14' },
  { id: 'month', name: '1-MONTH', was: '$33.99', now: '$16.99', int: '0', cents: '57', popular: true },
  { id: 'quarter', name: '3-MONTH', was: '$69.99', now: '$34.99', int: '0', cents: '57' },
];

const GETS = [
  ['Tranding AI Hairstyles', 'Generate endless photos of yourself with trendy new hairstyles'],
  ['Thousands of filters', 'Get access to infinite versions of yourself'],
  ['Tailored on your look', 'Photos will be 100% customized by AI on your look'],
  ['Fresh new content', 'New filters always up to date to keep your creativity flowing'],
];
const STATS = [
  ['200M+', 'Monthly active users'],
  ['12M+', 'Monthly downloads'],
  ['3.5B', 'Enhances photos/videos'],
];
const REVIEWS = [
  ['Absolutely addictive! Best AI app ever.', 'Alex', '3 days ago'],
  ['So fun and easy to use—AI magic at its best!', 'Sophia', '5 days ago'],
  ['My favorite app! Totally worth the premium.', 'Chris', '1 day ago'],
];

/**
 * Web funnel · paywall — Figma 104:10386. "Get Hairstyles" opens the checkout sheet
 * (Figma 104:11816) over it; `checkout` opens it straight away.
 */
export default function FunnelPaywall({ checkout = false }: { checkout?: boolean }) {
  const { go } = useFlow();
  const timer = useCountdown(9 * 60 + 54);
  const [plan, setPlan] = useState<PlanId>('month');
  const [sheet, setSheet] = useState(checkout);
  const bar = useRef<HTMLDivElement>(null);

  // the timer bar sticks to the top; it gets a frosted backing once content scrolls under it
  useEffect(() => {
    const sc = bar.current?.closest('.ds-screen__scroll');
    if (!sc) return;
    const on = () => sc.classList.toggle('is-scrolled', sc.scrollTop > 8);
    sc.addEventListener('scroll', on, { passive: true });
    return () => sc.removeEventListener('scroll', on);
  }, []);

  const open = () => setSheet(true);

  return (
    <Screen
      padded={false}
      className="fn fn-paywall"
      overlay={sheet && <CheckoutSheet onClose={() => setSheet(false)} onPaid={() => go('funnel-upsell')} />}
    >
      <div className="fn-bg fn-bg--paywall" aria-hidden>
        <img src={asset('bg-paywall.svg')} alt="" />
      </div>

      <div className="fn-timerbar" ref={bar}>
        <div className="fn-timerbar__time">
          <p>
            <b className="is-lime">75%</b> discount expires in:
          </p>
          <strong>{timer}</strong>
        </div>
        <button className="fn-btn fn-btn--primary fn-btn--pill" onClick={open}>
          Get Hairstyles
        </button>
      </div>

      <div className="fn-paywall__body">
        <section className="fn-allset">
          <div className="fn-title">
            <h1>You are all set!</h1>
          </div>
          <ul className="fn-checks fn-checks--blue">
            {['Preferences saved', 'AI model ready', 'Hairstyles are ready'].map((s) => (
              <li key={s} className="is-done">
                <span className="fn-checks__icon">
                  <img src={asset('check-blue.svg')} alt="" />
                </span>
                {s}
              </li>
            ))}
          </ul>
          <FitCards />
        </section>

        <section className="fn-sec">
          <p className="fn-lead">
            Ready to see the <b>hairstyles</b> that suit your features best? Choose your plan!
          </p>
          <PlanBlock plan={plan} setPlan={setPlan} onBuy={open} />
        </section>

        <section className="fn-gets">
          <h2>What you’ll get:</h2>
          <ul>
            {GETS.map(([t, d]) => (
              <li key={t}>
                <img src={asset('check-green.svg')} width={24} height={24} alt="" />
                <div>
                  <b>{t}</b>
                  <span>{d}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="fn-sec fn-trust">
          <div className="fn-title fn-title--left">
            <h2>Trusted by millions</h2>
            <p>Our cutting-edge solutions have helped countless users transform their visual content – take a look at what they’ve achieved</p>
          </div>
          <div className="fn-stats">
            {STATS.map(([n, l]) => (
              <div key={n}>
                <strong>{n}</strong>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="fn-sec">
          <div className="fn-title">
            <h2>Choose your plan</h2>
            <p>People who follow monthly plan achieve significantly better results than those who use it for just one week.</p>
          </div>
          <PlanBlock plan={plan} setPlan={setPlan} onBuy={open} />
        </section>

        <section className="fn-sec">
          <div className="fn-title">
            <h2>A few words from our users</h2>
          </div>
          <div className="fn-reviews">
            {REVIEWS.map(([q, who, when]) => (
              <figure key={who} className="fn-review">
                <img src={asset('stars-small.svg')} width={74} height={14} alt="5 stars" />
                <blockquote>{q}</blockquote>
                <figcaption>
                  <span>{who}</span>
                  <span className="is-muted">{when}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="fn-rating">
            <div
              className="fn-rating__pattern"
              aria-hidden
              style={{ ['--fn-pattern' as string]: `url(${asset('rating-bg.jpg')})`, ['--fn-mask' as string]: `url(${asset('rating-mask.svg')})` }}
            />
            <div className="fn-rating__score">
              <img src={asset('laurel-left.svg')} width={42} height={88} alt="" />
              <div>
                <p>
                  <span>4.8</span>/5
                </p>
                <img src={asset('stars-big.svg')} width={156} height={28} alt="" />
              </div>
              <img src={asset('laurel-right.svg')} width={42} height={88} alt="" />
            </div>
            <div className="fn-rating__stores">
              <span>
                <img src={asset('icon-apple.svg')} width={28} height={28} alt="" />
                App Store
              </span>
              <span>
                <img src={asset('icon-playstore.svg')} width={24} height={28} alt="" />
                Google Play
              </span>
            </div>
          </div>
        </section>

        <section className="fn-sec">
          <div className="fn-title">
            <h2>Choose your plan</h2>
          </div>
          <PlanBlock plan={plan} setPlan={setPlan} onBuy={open} />
        </section>

        <section className="fn-sec">
          <div className="fn-guarantee">
            <span className="fn-guarantee__icon">
              <img className="fn-safe__glow" src={asset('shield.png')} alt="" />
              <img src={asset('shield.png')} alt="" />
            </span>
            <b>30-day money-back guarantee</b>
            <p>
              Our AI Hairstyles Pack is backed by a 100% money-back guarantee. We're so confident you'll love the results that we offer a full refund
              within 30 days of purchase if you don't see a noticeable improvement in how you visualize your new look, provided you have followed our
              usage instructions.
            </p>
          </div>
          <div className="fn-legal">
            <a>Terms of Use</a>
            <a>Privacy Notice</a>
          </div>
        </section>
      </div>
    </Screen>
  );
}

function PlanBlock({ plan, setPlan, onBuy }: { plan: PlanId; setPlan: (p: PlanId) => void; onBuy: () => void }) {
  return (
    <div className="fn-planblock">
      <div className="fn-plans" role="radiogroup" aria-label="Plan">
        {PLANS.map((p) => (
          <button
            key={p.id}
            role="radio"
            aria-checked={plan === p.id}
            className={`fn-plan ${plan === p.id ? 'is-on' : ''} ${p.popular ? 'is-popular' : ''}`}
            onClick={() => setPlan(p.id)}
          >
            {p.popular && <span className="fn-plan__badge">🔥 most popular</span>}
            <span className="fn-plan__text">
              <b>{p.name}</b>
              <span>
                <s>{p.was}</s> <strong>{p.now}</strong>
                {p.suffix}
              </span>
            </span>
            <span className="fn-plan__tag">
              <img src={asset(plan === p.id ? 'tag-notch-active.svg' : 'tag-notch.svg')} width={24.57} height={56} alt="" />
              <span className="fn-plan__price">
                <span className="fn-plan__cur">$</span>
                <span className="fn-plan__int">{p.int}</span>
                <span className="fn-plan__frac">
                  <span className="fn-plan__cents">{p.cents}</span>
                  <span className="fn-plan__per">per day</span>
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>
      <button className="fn-btn fn-btn--primary" onClick={onBuy}>
        Get Hairstyles
      </button>
      <div className="fn-planblock__trust">
        <SafeBadge />
        <PayMarks />
      </div>
    </div>
  );
}

const LINES: [string, string][] = [
  ['AI Hairstyles', '$23.98'],
  ['AI Video Editor', 'Free'],
  ['AI Business Photoshoot', 'Free'],
  ['AI Tinder Photoshoot', 'Free'],
  ['AI LinkedIn Photoshoot', 'Free'],
  ['AI Avatars', 'Free'],
  ['AI Oldify', 'Free'],
];

/**
 * Checkout sheet — Figma 104:12296. A prototype: the card fields show the Figma placeholder
 * values and take no input; "Pay" only plays a short processing state and moves on.
 */
function CheckoutSheet({ onClose, onPaid }: { onClose: () => void; onPaid: () => void }) {
  const [method, setMethod] = useState<'apple' | 'card'>('card');
  const [leaving, setLeaving] = useState(false);
  const [paying, setPaying] = useState(false);

  const close = () => {
    setLeaving(true);
    window.setTimeout(onClose, 260);
  };
  // the paywall re-renders every second (countdown): keep the latest callback without restarting the timer
  const paid = useRef(onPaid);
  paid.current = onPaid;
  useEffect(() => {
    if (!paying) return;
    const t = window.setTimeout(() => paid.current(), 1400);
    return () => window.clearTimeout(t);
  }, [paying]);

  return (
    <div className={`fn-sheet ${leaving ? 'is-leaving' : ''}`}>
      <div className="fn-sheet__scrim" onClick={close} />
      <div className="fn-sheet__panel" role="dialog" aria-label="Complete your checkout">
        <div className="fn-sheet__head">
          <h2>Complete your checkout</h2>
          <button className="fn-sheet__close" aria-label="Close" onClick={close}>
            <img src={asset('co-close.svg')} width={24} height={24} alt="" />
          </button>
        </div>
        <div className="fn-sheet__scroll">
          <div className="fn-methods" role="radiogroup" aria-label="Payment method">
            <button role="radio" aria-checked={method === 'apple'} className={`fn-method ${method === 'apple' ? 'is-on' : ''}`} onClick={() => setMethod('apple')}>
              <img src={asset('co-applepay.svg')} width={49} height={20} alt="Apple Pay" />
            </button>
            <button role="radio" aria-checked={method === 'card'} className={`fn-method ${method === 'card' ? 'is-on' : ''}`} onClick={() => setMethod('card')}>
              <span className="fn-method__label">Credit Card</span>
              <span className="fn-method__marks">
                <PayMark name="visa" />
                <PayMark name="mastercard" />
                <PayMark name="co-maestro" />
              </span>
            </button>
          </div>

          <div className="fn-purchase">
            <div className="fn-purchase__alert">
              <p>
                <b>Your 60% discount</b> expired
              </p>
              <span className="fn-purchase__clock">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                  <circle cx="8" cy="8" r="8" fill="#feed6e" />
                  <path d="M8 4v4.4h-3" stroke="#3a3410" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                </svg>
                00:00
              </span>
            </div>
            <div className="fn-purchase__rows">
              <dl className="fn-purchase__kv">
                <dt>Regular weekly price:</dt>
                <dd>$23.98</dd>
                <dt>Included taxes:</dt>
                <dd>$1.91</dd>
              </dl>
              <img className="fn-purchase__divider" src={asset('co-divider.svg')} alt="" />
              <div className="fn-purchase__total">
                <b>Total today only</b>
                <span>
                  <b>$23.98</b>
                  <small>Continue today for the regular price</small>
                </span>
              </div>
              <ul className="fn-purchase__lines">
                {LINES.map(([l, p]) => (
                  <li key={l}>
                    <span>{l}</span>
                    <i />
                    <span className={p === 'Free' ? 'is-free' : ''}>{p}</span>
                  </li>
                ))}
              </ul>
              {method === 'card' && (
                <div className="fn-card-block">
                  <div className="fn-cardbox" aria-label="Card details (prototype placeholder)">
                    <div className="fn-cardbox__row">0000 0000 0000 0000</div>
                    <div className="fn-cardbox__split">
                      <div className="fn-cardbox__row">11/ 32</div>
                      <div className="fn-cardbox__row">734</div>
                    </div>
                  </div>
                  <div className="fn-pms fn-pms--wide">
                    {['visa', 'mastercard', 'co-maestro', 'co-amex', 'co-diners', 'co-discover'].map((n) => (
                      <PayMark key={n} name={n} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="fn-trustlabel">
            <span className="fn-safe__icon fn-safe__icon--32">
              <img className="fn-safe__glow" src={asset('shield.png')} alt="" />
              <img src={asset('shield.png')} alt="" />
            </span>
            <p>
              Secure payment · Cancel anytime ·
              <br />
              Money-back guarantee
            </p>
          </div>

          <button className={`fn-btn fn-btn--primary fn-btn--pay ${paying ? 'is-busy' : ''}`} onClick={() => setPaying(true)} disabled={paying}>
            {paying ? (
              <span className="fn-spinner" aria-label="Processing" />
            ) : method === 'apple' ? (
              <img src={asset('co-applepay.svg')} width={49} height={20} alt="Pay with Apple Pay" className="fn-invert" />
            ) : (
              <>
                <img src={asset('co-lock.svg')} width={20} height={20} alt="" />
                Pay
              </>
            )}
          </button>
          <p className="fn-small">
            Pay <b>$9.58</b> now, then <b>$23.98</b> weekly starting 12 July 2026 including taxes.
          </p>
          <div className="fn-disclaimer">
            You agree that the plan you selected will automatically be extended at the full price for renewal periods and you will be charged <b>$23.98</b>{' '}
            every week until you cancel the subscription. To cancel your subscription, open the Reface app → your account Settings, and follow the
            straightforward cancellation flow, or contact support <a>hello@reface.ai</a>
          </div>
        </div>
      </div>
    </div>
  );
}
