import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

/**
 * Full-screen photo viewer. Covers the whole device (#device-overlay, browser chrome included).
 * Drag the photo up or down to dismiss it: the backdrop fades with the distance, a short drag
 * springs back. The close button and Escape close it too.
 */
export function ImageViewer({ src, alt = '', onClose }: { src: string; alt?: string; onClose: () => void }) {
  const [shown, setShown] = useState(false);
  const [leaving, setLeaving] = useState<0 | 1 | -1 | null>(null);
  const [dy, setDy] = useState(0);
  const drag = useRef<{ y: number; t: number; id: number } | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const r = requestAnimationFrame(() => setShown(true));
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close(0);
    window.addEventListener('keydown', k);
    return () => {
      cancelAnimationFrame(r);
      window.removeEventListener('keydown', k);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = (dir: 0 | 1 | -1) => {
    setLeaving(dir);
    window.setTimeout(() => closeRef.current(), 260);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { y: e.clientY, t: e.timeStamp, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) setDy(e.clientY - drag.current.y);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    const moved = e.clientY - d.y;
    const speed = Math.abs(moved) / Math.max(1, e.timeStamp - d.t);
    if (Math.abs(moved) > 110 || (Math.abs(moved) > 30 && speed > 0.6)) close(moved > 0 ? 1 : -1);
    else setDy(0);
  };

  const dragging = drag.current !== null;
  const fade = leaving !== null ? 0 : shown ? Math.max(0, 1 - Math.abs(dy) / 360) : 0;
  const y = leaving === 1 || leaving === -1 ? leaving * 900 : dy;
  const scale = leaving === 0 || !shown ? 0.94 : 1 - Math.min(0.12, Math.abs(dy) / 2000);

  const host = document.getElementById('device-overlay') ?? document.body;
  return createPortal(
    <div className="ds-viewer" role="dialog" aria-modal="true" aria-label={alt || 'Photo'}>
      <div className="ds-viewer__bg" style={{ opacity: fade }} />
      <div
        className={`ds-viewer__stage ${dragging ? 'is-dragging' : ''}`}
        style={{ transform: `translateY(${y}px) scale(${scale})`, opacity: leaving === 0 || !shown ? 0 : 1 }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <img className="ds-viewer__img" src={src} alt={alt} draggable={false} />
      </div>
      <button className="ds-viewer__close" aria-label="Close photo" style={{ opacity: fade }} onClick={() => close(0)}>
        <Icon name="close" size={20} strokeWidth={2} />
      </button>
    </div>,
    host,
  );
}

/**
 * An image that opens in the full-screen ImageViewer on tap. Renders the tappable image only, so it
 * drops into an existing photo frame (the frame keeps its own size, radius and overlay buttons).
 */
export function ZoomableImage({ src, alt = '', className, width, height }: {
  src: string;
  alt?: string;
  /** class of the <img> */
  className?: string;
  width?: number;
  height?: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="ds-zoomable" aria-label={`Open photo full screen${alt ? `: ${alt}` : ''}`} onClick={() => setOpen(true)}>
        <img className={className} src={src} alt={alt} width={width} height={height} draggable={false} />
      </button>
      {open && <ImageViewer src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}
