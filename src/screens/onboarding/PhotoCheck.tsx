import { useEffect, useRef, useState } from 'react';
import { Screen, NavBar, Button, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { onbAssets } from './assets';
import { PhotoChecking, PhotoPicker, RejectBadge, type PickerStage } from '../shared/PhotoPicker';
import { checkPhoto } from '../../prototype/device/SystemPhotoUI';
import { Check, EditSlash, Plus, ProfileHead, SmileFace, TipGlasses, TipHair, TipSun, TipUser } from './icons';
import './onboarding.css';

type SlotId = 'portrait' | 'right' | 'left';
const SLOTS: { id: SlotId; label: string; noun: string; sheet: string; hint: string }[] = [
  { id: 'portrait', label: 'Portrait', noun: 'portrait', sheet: 'Add your portrait', hint: 'Use photo with one person, face clearly visible and good light.' },
  { id: 'right', label: 'Right profile', noun: 'right profile', sheet: 'Add your right profile', hint: 'Turn your head to the left so we can see your right side, in good light.' },
  { id: 'left', label: 'Left profile', noun: 'left profile', sheet: 'Add your left profile', hint: 'Turn your head to the right so we can see your left side, in good light.' },
];

const TIPS = [
  { Icon: TipSun, text: 'Daylight or a bright room' },
  { Icon: TipUser, text: 'Only you in the frame' },
  { Icon: TipGlasses, text: 'No sunglasses, hats or masks' },
  { Icon: TipHair, text: 'Hair down, the way you wear it' },
];

function subtitle(missing: typeof SLOTS) {
  if (missing.length === 3) return 'Add 3 clear solo photos to get started.';
  if (missing.length === 0) return 'All set: 3 of 3 photos added.';
  const n = missing.length;
  const list = missing.map((s) => s.noun).join(' and ');
  return `${n} more photo${n > 1 ? 's' : ''} to go: add your ${list}.`;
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
  variant?: 'filled' | 'empty';
  /** registry variants: open the "add photo" flow on this step for the first empty slot */
  picker?: PickerStage;
  recents?: string[];
}) {
  const { data, update, go, back } = useFlow();
  const filled = variant === 'filled';
  const [photos, setPhotos] = useState<Record<SlotId, string | null>>(() =>
    filled
      ? { portrait: data.photoUrl ?? onbAssets.slotPortrait, right: onbAssets.slotRight, left: null }
      : { portrait: null, right: null, left: null },
  );
  const [picker, setPicker] = useState<SlotId | null>(() => (pickerStage ? (variant === 'filled' ? 'left' : 'portrait') : null));

  // after a pick: blocking check → the photo lands in its slot, moves to the slot it actually
  // fits (e.g. a portrait dropped on "Right profile" while Portrait is still empty), or goes to
  // "Not used" with the reason
  const [checking, setChecking] = useState<string | null>(null);
  const [notUsed, setNotUsed] = useState<{ src: string; label: string; key: number }[]>([]);
  const [toast, setToast] = useState<{ id: number; title: string; caption?: string; icon: 'check' | 'info' } | null>(null);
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
      const reject = (label: string) => {
        setNotUsed((n) => [{ src: url, label, key: Date.now() }, ...n]);
        setToast({ id: Date.now(), icon: 'info', title: `Photo not used: ${label.toLowerCase()}`, caption: asked.hint });
        window.setTimeout(() => {
          const scroller = rejectedRef.current?.closest('.ds-screen__scroll');
          scroller?.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
        }, 80);
      };
      if (!v.ok) return reject(v.reason);
      if (v.kind === id) return place(id);
      const fits = SLOTS.find((s) => s.id === v.kind)!;
      if (!photos[fits.id]) {
        place(fits.id);
        setToast({ id: Date.now(), icon: 'check', title: `Added to ${fits.label}`, caption: `This looks like your ${fits.noun}, not your ${asked.noun}.` });
        return;
      }
      reject(`Not a ${asked.noun}`);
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
          icon={toast?.icon}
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
          onClick={() => go('photo')}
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
                      <span className="onb-slot__ok"><Check size={14} strokeWidth={2.6} /></span>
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

        <div className={`onb-tips ${filled ? '' : 'is-card'}`}>
          <p className="onb-tips__title">For the best result</p>
          {TIPS.map(({ Icon, text }) => (
            <div className="onb-tip" key={text}>
              <Icon />
              <span>{text}</span>
            </div>
          ))}
        </div>

        {(filled || notUsed.length > 0) && (
          <div className="onb-rejected" ref={rejectedRef}>
            <p className="onb-tips__title">Not used</p>
            <div className={`onb-rejected__row ${notUsed.length + (filled ? onbAssets.rejected.length : 0) > 4 ? 'is-scroll' : ''}`}>
              {notUsed.map((r) => (
                <div className="onb-rejected__item is-new" key={r.key}>
                  <img src={r.src} alt="" />
                  <RejectBadge />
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
