import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { BottomSheet, Button, Chip, Icon, ScoreRing, Screen, Text, TextArea, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { AFTER_AVOID, avoidStyles, ringKey } from './data';
import './avoid.css';

/**
 * Full-screen view of the styles to avoid (Figma 419:14817 / 14913 / 14945 / 14977).
 * A snapping strip like the look book: the card in view sits in the centre with a sliver of the
 * next / previous one showing at the sides. Swipe (touch scrolls natively; mouse drags) or Next to
 * move on; the last card's Continue leaves the block. The route follows the card (avoid-1…4).
 * "Love it anyway" under the card opens a short poll (what exactly the user likes about it).
 */

const LIKE_POLL = {
  title: 'What do you like about it?',
  subtitle: "We'll use it to tune your next picks.",
  reasons: ['The cut & shape', 'The length', 'The bangs', 'The volume', 'Easy to style', 'Just the vibe'],
  placeholder: 'Anything else? (optional)',
  send: 'Send',
};
export default function AvoidCarousel({ index: start = 0 }: { index?: number }) {
  const { go } = useFlow();
  const [index, setIndex] = useState(start);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  // kept in state (not classList): re-renders on scroll would wipe a class set by hand
  const [dragging, setDragging] = useState(false);
  const last = avoidStyles.length - 1;

  // "Love it anyway" → poll sheet → thanks toast; the card's button then reads "You like it"
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [poll, setPoll] = useState<string | null>(null);
  const [picks, setPicks] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [toast, setToast] = useState(0);
  const openPoll = (id: string) => {
    setPicks([]);
    setNote('');
    setPoll(id);
  };
  const closePoll = () => setPoll(null);
  const sendPoll = () => {
    if (poll) setLiked((l) => ({ ...l, [poll]: true }));
    setPoll(null);
    setToast(Date.now());
  };

  /** distance between two card centres = card width + gap */
  const step = () => {
    const el = strip.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return 1;
    const next = card.nextElementSibling as HTMLElement | null;
    return next ? next.offsetLeft - card.offsetLeft : card.offsetWidth;
  };
  const slideTo = (i: number, behavior: ScrollBehavior = 'smooth') => {
    const el = strip.current;
    if (el) el.scrollTo({ left: Math.min(last, Math.max(0, i)) * step(), behavior });
  };

  // open on the card of the route; follow route changes from outside (sidebar, back) — the screen
  // stays mounted across avoid-1…4 (shared layerKey)
  const first = useRef(true);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    if (Math.round(el.scrollLeft / step()) !== start) slideTo(start, first.current ? 'instant' : 'smooth');
    first.current = false;
    setIndex(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  // the card nearest the centre is the current one
  const onScroll = () => {
    const el = strip.current;
    if (el) setIndex(Math.min(last, Math.max(0, Math.round(el.scrollLeft / step()))));
  };

  // after the strip settles on another card, move the route (no screen transition) so deep links / back work
  useEffect(() => {
    if (index === start) return;
    const t = window.setTimeout(() => go(`avoid-${avoidStyles[index].id}`, { transition: 'none' }), 440);
    return () => window.clearTimeout(t);
  }, [index, start, go]);

  // desktop: mouse drag and the vertical wheel scroll the strip; touch scrolls natively
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5 && !d.moved) {
      d.moved = true;
      setDragging(true);
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    setDragging(false);
    // a fling of 15% of a card is enough to move one card on
    const from = Math.round(d.left / step());
    const moved = (d.left - e.currentTarget.scrollLeft) / step();
    slideTo(moved < -0.15 ? from + 1 : moved > 0.15 ? from - 1 : from);
  };

  const isLast = index === last;

  return (
    <Screen
      className="avd avd--carousel"
      footer={<Button onClick={() => (isLast ? go(AFTER_AVOID) : slideTo(index + 1))}>{isLast ? 'Continue' : 'Next'}</Button>}
      overlay={
        <>
          <Toast open={!!toast} id={toast} tone="success" title="Thanks, noted!" caption="We'll show you more looks like this." onClose={() => setToast(0)} />
          <BottomSheet open={!!poll} onClose={closePoll}>
            <div className="avd-sheet__title">
              <Text variant="title-xl" className="avd-sheet__heading">{LIKE_POLL.title}</Text>
              <Text variant="body" tone="secondary">{LIKE_POLL.subtitle}</Text>
            </div>
            <div className="avd-chips">
              {LIKE_POLL.reasons.map((r) => (
                <Chip key={r} selected={picks.includes(r)} onClick={() => setPicks((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))}>
                  {r}
                </Chip>
              ))}
            </div>
            <TextArea placeholder={LIKE_POLL.placeholder} value={note} onChange={(e) => setNote(e.target.value)} />
            <Button disabled={!picks.length && !note.trim()} onClick={sendPoll}>{LIKE_POLL.send}</Button>
          </BottomSheet>
        </>
      }
    >
      <div className="avd-content">
        <div
          ref={strip}
          className={`avd-strip ${dragging ? 'is-dragging' : ''}`}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          role="group"
          aria-roledescription="carousel"
          aria-label="Hairstyles to avoid"
        >
          {avoidStyles.map((s, i) => (
            <article key={s.id} className="avd-card" aria-hidden={i !== index} onClick={() => i !== index && slideTo(i)}>
              <img className="avd-card__img" src={s.photo} alt="" style={{ objectPosition: s.focus }} draggable={false} />
              <div className="avd-card__overlay">
                <ScoreRing value={s.score} play={i === index} onceKey={ringKey(s.id)} />
                <span className="ds-text ds-text--eyebrow avd-card__eyebrow">{s.eyebrow}</span>
                <span className="ds-text ds-text--name-serif avd-card__title">{s.name}</span>
              </div>
            </article>
          ))}
        </div>

        {/* below the card, so nothing covers the face; acts on the card in view */}
        <button className={`avd-like ${liked[avoidStyles[index].id] ? 'is-liked' : ''}`} onClick={() => openPoll(avoidStyles[index].id)}>
          <Icon name={liked[avoidStyles[index].id] ? 'check' : 'thumb-up'} size={18} strokeWidth={2} />
          {liked[avoidStyles[index].id] ? 'You like it' : 'Love it anyway'}
        </button>
      </div>
    </Screen>
  );
}
