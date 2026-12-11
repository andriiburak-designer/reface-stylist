import { useRef, useState, type PointerEvent } from 'react';
import { useFlow } from '../../prototype/FlowContext';
import { CameraAccessAlert, GALLERY, IosCamera, IosGallery } from '../../prototype/device/SystemPhotoUI';
import './photo-picker.css';

const P = `${import.meta.env.BASE_URL}assets/figma/picker/`;

export type PickerStage = 'sheet' | 'gallery' | 'camera-access' | 'camera' | 'camera-confirm';

/** Recent row shown in the Figma "if used" frame (441:15372) — for the registry variant. */
export const DEMO_RECENTS = [GALLERY[4].src, GALLERY[3].src, GALLERY[6].src, GALLERY[5].src];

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
  // photos picked in the app first, then the ones uploaded on the web funnel
  const recent = (recents ?? [...new Set([...data.recentPhotos, ...data.funnelPhotos])]).slice(0, 8);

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

  // swipe the sheet down to close: drag anywhere on it (a sideways drag still scrolls the recent row)
  const drag = useRef<{ x: number; y: number; t: number; dy: number; axis?: 'y' | 'x'; id: number } | null>(null);
  const moved = useRef(false);
  const [dy, setDy] = useState(0);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, dy: 0, id: e.pointerId };
    moved.current = false;
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const mx = e.clientX - d.x;
    const my = e.clientY - d.y;
    if (!d.axis) {
      if (Math.hypot(mx, my) < 6) return;
      d.axis = Math.abs(my) > Math.abs(mx) && my > 0 ? 'y' : 'x';
      if (d.axis === 'y') e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.axis !== 'y') return;
    moved.current = true;
    // rubber-band a little when pulled up
    d.dy = my >= 0 ? my : -Math.sqrt(-my) * 2;
    setDy(d.dy);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.axis !== 'y') return;
    const speed = d.dy / Math.max(1, e.timeStamp - d.t); // px/ms, whole gesture
    setDy(0);
    if (d.dy > 110 || (d.dy > 40 && speed > 0.5)) dismiss(onClose);
  };
  const sheetStyle = dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined;
  const scrimStyle = dy > 0 ? { opacity: Math.max(0.2, 1 - dy / 360), transition: 'none' } : undefined;

  return (
    <>
      <div className={`pp ${leaving ? 'is-leaving' : ''}`}>
        <div className="pp__scrim" style={scrimStyle} onClick={() => dismiss(onClose)} />
        <div
          className="pp__sheet"
          role="dialog"
          aria-label={title}
          style={sheetStyle}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClickCapture={(e) => {
            // a drag that ends over a tile is not a tap
            if (moved.current) {
              e.stopPropagation();
              e.preventDefault();
              moved.current = false;
            }
          }}
          onDragStart={(e) => e.preventDefault()}
        >
          <div className="pp__grab">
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

/**
 * Blocking "checking your photo" state shown right after a photo is picked: the screen dims,
 * the photo sits in the middle under a scan line, and nothing else can be tapped until
 * the (mocked) check answers.
 */
export function PhotoChecking({ src, label = 'Checking your photo…' }: { src: string; label?: string }) {
  return (
    <div className="pp-check" role="status" aria-live="polite" aria-label={label}>
      <div className="pp-check__photo">
        <img src={src} alt="" />
        <span className="pp-check__scan" aria-hidden />
      </div>
      <div className="pp-check__label">
        <span className="pp-check__spinner" aria-hidden />
        {label}
      </div>
    </div>
  );
}

/** Small badge used on a photo that the check turned down. */
export function RejectBadge() {
  return (
    <span className="pp-reject-badge" aria-hidden>
      !
    </span>
  );
}
