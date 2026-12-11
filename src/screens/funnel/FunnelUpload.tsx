import { useEffect, useState } from 'react';
import { Screen } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { IosGallery } from '../../prototype/device/SystemPhotoUI';
import { FunnelHeader, FunnelProgress, asset } from './parts';
import './funnel.css';

const MAX = 6;
const MIN = 3;
/** the three photos of the filled Figma frame (104:10882) */
const DEMO = ['u1.jpg', 'u2.jpg', 'u3.jpg'].map(asset);
/** empty slots: the first one is the strongest, the rest fade out (Figma "photo" a/b/c) */
const EMPTY = ['photo-slot-a.svg', 'photo-slot-b.svg', 'photo-slot-b.svg', 'photo-slot-c.svg', 'photo-slot-b.svg', 'photo-slot-b.svg'];

/** Web funnel · photo upload — Figma 104:10800 (empty) and 104:10882 (3 photos). */
export default function FunnelUpload({ variant = 'empty' }: { variant?: 'empty' | 'filled' }) {
  const { data, update, next, back } = useFlow();
  const [gallery, setGallery] = useState(false);
  const photos = data.funnelPhotos;

  // the "filled" frame opens with the Figma photos when nothing was picked yet
  useEffect(() => {
    if (variant === 'filled' && photos.length === 0) update({ funnelPhotos: DEMO });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  const remove = (src: string) => update({ funnelPhotos: photos.filter((p) => p !== src) });
  const add = (srcs: string[]) => update({ funnelPhotos: [...photos, ...srcs.filter((s) => !photos.includes(s))].slice(0, MAX) });
  const filled = photos.length > 0;
  const ready = photos.length >= MIN;

  return (
    <Screen
      padded={false}
      className="fn fn-upload"
      footer={
        <div className="fn-upload__foot">
          {!filled && (
            <div className="fn-upload__examples">
              <div className="fn-examples" aria-hidden>
                <div className="fn-examples__bad">
                  <img src={asset('ok-2.jpg')} alt="" />
                  <span className="fn-examples__mark is-bad">
                    <ThumbIcon down />
                  </span>
                </div>
                <div className="fn-examples__good">
                  <img src={asset('ok-1.jpg')} alt="" />
                  <span className="fn-examples__mark is-good">
                    <ThumbIcon />
                  </span>
                </div>
              </div>
              <p className="fn-upload__rule">One person, good lighting, frontal view, face not covered</p>
            </div>
          )}
          {filled ? (
            <button className="fn-btn fn-btn--primary" disabled={!ready} onClick={() => next()}>
              Continue
              <img className="fn-btn__arrow" src={asset('icon-arrow-right.svg')} width={24} height={24} alt="" />
            </button>
          ) : (
            <button className="fn-btn fn-btn--primary" onClick={() => setGallery(true)}>
              Pick Photos
            </button>
          )}
        </div>
      }
      overlay={
        gallery && (
          <IosGallery
            multiple={MAX - photos.length}
            onClose={() => setGallery(false)}
            onPickMany={(srcs) => {
              setGallery(false);
              add(srcs);
            }}
          />
        )
      }
    >
      <FunnelHeader onBack={back} />
      <FunnelProgress value={0.2} />
      <div className="fn-upload__body">
        <div className="fn-title">
          <h1>See new hairstyles created with your photos!</h1>
          <p>Upload 3-6 photos for best result</p>
        </div>
        <div className="fn-slots">
          {Array.from({ length: MAX }, (_, i) => {
            const src = photos[i];
            if (src)
              return (
                <div key={src} className="fn-slot is-filled">
                  <img src={src} alt="" />
                  <button className="fn-slot__remove" aria-label="Remove photo" onClick={() => remove(src)}>
                    <img src={asset('icon-remove.svg')} width={20} height={20} alt="" />
                  </button>
                </div>
              );
            const art = filled ? 'photo-slot-a.svg' : EMPTY[i];
            return (
              <button key={`e${i}`} className="fn-slot" aria-label="Add photos" onClick={() => setGallery(true)}>
                <img src={asset(art)} alt="" />
              </button>
            );
          })}
        </div>
      </div>
    </Screen>
  );
}

/** SF Symbol hand.thumbsup.fill / thumbsdown.fill stand-in */
function ThumbIcon({ down }: { down?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden style={down ? { transform: 'scaleY(-1)' } : undefined}>
      <path d="M2 10.5c0-.8.7-1.5 1.5-1.5h2c.8 0 1.5.7 1.5 1.5v9c0 .8-.7 1.5-1.5 1.5h-2C2.7 21 2 20.3 2 19.5v-9Zm7 9.2V10c0-.5.2-1 .5-1.4l4.2-5.3c.7-.9 2.2-.4 2.2.8v.3c0 .4-.1.7-.2 1L14.6 9H20c1.2 0 2.2 1.1 2 2.3l-1.2 7.2c-.2 1.4-1.4 2.5-2.9 2.5H11c-1.1 0-2-.6-2-1.3Z" />
    </svg>
  );
}
