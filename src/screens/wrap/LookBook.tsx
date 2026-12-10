import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button, Em, Icon, Screen, Toast } from '../../design-system/components';
import { faceReport, hairReport, lengthReport } from '../analysis/content';
import { getHairstyle } from '../hairstyles/data';
import { colorReport, hairColorReport, makeupReport } from '../style/content';
import { useFlow } from '../../prototype/FlowContext';
import { asset } from './shared';
import './wrap.css';

/** "Why this cut" intro + reasons, as one excerpt. */
const why = (id: string) => {
  const w = getHairstyle(id).why;
  return [w.intro, ...(w.reasons ?? []).map((r) => `${r.title}. ${r.body}`)].join(' ');
};

/** One big 9:16 preview card per page of the flow; tap → opens that page. Edit order / copy here. */
const PAGES: { to: string; img: string; no: string; title: string; meta: string; text: string; focus?: string; bad?: boolean }[] = [
  { to: 'face', img: 'face-photo.jpg', no: 'N°01', title: 'Face analysis', meta: 'Oval · balanced thirds', text: faceReport.full.intro },
  { to: 'hair', img: 'hair-photo.jpg', no: 'N°02', title: 'Hair analysis', meta: 'Wavy 2B · fine', text: hairReport.full.intro },
  { to: 'length', img: 'len-photo.jpg', no: 'N°03', title: 'Length & condition', meta: 'Collarbone · healthy ends', text: lengthReport.full.intro },
  { to: 'best', img: 'lob-hero.jpg', no: 'Top match', title: 'Textured collarbone lob', meta: '96% match', text: why('lob') },
  { to: 'bob-front', img: 'bob-front.jpg', no: 'Great match', title: 'Blunt bob with heavy bangs', meta: '82% match', text: why('bob') },
  { to: 'lilac-front', img: 'lilac-front.jpg', no: 'Good match', title: 'Lilac spiral curls', meta: '74% match', text: why('lilac') },
  { to: 'pixie-front', img: 'pixie-front.jpg', no: 'Worth a try', title: 'Silver pixie', meta: '68% match', text: why('pixie') },
  { to: 'avoid', img: 'avoid-1.jpg', no: 'Skip these', title: 'Styles to avoid', meta: '4 cuts · 14–29% match', text: 'Some cuts break your facial balance or weigh down your hair: long straight hair with blunt bangs, tousled waves with side bangs, a bouffant updo and a chin-length blunt bob.', focus: 'center bottom', bad: true },
  { to: 'color-type', img: 'palette-soft-summer.jpg', no: 'Color type', title: 'Soft Summer', meta: 'Cool · muted · light', text: 'Cool, gentle shades suit you best. Muted shades like dusty rose, sage and slate blue bring out your eyes without overpowering you.' },
  { to: 'color-analysis', img: 'color-analysis-hero.jpg', no: 'N°04', title: 'Color analysis', meta: 'Your palette · 12 shades', text: colorReport.intro ?? '' },
  { to: 'hair-color', img: 'hair-color-hero.jpg', no: 'N°05', title: 'Hair color', meta: 'Top match: Ash Blonde', text: `${hairColorReport.intro} ${hairColorReport.takeaway?.text ?? ''}` },
  { to: 'makeup-analysis', img: 'makeup-analysis-hero.jpg', no: 'N°06', title: 'Makeup analysis', meta: '5 looks for you', text: makeupReport.intro ?? '' },
  { to: 'makeup-tips', img: 'makeup-shades-hero.jpg', no: 'N°07', title: 'Best makeup tips', meta: '5 eye · 6 lip shades', text: 'Your soft gray-green eyes and low-contrast coloring work best with cool, muted, mid-depth shades. Mauve and plum make your eye color look clearer, while grayed tones keep the look soft.' },
];

/**
 * "Your full look book, in one PDF" (Figma 419:14023), reworked as a "Wrapped"-style preview:
 * a horizontal strip of big 9:16 cards — a cover (best hairstyle photo + title), then one card per
 * page of the flow with a text excerpt fading out under a blur; tapping a card opens that page.
 * Export / Continue stay pinned below.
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
          <img src={asset('lob-hero.jpg')} alt="" draggable={false} />
          <div className="book-cover__text">
            <span className="book-cover__kicker">Look book · {PAGES.length + 1} pages</span>
            <h1 className="book-cover__title">
              Your full look book, in <Em>one PDF</Em>
            </h1>
            <p className="book-cover__sub">Show it to your stylist, keep it for your next salon visit or share it with friends.</p>
          </div>
        </article>

        {PAGES.map((p) => (
          <button key={p.to} className={`book-card ${p.bad ? 'is-bad' : ''}`} role="listitem" onClick={() => open(p.to)} aria-label={`${p.title} — open`}>
            <span className="book-card__photo">
              <img src={asset(p.img)} alt="" style={{ objectPosition: p.focus }} draggable={false} />
            </span>
            <span className="book-card__body">
              <span className="book-card__no">{p.no}</span>
              <span className="book-card__title">{p.title}</span>
              <span className="book-card__meta">
                <Icon name={p.bad ? 'close' : 'check'} size={12} strokeWidth={2.4} />
                {p.meta}
              </span>
              <span className="book-card__text">{p.text}</span>
            </span>
            <span className="book-card__fade" aria-hidden />
          </button>
        ))}
      </div>
    </Screen>
  );
}
