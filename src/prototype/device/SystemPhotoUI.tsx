import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { StatusBar } from './InAppBrowserChrome';
import './system-photo.css';

/**
 * Mocks of the iOS system UI a photo upload goes through (Figma 441:15547, Section 9):
 * the native photo picker sheet, the camera permission alert, the front camera and the
 * capture confirmation. Like SystemAlert, they cover the whole device (#device-overlay).
 * These are host-OS mocks, not product UI.
 */

const P = `${import.meta.env.BASE_URL}assets/figma/picker/`;
const FN = `${import.meta.env.BASE_URL}assets/figma/funnel/`;

export type PhotoKind = 'portrait' | 'right' | 'left';
/** What the (mocked) photo check finds in a photo: a usable angle, or why it can't be used. */
export type PhotoVerdict = { ok: true; kind: PhotoKind } | { ok: false; reason: string; hint: string };

type GalleryPhoto = { src: string; flip?: boolean; pos?: string; verdict: PhotoVerdict };
const face = (kind: PhotoKind): PhotoVerdict => ({ ok: true, kind });
const HINTS: Record<string, string> = {
  'No face found': 'Pick a photo where we can see you.',
  '2+ people': 'Only you should be in the photo.',
  'Too dark': 'Try one taken in brighter light.',
  'Hat on': 'Pick one without a hat or sunglasses.',
  'Face hidden': 'Your face should be fully visible.',
};
const bad = (reason: string): PhotoVerdict => ({ ok: false, reason, hint: HINTS[reason] ?? 'Try another photo.' });

/**
 * The demo camera roll — the photos of the Figma gallery frame (441:15465), plus the user's
 * own selfies (picked on the web funnel) and right and left profile so every slot can be filled. `verdict` drives the mocked check.
 */
export const GALLERY: GalleryPhoto[] = [
  // the user's own selfies — the three picked on the web funnel (Figma 104:10882)
  { src: `${FN}u1.jpg`, verdict: face('portrait') },
  { src: `${FN}u2.jpg`, verdict: face('portrait') },
  { src: `${FN}u3.jpg`, verdict: face('left') },
  { src: `${P}g1.jpg`, verdict: bad('No face found') },
  { src: `${P}profile-right.jpg`, verdict: face('right') },
  { src: `${P}profile-left.jpg`, verdict: face('left') },
  { src: `${P}g2.jpg`, verdict: face('portrait') },
  { src: `${P}g3.jpg`, verdict: face('portrait') },
  { src: `${P}g4.jpg`, verdict: face('portrait') },
  { src: `${P}g5.jpg`, flip: true, verdict: face('portrait') },
  { src: `${P}g6.jpg`, pos: '50% 26%', verdict: bad('Hat on') },
  { src: `${P}g7.jpg`, verdict: bad('No face found') },
  { src: `${P}g8.jpg`, verdict: bad('No face found') },
  { src: `${P}g9.jpg`, verdict: bad('2+ people') },
  { src: `${P}g10.jpg`, verdict: bad('No face found') },
  { src: `${P}g11.jpg`, verdict: bad('No face found') },
  { src: `${P}g12.jpg`, verdict: bad('No face found') },
  { src: `${P}g13.jpg`, verdict: bad('Too dark') },
  { src: `${P}g14.jpg`, verdict: bad('Too dark') },
  { src: `${P}g15.jpg`, verdict: bad('No face found') },
  { src: `${P}g16.jpg`, verdict: bad('No face found') },
  { src: `${P}g17.jpg`, verdict: face('portrait') },
  { src: `${P}g18.jpg`, flip: true, verdict: bad('Face hidden') },
];

/** What the front camera "sees" — the user's own face. */
export const CAMERA_FEED = `${import.meta.env.BASE_URL}assets/figma/ana-portrait-hd.jpg`;

/** Mocked photo check: what the uploaded photo shows (camera shots are front-facing portraits). */
export function checkPhoto(src: string): PhotoVerdict {
  return GALLERY.find((g) => g.src === src)?.verdict ?? face('portrait');
}

function DeviceLayer({ children, className }: { children: ReactNode; className: string }) {
  const host = document.getElementById('device-overlay') ?? document.body;
  return createPortal(<div className={`sys-photo ${className}`}>{children}</div>, host);
}

const CloseGlyph = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M3 3l10 10M13 3 3 13" />
  </svg>
);

/* ── native photo picker (441:15453) ───────────────────────────── */
export function IosGallery({
  onPick,
  onClose,
  multiple,
  onPickMany,
}: {
  onPick?: (src: string) => void;
  onClose: () => void;
  /** multi-select: the most photos that can be picked; picks come back through onPickMany */
  multiple?: number;
  onPickMany?: (srcs: string[]) => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (src: string) =>
    setPicked((p) => (p.includes(src) ? p.filter((s) => s !== src) : multiple && p.length >= multiple ? p : [...p, src]));
  const close = (then: () => void) => {
    setLeaving(true);
    window.setTimeout(then, 260);
  };
  return (
    <DeviceLayer className={`sys-gallery ${leaving ? 'is-leaving' : ''}`}>
      <div className="sys-gallery__scrim" onClick={() => close(onClose)} />
      <div className="sys-gallery__sheet" role="dialog" aria-label="Photos">
        <div className="sys-gallery__head">
          <button className="sys-round" aria-label="Close" onClick={() => close(onClose)}>
            <CloseGlyph />
          </button>
          <div className="sys-seg" role="tablist">
            <span className="sys-seg__item is-active" role="tab" aria-selected>Photo</span>
            <span className="sys-seg__item" role="tab">Collections</span>
          </div>
          {multiple ? (
            <button
              className="sys-gallery__add"
              disabled={!picked.length}
              onClick={() => close(() => onPickMany?.(picked))}
            >
              Add{picked.length ? ` (${picked.length})` : ''}
            </button>
          ) : (
            <span className="sys-round is-ghost" aria-hidden />
          )}
        </div>
        <div className="sys-gallery__grid">
          {GALLERY.map((g) => {
            const n = picked.indexOf(g.src);
            return (
              <button
                key={g.src}
                className={`sys-gallery__cell ${n >= 0 ? 'is-picked' : ''}`}
                onClick={() => (multiple ? toggle(g.src) : close(() => onPick?.(g.src)))}
                aria-label="Photo"
                aria-pressed={multiple ? n >= 0 : undefined}
              >
                <img src={g.src} alt="" className={g.flip ? 'is-flipped' : ''} style={{ objectPosition: g.pos }} loading="lazy" draggable={false} />
                {multiple && <span className="sys-gallery__check">{n >= 0 ? n + 1 : ''}</span>}
              </button>
            );
          })}
        </div>
        <div className="sys-gallery__fade" aria-hidden />
        <button className="sys-round sys-gallery__filter" aria-label="Filter">
          <svg width="18" height="14" viewBox="0 0 18 14" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"><path d="M1 1.5h16M4 7h10M7 12.5h4" /></svg>
        </button>
        <button className="sys-round sys-gallery__search" aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"><circle cx="7.5" cy="7.5" r="5.8" /><path d="m12 12 4.5 4.5" /></svg>
        </button>
      </div>
    </DeviceLayer>
  );
}

/* ── camera permission alert (441:15762) ───────────────────────── */
export function CameraAccessAlert({ app = 'Reface', onAllow, onDeny }: { app?: string; onAllow: () => void; onDeny: () => void }) {
  return (
    <DeviceLayer className="sys-access">
      <div className="sys-access__box" role="alertdialog" aria-modal="true" aria-label={`Allow “${app}” to access your camera?`}>
        <span className="sys-access__icon" aria-hidden>
          <span className="sys-access__app">
            <svg width="38" height="26" viewBox="0 0 38 26" fill="#fff"><rect x="0" y="1" width="26" height="24" rx="6" /><path d="M28 9.5 36.2 4.6c.8-.5 1.8.1 1.8 1v14.8c0 .9-1 1.5-1.8 1L28 16.5Z" /></svg>
          </span>
          <span className="sys-access__badge">
            <svg width="15" height="17" viewBox="0 0 15 17" fill="#fff"><path d="M7.1 1.2c.6 0 1 .4 1 1V8h.6V3.1c0-.6.4-1 1-1s1 .4 1 1V9h.6V5c0-.6.4-1 1-1s1 .4 1 1v6.4c0 3.3-2.4 5.6-5.6 5.6-2.4 0-3.8-1.1-5-3.1L.6 10.3c-.3-.5-.1-1.1.4-1.4.5-.3 1.1-.2 1.4.3L4 11.3V3c0-.6.4-1 1-1s1 .4 1 1v5h.1V2.2c0-.6.4-1 1-1Z" /></svg>
          </span>
        </span>
        <div className="sys-access__text">
          <p className="sys-access__title">Allow “{app}” to access your camera?</p>
          <p className="sys-access__msg">{app} needs your camera to take photos for your hairstyle try-ons.</p>
        </div>
        <div className="sys-access__actions">
          <button onClick={onDeny}>Don’t Allow</button>
          <button onClick={onAllow}>Allow</button>
        </div>
      </div>
    </DeviceLayer>
  );
}

/* ── front camera (441:15730) + capture confirmation (441:15749) ── */
export function IosCamera({
  initial = 'live',
  onUse,
  onClose,
}: {
  initial?: 'live' | 'confirm';
  onUse: (src: string) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'live' | 'confirm'>(initial);
  const [flash, setFlash] = useState(0);
  const [full, setFull] = useState(false);
  const [mirror, setMirror] = useState(true);
  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setMode('confirm'), 260);
    return () => window.clearTimeout(t);
  }, [flash]);

  return (
    <DeviceLayer className={`sys-camera ${mode === 'confirm' ? 'is-confirm' : ''} ${full && mode === 'live' ? 'is-full' : ''}`}>
      <img className={`sys-camera__feed ${mirror ? 'is-mirrored' : ''}`} src={CAMERA_FEED} alt={mode === 'confirm' ? 'Captured photo' : 'Camera preview'} draggable={false} />
      {mode === 'live' ? (
        <>
          <div className="sys-camera__head">
            <StatusBar className="sys-camera__status" />
            <span className="sys-camera__flash" aria-label="Flash: auto">
              <svg width="20" height="22" viewBox="0 0 20 22" fill="#ffca39"><path d="M9.6.6 1.4 11.9c-.4.6 0 1.4.7 1.4h4.3l-1.6 7.6c-.2.9 1 1.4 1.5.6l8.1-11.3c.4-.6 0-1.4-.7-1.4H9.4L11.1 1.2C11.3.3 10.1-.2 9.6.6Z" /><text x="13" y="21" fontSize="8" fontWeight="700" fontFamily="-apple-system, system-ui, sans-serif" fill="#ffca39">A</text></svg>
            </span>
          </div>
          <button className="sys-cam-btn sys-camera__max" aria-label={full ? 'Fit preview' : 'Fill screen'} onClick={() => setFull((f) => !f)}>
            <img src={`${P}cam-maximize.svg`} alt="" width={24} height={24} />
          </button>
          <div className="sys-camera__controls">
            <button className="sys-cam-btn" aria-label="Close camera" onClick={onClose}>
              <CloseGlyph />
            </button>
            <button className="sys-camera__shutter" aria-label="Take photo" onClick={() => setFlash((n) => n + 1)}>
              <img src={`${P}cam-shutter.svg`} alt="" width={84} height={84} />
            </button>
            <button className="sys-cam-btn" aria-label="Switch camera" onClick={() => setMirror((m) => !m)}>
              <img src={`${P}cam-flip.svg`} alt="" width={24} height={24} />
            </button>
          </div>
          {flash > 0 && <span key={flash} className="sys-camera__blink" aria-hidden />}
        </>
      ) : (
        <>
          <StatusBar className="sys-camera__status is-solid" />
          <div className="sys-camera__confirm">
            <button className="sys-camera__retake" onClick={() => { setFlash(0); setMode('live'); }}>Retake</button>
            <button className="sys-camera__use" onClick={() => onUse(CAMERA_FEED)}>Use photo</button>
          </div>
        </>
      )}
      <span className="sys-home" aria-hidden />
    </DeviceLayer>
  );
}
