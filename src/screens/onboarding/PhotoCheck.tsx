import { useEffect, useRef, useState } from 'react';
import { Screen, NavBar, Button, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { onbAssets } from './assets';
import { PhotoChecking, PhotoPicker, RejectBadge, type PickerStage } from '../shared/PhotoPicker';
import { checkPhoto } from '../../prototype/device/SystemPhotoUI';
import { FUNNEL_DEMO_PHOTOS } from '../funnel/parts';
import { EditSlash, Plus, ProfileHead, SmileFace, TipGlasses, TipHair, TipSun, TipUser } from './icons';
import './onboarding.css';

type SlotId = 'portrait' | 'right' | 'left';
const SLOTS: { id: SlotId; label: string; noun: string; sheet: string; hint: string; retry: string }[] = [
  { id: 'portrait', label: 'Portrait', noun: 'portrait', sheet: 'Add your portrait', hint: 'Use photo with one person, face clearly visible and good light.', retry: 'Look straight at the camera.' },
  { id: 'right', label: 'Right profile', noun: 'right profile', sheet: 'Add your right profile', hint: 'Turn your head to the left so we can see your right side, in good light.', retry: 'Turn your head to the left.' },
  { id: 'left', label: 'Left profile', noun: 'left profile', sheet: 'Add your left profile', hint: 'Turn your head to the right so we can see your left side, in good light.', retry: 'Turn your head to the right.' },
];

const TIPS = [
  { Icon: TipSun, text: 'Good daylight' },
  { Icon: TipUser, text: 'Only you in the frame' },
  { Icon: TipGlasses, text: 'No sunglasses or hats' },
  { Icon: TipHair, text: 'Hair as you wear it' },
];

function subtitle(missing: typeof SLOTS) {
  if (missing.length === 3) return 'Add 3 clear solo photos to get started.';
  if (missing.length === 0) return 'All set: 3 of 3 photos added.';
  const n = missing.length;
  const list = missing.map((s) => s.noun).join(' and ');
  return `${n} more photo${n > 1 ? 's' : ''} to go: add your ${list}.`;
}

type Rejected = { src: string; label: string; key: string | number; isNew?: boolean };

/**
 * Sorts the photos uploaded on the web funnel the same way a pick is checked: each usable one
 * goes to the slot of its angle (first come, first served), the rest go to "Not used".
 */
function sortUploaded(srcs: string[]) {
  const slots: Record<SlotId, string | null> = { portrait: null, right: null, left: null };
  const rejected: Rejected[] = [];
  srcs.forEach((src) => {
    const v = checkPhoto(src);
    if (!v.ok) rejected.push({ src, label: v.reason, key: src });
    else if (!slots[v.kind]) slots[v.kind] = src;
    else rejected.push({ src, label: v.kind === 'portrait' ? 'Extra portrait' : 'Extra profile', key: src });
  });
  return { slots, rejected };
}

function StatusRing({ done, total = 3 }: { done: number; total?: number }) {
  const r = 29.5;
  const c = 2 * Math.PI * r;
  return (
    <div className="onb-ring" aria-label={`${done} of ${total} photos`}>
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" strokeWidth="5">
        <circle className="onb-ring__track" cx="32" cy="32" r={r} />
        {done > 0 && <circle className="onb-ring__value" cx="32" cy="32" r={r} strokeDasharray={`${(c * done) / total} ${c}`} />}
      </svg>
      <span className={`onb-ring__label ${done === 0 ? 'is-zero' : ''}`}>{done}/{total}</span>
    </div>
  );
}

export default function PhotoCheck({
  variant = 'filled',
  picker: pickerStage,
  recents,
}: {
  /** uploaded = the web funnel's photos, sorted into the slots / "Not used" */
  variant?: 'filled' | 'empty' | 'uploaded';
  /** registry variants: open the "add photo" flow on this step for the first empty slot */
  picker?: PickerStage;
  recents?: string[];
}) {
  const { data, update, go, back } = useFlow();
  const filled = variant === 'filled';
  const [uploaded] = useState(() =>
    variant === 'uploaded' ? sortUploaded(data.funnelPhotos.length ? data.funnelPhotos : FUNNEL_DEMO_PHOTOS) : null,
  );
  const [photos, setPhotos] = useState<Record<SlotId, string | null>>(() =>
    uploaded
      ? uploaded.slots
      : filled
        ? { portrait: data.photoUrl ?? onbAssets.slotPortrait, right: onbAssets.slotRight, left: null }
        : { portrait: null, right: null, left: null },
  );
  const [picker, setPicker] = useState<SlotId | null>(() => (pickerStage ? (filled ? 'left' : 'portrait') : null));

  // after a pick: blocking check → the photo lands in its slot, moves to the slot it actually
  // fits (e.g. a portrait dropped on "Right profile" while Portrait is still empty), or goes to
  // "Not used" with the reason
  const [checking, setChecking] = useState<string | null>(null);
  const [notUsed, setNotUsed] = useState<Rejected[]>(() => uploaded?.rejected ?? []);
  const [toast, setToast] = useState<{ id: number; title: string; caption?: string; tone: 'success' | 'warning' } | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const rejectedRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onPicked = (id: SlotId) => (url: string) => {
    setPicker(null);
    setChecking(url);
    timer.current = window.setTimeout(() => {
      setChecking(null);
      const v = checkPhoto(url);
      const asked = SLOTS.find((s) => s.id === id)!;
      const place = (slot: SlotId) => {
        setPhotos((p) => ({ ...p, [slot]: url }));
        if (slot === 'portrait') update({ photoUrl: url });
        setFresh(`${slot}:${url}`);
      };
      const reject = (label: string, hint: string) => {
        setNotUsed((n) => [{ src: url, label, key: Date.now(), isNew: true }, ...n]);
        setToast({ id: Date.now(), tone: 'warning', title: label, caption: hint });
        window.setTimeout(() => {
          const scroller = rejectedRef.current?.closest('.ds-screen__scroll');
          scroller?.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
        }, 80);
      };
      if (!v.ok) return reject(v.reason, v.hint);
      if (v.kind === id) return place(id);
      const fits = SLOTS.find((s) => s.id === v.kind)!;
      if (!photos[fits.id]) {
        place(fits.id);
        setToast({ id: Date.now(), tone: 'success', title: `Added to ${fits.label}`, caption: `It looks like your ${fits.noun}.` });
        return;
      }
      reject(`Not a ${asked.noun}`, asked.retry);
    }, 1800);
  };
  const pickerSlot = SLOTS.find((s) => s.id === picker);

  const missing = SLOTS.filter((s) => !photos[s.id]);
  const done = 3 - missing.length;
  const ready = done === 3;

  return (
    <Screen
      className="onb-check"
      overlay={
        <>
        {checking && <PhotoChecking src={checking} />}
        <Toast
          open={!!toast}
          id={toast?.id}
          tone={toast?.tone}
          title={toast?.title ?? ''}
          caption={toast?.caption}
          duration={3600}
          onClose={() => setToast(null)}
        />
        {pickerSlot && (
          <PhotoPicker
            title={pickerSlot.sheet}
            subtitle={pickerSlot.hint}
            initialStage={pickerStage}
            recents={recents}
            onPick={onPicked(pickerSlot.id)}
            onClose={() => setPicker(null)}
          />
        )}
        </>
      }
      footer={
        <Button
          className={ready ? undefined : 'onb-btn--glass'}
          variant={ready ? 'primary' : 'secondary'}
          disabled={!ready}
          onClick={() => {
            if (photos.portrait) update({ photoUrl: photos.portrait });
            go('avatar-processing');
          }}
        >
          Generate new avatar
        </Button>
      }
    >
      <div style={{ margin: '0 -24px' }}>
        <NavBar title="" onBack={back} />
      </div>
      <div className="onb-check__content">
        <div className="onb-check__header">
          <div className="onb-check__htext">
            <h1 className="onb-check__title">Your photos</h1>
            <p className="onb-check__sub">{subtitle(missing)}</p>
          </div>
          <StatusRing done={done} />
        </div>

        <div className="onb-slots">
          {SLOTS.map((s) => {
            const src = photos[s.id];
            return (
              <div className="onb-slot" key={s.id}>
                <button
                  className={`onb-slot__frame ${src ? 'is-filled' : ''}`}
                  aria-label={`${src ? 'Replace' : 'Add'} ${s.noun} photo`}
                  onClick={() => setPicker(s.id)}
                >
                  {src ? (
                    <>
                      <img src={src} alt="" key={src} className={fresh === `${s.id}:${src}` ? 'is-fresh' : undefined} />
                      <span className="onb-slot__action"><EditSlash size={16} /></span>
                    </>
                  ) : (
                    <>
                      <span className="onb-slot__glyph">
                        {s.id === 'portrait' ? <SmileFace /> : <ProfileHead mirrored={s.id === 'left'} />}
                      </span>
                      <span className="onb-slot__action"><Plus size={20} strokeWidth={2.2} /></span>
                    </>
                  )}
                </button>
                <span className={`onb-slot__label ${src ? 'is-done' : ''}`}>{s.label}</span>
              </div>
            );
          })}
        </div>

        <section className="onb-tips" aria-label="For the best result">
          <p className="onb-tips__eyebrow">For the best result</p>
          <ul className="onb-tips__grid">
            {TIPS.map(({ Icon, text }) => (
              <li className="onb-tip" key={text}>
                <span className="onb-tip__icon"><Icon /></span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>

        {(filled || notUsed.length > 0) && (
          <div className="onb-rejected" ref={rejectedRef}>
            <p className="onb-tips__eyebrow is-warn">Not used</p>
            <div className={`onb-rejected__row ${notUsed.length + (filled ? onbAssets.rejected.length : 0) > 4 ? 'is-scroll' : ''}`}>
              {notUsed.map((r) => (
                <div className={`onb-rejected__item ${r.isNew ? 'is-new' : ''}`} key={r.key}>
                  <img src={r.src} alt="" />
                  {r.isNew && <RejectBadge />}
                  <span>{r.label}</span>
                </div>
              ))}
              {filled &&
                onbAssets.rejected.map((r) => (
                  <div className="onb-rejected__item" key={r.label}>
                    <img src={r.src} alt="" />
                    <span>{r.label}</span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </Screen>
  );
}
