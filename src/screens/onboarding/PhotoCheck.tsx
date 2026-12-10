import { useRef, useState, type ChangeEvent } from 'react';
import { Screen, NavBar, Button } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { onbAssets } from './assets';
import { Check, EditSlash, Plus, ProfileHead, SmileFace, TipGlasses, TipHair, TipSun, TipUser } from './icons';
import './onboarding.css';

type SlotId = 'portrait' | 'right' | 'left';
const SLOTS: { id: SlotId; label: string; noun: string }[] = [
  { id: 'portrait', label: 'Portrait', noun: 'portrait' },
  { id: 'right', label: 'Right profile', noun: 'right profile' },
  { id: 'left', label: 'Left profile', noun: 'left profile' },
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

export default function PhotoCheck({ variant = 'filled' }: { variant?: 'filled' | 'empty' }) {
  const { data, update, go, back } = useFlow();
  const filled = variant === 'filled';
  const [photos, setPhotos] = useState<Record<SlotId, string | null>>(() =>
    filled
      ? { portrait: data.photoUrl ?? onbAssets.slotPortrait, right: onbAssets.slotRight, left: null }
      : { portrait: null, right: null, left: null },
  );
  const inputs = useRef<Record<SlotId, HTMLInputElement | null>>({ portrait: null, right: null, left: null });

  const onFile = (id: SlotId) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotos((p) => ({ ...p, [id]: url }));
    if (id === 'portrait') update({ photoUrl: url });
  };

  const missing = SLOTS.filter((s) => !photos[s.id]);
  const done = 3 - missing.length;
  const ready = done === 3;

  return (
    <Screen
      className="onb-check"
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
                  onClick={() => inputs.current[s.id]?.click()}
                >
                  {src ? (
                    <>
                      <img src={src} alt="" />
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
                <input
                  ref={(el) => (inputs.current[s.id] = el)}
                  className="onb-file"
                  type="file"
                  accept="image/*"
                  capture={s.id === 'portrait' ? 'user' : undefined}
                  onChange={onFile(s.id)}
                  tabIndex={-1}
                  aria-hidden
                />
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

        {filled && (
          <div className="onb-rejected">
            <p className="onb-tips__title">Not used</p>
            <div className="onb-rejected__row">
              {onbAssets.rejected.map((r) => (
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
