import { useRef, useState, type PointerEvent } from 'react';
import { useFlow } from '../../prototype/FlowContext';
import { CameraAccessAlert, GALLERY, IosCamera, IosGallery } from '../../prototype/device/SystemPhotoUI';
import './photo-picker.css';

const P = `${import.meta.env.BASE_URL}assets/figma/picker/`;

export type PickerStage = 'sheet' | 'gallery' | 'camera-access' | 'camera' | 'camera-confirm';

/** Recent row shown in the Figma "if used" frame (441:15372) — for the registry variant. */
export const DEMO_RECENTS = [GALLERY[2].src, GALLERY[1].src, GALLERY[4].src, GALLERY[3].src];

/**
 * "Add photo" flow (Figma 441:15547): the app's own bottom sheet with Camera / Gallery tiles
 * (+ a row of recently used photos once the user has picked any), then the iOS system UI:
 *  - Gallery → native photo picker; tapping a photo picks it.
 *  - Camera → permission alert (first time only) → front camera → "Use photo / Retake".
 * The picked photo is remembered in FlowData.recentPhotos and handed to `onPick`.
 * Mount it to open; `onClose` fires when the user backs out.
 */
export function PhotoPicker({
  title,
  subtitle = 'Use photo with one person, face clearly visible and good light.',
  onPick,
  onClose,
  initialStage = 'sheet',
  recents,
}: {
  title: string;
  subtitle?: string;
  onPick: (src: string) => void;
  onClose: () => void;
  /** open straight on a later step (registry variants) */
  initialStage?: PickerStage;
  /** override the recent row (registry variants) */
  recents?: string[];
}) {
  const { data, update } = useFlow();
  const [stage, setStage] = useState<PickerStage>(initialStage);
  const [leaving, setLeaving] = useState(false);
  const recent = (recents ?? data.recentPhotos).slice(0, 8);

  const dismiss = (then: () => void) => {
    setLeaving(true);
    window.setTimeout(then, 240);
  };
  const pick = (src: string) => {
    update({ recentPhotos: [src, ...data.recentPhotos.filter((r) => r !== src)] });
    setStage('sheet');
    dismiss(() => onPick(src));
  };
  const openCamera = () => setStage(data.cameraAllowed ? 'camera' : 'camera-access');

  // swipe the sheet down to close
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const [dy, setDy] = useState(0);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    setDy(drag.current.dy);
  };
  const onUp = () => {
    const d = drag.current?.dy ?? 0;
    drag.current = null;
    setDy(0);
    if (d > 80) dismiss(onClose);
  };

  return (
    <>
      <div className={`pp ${leaving ? 'is-leaving' : ''}`}>
        <div className="pp__scrim" onClick={() => dismiss(onClose)} />
        <div
          className="pp__sheet"
          role="dialog"
          aria-label={title}
          style={dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined}
        >
          <div className="pp__grab" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <span className="pp__grabber" />
          </div>
          <div className="pp__text">
            <p className="pp__title">{title}</p>
            <p className="pp__sub">{subtitle}</p>
          </div>
          <div className={`pp__row ${recent.length ? 'has-recent' : ''}`}>
            <button className="pp__tile" onClick={openCamera}>
              <img src={`${P}icon-camera.svg`} alt="" width={24} height={24} />
              <span>Camera</span>
            </button>
            <button className="pp__tile" onClick={() => setStage('gallery')}>
              <img src={`${P}icon-gallery.svg`} alt="" width={24} height={24} />
              <span>Gallery</span>
            </button>
            {recent.map((src) => (
              <button key={src} className="pp__recent" onClick={() => pick(src)} aria-label="Recent photo">
                <img src={src} alt="" draggable={false} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {stage === 'gallery' && <IosGallery onPick={pick} onClose={() => setStage('sheet')} />}
      {stage === 'camera-access' && (
        <CameraAccessAlert
          onAllow={() => {
            update({ cameraAllowed: true });
            setStage('camera');
          }}
          onDeny={() => setStage('sheet')}
        />
      )}
      {(stage === 'camera' || stage === 'camera-confirm') && (
        <IosCamera initial={stage === 'camera-confirm' ? 'confirm' : 'live'} onUse={pick} onClose={() => setStage('sheet')} />
      )}
    </>
  );
}
