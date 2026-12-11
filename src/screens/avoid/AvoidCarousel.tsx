import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { BottomSheet, Button, Chip, Icon, ScoreRing, Screen, Text, TextArea, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { AFTER_AVOID, avoidStyles, ringKey } from './data';
import './avoid.css';

/**
 * Full-screen view of the styles to avoid (Figma 419:14817 / 14913 / 14945 / 14977).
 * Swipe left / right (or tap a dot) to change card; Next goes to the next card,
 * the last card's Continue leaves the block. The route follows the card (avoid-1…4).
 * "Love it anyway" on a card opens a short poll (what exactly the user likes about it).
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
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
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

  const slideTo = (i: number) => {
    setDx(0);
    setIndex(Math.min(last, Math.max(0, i)));
  };

  // the screen stays mounted across avoid-1…4 (shared layerKey): follow route changes from outside (sidebar, back)
  useEffect(() => setIndex(start), [start]);

  // after the slide settles, move the route (no screen transition) so deep links / back work
  useEffect(() => {
    if (index === start) return;
    const t = window.setTimeout(() => go(`avoid-${avoidStyles[index].id}`, { transition: 'none' }), 440);
    return () => window.clearTimeout(t);
  }, [index, start, go]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const mx = e.clientX - d.x;
    const my = e.clientY - d.y;
    if (Math.abs(mx) > 6 || Math.abs(my) > 6) d.moved = true;
    if (Math.abs(mx) > Math.abs(my)) {
      const atEdge = (mx > 0 && index === 0) || (mx < 0 && index === last);
      setDx(atEdge ? mx / 3 : mx);
    }
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d || d.id !== e.pointerId) return;
    const mx = e.clientX - d.x;
    const w = viewport.current?.offsetWidth ?? 392;
    if (d.moved && mx < -w * 0.18) return slideTo(index + 1);
    if (d.moved && mx > w * 0.18) return slideTo(index - 1);
    setDx(0);
  };

  const trackStyle: CSSProperties = {
    transform: `translateX(calc(${-index} * (100% + var(--space-16)) + ${dx}px))`,
    transition: dragging ? 'none' : undefined,
  };

  const isLast = index === last;

  return (
    <Screen
      className="avd"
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
          ref={viewport}
          className="avd-viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          role="group"
          aria-roledescription="carousel"
          aria-label="Hairstyles to avoid"
        >
          <div className="avd-track" style={trackStyle}>
            {avoidStyles.map((s, i) => (
              <article key={s.id} className="avd-card" aria-hidden={i !== index}>
                <img className="avd-card__img" src={s.photo} alt="" style={{ objectPosition: s.focus }} draggable={false} />
                <div className="avd-card__overlay">
                  <ScoreRing value={s.score} play={i === index} onceKey={ringKey(s.id)} />
                  <span className="ds-text ds-text--eyebrow avd-card__eyebrow">{s.eyebrow}</span>
                  <span className="ds-text ds-text--name-serif avd-card__title">{s.name}</span>
                  <button
                    className={`avd-like ${liked[s.id] ? 'is-liked' : ''}`}
                    tabIndex={i === index ? 0 : -1}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => openPoll(s.id)}
                  >
                    <Icon name={liked[s.id] ? 'check' : 'thumb-up'} size={18} strokeWidth={2} />
                    {liked[s.id] ? 'You like it' : 'Love it anyway'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="avd-dots" role="tablist" aria-label="Choose a hairstyle">
          {avoidStyles.map((s, i) => (
            <button key={s.id} role="tab" aria-selected={i === index} aria-label={s.name} className={`avd-dot ${i === index ? 'is-active' : ''}`} onClick={() => slideTo(i)} />
          ))}
        </div>
      </div>
    </Screen>
  );
}
