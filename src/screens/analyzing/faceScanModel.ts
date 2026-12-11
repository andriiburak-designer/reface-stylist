/**
 * Face-scan geometry for the Analyzing screen.
 *
 * Coordinates are in "image units" of a 720×960 (3:4) portrait — the default asset
 * public/assets/figma/ana-portrait-hd.jpg (first frame of the reference video).
 * Any centred head-and-shoulders portrait roughly fits the same fractions, so an
 * uploaded photo (data.photoUrl) reuses them.
 */

export const IMG_W = 720;
export const IMG_H = 960;

/** Visible photo frame (Figma 395:12879 is 289×374) — scaled down a little so the screen has more
 * air under the browser bars. The zoom happens inside it. Keep in sync with .scan in analyzing.css. */
export const FRAME_SCALE = 0.84;
export const FRAME_W = 289.234 * FRAME_SCALE;
export const FRAME_H = 374.412 * FRAME_SCALE;
/** The 3:4 image is laid out at frame width (object-fit: cover) → taller than the frame. */
export const STAGE_H = (FRAME_W * IMG_H) / IMG_W;
/** Stage overflow above (and below) the frame. */
const STAGE_OFF = (STAGE_H - FRAME_H) / 2;

export type Pt = [number, number];

export interface Zone {
  id: 'hair' | 'eyes' | 'nose' | 'chin';
  /** [x0, y0, x1, y1] in image units — framed by the corner brackets */
  box: [number, number, number, number];
  /** camera zoom while this zone is scanned */
  scale: number;
  /** landmark dots; the mesh is their Delaunay triangulation */
  pts: Pt[];
}

/** Calibrated on ana-portrait-hd.jpg (eyes ≈ y370, nose tip ≈ y480, mouth ≈ y525, chin ≈ y635). */
export const ZONES: Zone[] = [
  {
    id: 'hair',
    box: [165, 70, 565, 330],
    scale: 1.45,
    pts: [
      [360, 75], [290, 90], [430, 90], [230, 130], [500, 135], [195, 200], [540, 210], [180, 290], [555, 300],
      [240, 195], [300, 180], [360, 178], [420, 180], [480, 195], [300, 250], [360, 245], [420, 250],
      [250, 310], [310, 318], [360, 312], [410, 318], [470, 312],
    ],
  },
  {
    id: 'eyes',
    box: [220, 312, 510, 410],
    scale: 2.1,
    pts: [
      [245, 350], [260, 370], [285, 360], [310, 372], [285, 382], [255, 322], [300, 318], [340, 330],
      [415, 330], [455, 318], [500, 325], [420, 372], [445, 360], [470, 370], [445, 382], [485, 352],
      [365, 350], [228, 395], [505, 395], [365, 400],
    ],
  },
  {
    id: 'nose',
    box: [290, 330, 440, 498],
    scale: 2.3,
    pts: [
      [365, 345], [345, 380], [385, 380], [340, 420], [390, 420], [335, 455], [395, 455],
      [318, 470], [412, 470], [345, 480], [365, 485], [385, 480], [365, 450], [325, 345], [405, 345],
    ],
  },
  {
    id: 'chin',
    box: [220, 495, 515, 650],
    scale: 2.0,
    pts: [
      [310, 522], [340, 515], [365, 518], [390, 515], [420, 522], [340, 532], [365, 535], [390, 532],
      [240, 500], [495, 500], [250, 560], [485, 560], [285, 605], [450, 605], [330, 630], [400, 630],
      [365, 636], [365, 590],
    ],
  },
];

/** Sparse full-face dots shown on the un-zoomed portrait (the video's first beat). */
export const OVERVIEW_PTS: Pt[] = [
  [360, 178], [240, 195], [480, 195], [195, 290], [530, 300], [285, 370], [445, 370], [365, 400],
  [365, 485], [318, 470], [412, 470], [310, 522], [420, 522], [365, 535], [215, 440], [515, 440],
  [250, 560], [485, 560], [300, 615], [430, 615], [365, 636],
];

/** Camera transform (stage px, transform-origin 0 0) + the zone box as seen in the frame. */
export interface Camera {
  tx: number;
  ty: number;
  s: number;
  /** zone box in frame px (for the brackets / scan band overlay) */
  rect: { x: number; y: number; w: number; h: number };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function cameraFor(zone: Zone, zoom: boolean): Camera {
  const k = FRAME_W / IMG_W; // image units → stage px
  const [x0, y0, x1, y1] = zone.box;
  const s = zoom ? zone.scale : 1;
  let tx = 0;
  let ty = 0;
  if (zoom) {
    const cu = ((x0 + x1) / 2) * k;
    const cv = ((y0 + y1) / 2) * k;
    // centre the zone, but never reveal the stage edges inside the frame
    tx = clamp(FRAME_W / 2 - s * cu, FRAME_W * (1 - s), 0);
    ty = clamp(STAGE_H / 2 - s * cv, STAGE_H - STAGE_OFF - s * STAGE_H, STAGE_OFF);
  }
  const rect = {
    x: tx + s * x0 * k,
    y: -STAGE_OFF + ty + s * y0 * k,
    w: s * (x1 - x0) * k,
    h: s * (y1 - y0) * k,
  };
  // keep the brackets inside the frame
  const inset = 8;
  const rx0 = Math.max(inset, rect.x);
  const ry0 = Math.max(inset, rect.y);
  const rx1 = Math.min(FRAME_W - inset, rect.x + rect.w);
  const ry1 = Math.min(FRAME_H - inset, rect.y + rect.h);
  return { tx, ty, s, rect: { x: rx0, y: ry0, w: rx1 - rx0, h: ry1 - ry0 } };
}

/** Bowyer–Watson Delaunay triangulation → unique edges (index pairs). Tiny point sets only. */
export function delaunayEdges(pts: Pt[]): [number, number][] {
  type Tri = [number, number, number];
  const P: Pt[] = [...pts, [-1e4, -1e4], [1e4, -1e4], [0, 1e4]];
  const n = pts.length;
  let tris: Tri[] = [[n, n + 1, n + 2]];
  const inCircle = ([a, b, c]: Tri, [px, py]: Pt) => {
    const [ax, ay] = P[a], [bx, by] = P[b], [cx, cy] = P[c];
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
    const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
    return (px - ux) ** 2 + (py - uy) ** 2 < (ax - ux) ** 2 + (ay - uy) ** 2;
  };
  for (let i = 0; i < n; i++) {
    const bad = tris.filter((t) => inCircle(t, P[i]));
    const edges = new Map<string, [number, number]>();
    for (const t of bad) {
      for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as [number, number][]) {
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (edges.has(key)) edges.delete(key);
        else edges.set(key, [a, b]);
      }
    }
    tris = tris.filter((t) => !bad.includes(t));
    for (const [a, b] of edges.values()) tris.push([a, b, i]);
  }
  const out = new Map<string, [number, number]>();
  for (const t of tris) {
    if (t.some((v) => v >= n)) continue;
    for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as [number, number][]) {
      out.set(a < b ? `${a}-${b}` : `${b}-${a}`, a < b ? [a, b] : [b, a]);
    }
  }
  return [...out.values()];
}
