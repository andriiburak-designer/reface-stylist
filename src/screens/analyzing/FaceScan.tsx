import { useMemo, type CSSProperties } from 'react';
import { IMG_H, IMG_W, OVERVIEW_PTS, ZONES, cameraFor, delaunayEdges } from './faceScanModel';

/** where the sharp zone starts fading into the blur, in % of the (enlarged) ellipse */
const FEATHER_FROM = 45;

export interface FaceScanProps {
  src: string;
  /** zone being (or last) scanned — index into ZONES; null before the first zone */
  zone: number | null;
  /** camera is zoomed into `zone` (focus: rest blurred + darkened) */
  focused: boolean;
  /** brackets + sweeping light band visible (camera has settled on the zone) */
  scanning: boolean;
  /** sparse landmark dots on the full portrait */
  dots: boolean;
  /** prefers-reduced-motion: no camera moves, no sweep */
  reduced: boolean;
  /** camera transition duration (ms) for the current move */
  moveMs: number;
}

const MESHES = ZONES.map((z) => delaunayEdges(z.pts));

/**
 * Live "face scan" photo: a 3:4 stage (image + blurred/dimmed copy + SVG landmark mesh)
 * moved by a GPU transform inside the fixed photo frame (FRAME_W × FRAME_H); brackets and the scan band
 * live in an un-transformed overlay so their hairlines stay crisp.
 */
export function FaceScan({ src, zone, focused, scanning, dots, reduced, moveMs }: FaceScanProps) {
  const z = zone === null ? null : ZONES[zone];
  const cam = z ? cameraFor(z, !reduced) : null; // zoomed camera for this zone (identity when reduced)

  // Hole in the dim layer, in stage % — kept on the last zone while fading out.
  const dimMask = useMemo(() => {
    if (!z) return undefined;
    const [x0, y0, x1, y1] = z.box;
    const cx = ((x0 + x1) / 2 / IMG_W) * 100;
    const cy = ((y0 + y1) / 2 / IMG_H) * 100;
    // ellipse a bit larger than the box, never thinner than ~eyebrow-to-cheek height
    const rx = (((x1 - x0) / 2) * 1.3 / IMG_W) * 100;
    const ry = (Math.max(((y1 - y0) / 2) * 1.7, 110) / IMG_H) * 100;
    // feathered edge: many stops along a smoothstep curve (a 2-stop linear ramp shows a visible ring)
    const stops = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      const a = t * t * (3 - 2 * t);
      return `rgba(0,0,0,${a.toFixed(3)}) ${(FEATHER_FROM + t * (100 - FEATHER_FROM)).toFixed(1)}%`;
    }).join(', ');
    const g = `radial-gradient(ellipse ${rx * 1.15}% ${ry * 1.15}% at ${cx}% ${cy}%, ${stops})`;
    return { WebkitMaskImage: g, maskImage: g } as CSSProperties;
  }, [z]);

  const stageStyle: CSSProperties = {
    transform: cam && focused && !reduced ? `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})` : 'none',
    transitionDuration: `${moveMs}ms`,
  };

  return (
    <div className={`scan${focused ? ' is-focused' : ''}${scanning ? ' is-scanning' : ''}`}>
      <div className="scan__stage" style={stageStyle}>
        <img className="scan__img" src={src} alt="Your photo" draggable={false} />
        <div className="scan__dim" style={dimMask} aria-hidden>
          <img className="scan__img scan__img--blur" src={src} alt="" draggable={false} />
        </div>
        <svg className="scan__svg" viewBox={`0 0 ${IMG_W} ${IMG_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <g className={`scan__overview${dots && !focused ? ' is-on' : ''}`}>
            {OVERVIEW_PTS.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={2.6} style={{ animationDelay: `${i * 40}ms` }} />
            ))}
          </g>
          {ZONES.map((zz, zi) => (
            <g key={zz.id} className={`scan__mesh${focused && zone === zi ? ' is-on' : ''}`}>
              {MESHES[zi].map(([a, b]) => (
                <line key={`${a}-${b}`} x1={zz.pts[a][0]} y1={zz.pts[a][1]} x2={zz.pts[b][0]} y2={zz.pts[b][1]} />
              ))}
              {zz.pts.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={1.4} />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <div className="scan__vignette" aria-hidden />
      {cam && (
        <div
          className={`scan__box${reduced ? ' is-static' : ''}`}
          style={{ left: cam.rect.x, top: cam.rect.y, width: cam.rect.w, height: cam.rect.h }}
          aria-hidden
        >
          <i className="scan__corner scan__corner--tl" />
          <i className="scan__corner scan__corner--tr" />
          <i className="scan__corner scan__corner--bl" />
          <i className="scan__corner scan__corner--br" />
          <div className="scan__sweep" />
        </div>
      )}
    </div>
  );
}
