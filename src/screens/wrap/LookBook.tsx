import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button, Em, Icon, Screen, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { asset } from './shared';
import './wrap.css';

const INSIDE = [
  { icon: 'face', text: 'Face shape & proportions' },
  { icon: 'scissors', text: 'Your best hairstyles with photos' },
  { icon: 'palette', text: 'Color type & your best shades' },
] as const;

/** One preview card per page of the flow. Tap → opens that page. Edit order / copy here. */
const PAGES: { to: string; img: string; no: string; title: string; meta: string; focus?: string; bad?: boolean }[] = [
  { to: 'face', img: 'face-photo.jpg', no: 'N°01', title: 'Face analysis', meta: 'Oval · balanced thirds' },
  { to: 'hair', img: 'hair-photo.jpg', no: 'N°02', title: 'Hair analysis', meta: 'Wavy 2B · fine' },
  { to: 'length', img: 'len-photo.jpg', no: 'N°03', title: 'Length & condition', meta: 'Collarbone · healthy ends' },
  { to: 'best', img: 'lob-hero.jpg', no: 'Top match', title: 'Textured collarbone lob', meta: '96% match' },
  { to: 'bob-front', img: 'bob-front.jpg', no: 'Great match', title: 'Blunt bob with heavy bangs', meta: '82% match' },
  { to: 'lilac-front', img: 'lilac-front.jpg', no: 'Good match', title: 'Lilac spiral curls', meta: '74% match' },
  { to: 'pixie-front', img: 'pixie-front.jpg', no: 'Worth a try', title: 'Silver pixie', meta: '68% match' },
  { to: 'avoid', img: 'avoid-1.jpg', no: 'Skip these', title: 'Styles to avoid', meta: '4 cuts · 14–29%', focus: 'center bottom', bad: true },
  { to: 'color-type', img: 'palette-soft-summer.jpg', no: 'Color type', title: 'Soft Summer', meta: 'Cool · muted · light' },
  { to: 'color-analysis', img: 'color-analysis-hero.jpg', no: 'N°04', title: 'Color analysis', meta: 'Your palette · 12 shades' },
  { to: 'hair-color', img: 'hair-color-hero.jpg', no: 'N°05', title: 'Hair color', meta: 'Top: Ash Blonde' },
  { to: 'makeup-analysis', img: 'makeup-analysis-hero.jpg', no: 'N°06', title: 'Makeup analysis', meta: '5 looks for you' },
  { to: 'makeup-tips', img: 'makeup-shades-hero.jpg', no: 'N°07', title: 'Best makeup tips', meta: '5 eye · 6 lip shades' },
];

/**
 * "Your full look book, in one PDF" (Figma 419:14023), reworked as a "Wrapped"-style preview:
 * a big 9:16 summary card with the copy, then a two-row horizontal strip of 9:16 cards — one per
 * page of the flow; tapping a card opens that page. Export / Continue stay pinned below.
 */
export default function LookBook() {
  const { next, go } = useFlow();
  const [saved, setSaved] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const moved = useRef(false);

  // size the cards from the strip height: big card = full height, small cards = two rows (all 9:16)
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const h = el.clientHeight;
      el.style.setProperty('--card-h', `${h}px`);
      el.style.setProperty('--small-h', `${(h - 8) / 2}px`);
    });
    ro.observe(el);
    // desktop: vertical wheel scrolls the strip sideways
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  // mouse drag-to-scroll (touch scrolls natively); a drag doesn't count as a tap
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    moved.current = false;
    if (e.pointerType !== 'mouse') return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) {
      d.moved = moved.current = true;
      e.currentTarget.classList.add('is-dragging');
    }
    e.currentTarget.scrollLeft = d.left - dx;
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    e.currentTarget.classList.remove('is-dragging');
  };
  const open = (to: string) => {
    if (!moved.current) go(to);
  };

  return (
    <Screen
      className="wrp wrp--book"
      footer={
        <div className="wrp-cta">
          <Button icon="download" onClick={() => setSaved((n) => n + 1)}>
            Export report as PDF
          </Button>
          <Button variant="secondary" onClick={() => next()}>
            Continue
          </Button>
        </div>
      }
      overlay={<Toast open={saved > 0} id={saved} title="Download started" caption="Your look book · PDF" onClose={() => setSaved(0)} />}
    >
      <div className="book-head">
        <span className="ds-text ds-text--eyebrow">Your look book</span>
        <span className="ds-text ds-text--meta ds-tone--placeholder">{PAGES.length + 1} pages</span>
      </div>

      <div
        ref={strip}
        className="book-strip"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        role="list"
        aria-label="Look book pages"
      >
        <article className="book-cover" role="listitem">
          <div className="book-cover__fan" aria-hidden>
            <img className="is-left" src={asset('s8-card-hair.jpg')} alt="" draggable={false} />
            <img className="is-right" src={asset('s8-card-colors.jpg')} alt="" draggable={false} />
            <img className="is-main" src={asset('s8-card-result.jpg')} alt="" draggable={false} />
          </div>
          <div className="book-cover__text">
            <h1 className="book-cover__title">
              Your full look book,
              <br />
              in <Em>one PDF</Em>
            </h1>
            <p className="ds-text ds-text--caption ds-tone--secondary">
              Show it to your stylist, keep it for your next salon visit or share it with friends.
            </p>
            <ul className="book-cover__inside">
              {INSIDE.map((r) => (
                <li key={r.text}>
                  <Icon name={r.icon} size={18} />
                  <span>{r.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <div className="book-grid">
          {PAGES.map((p) => (
            <button key={p.to} className={`book-card ${p.bad ? 'is-bad' : ''}`} role="listitem" onClick={() => open(p.to)} aria-label={`${p.title} — open`}>
              <img src={asset(p.img)} alt="" style={{ objectPosition: p.focus }} draggable={false} />
              <span className="book-card__text">
                <span className="book-card__no">{p.no}</span>
                <span className="book-card__title">{p.title}</span>
                <span className="book-card__meta">
                  <Icon name="check" size={12} strokeWidth={2.4} />
                  {p.meta}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </Screen>
  );
}
