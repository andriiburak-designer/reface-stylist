import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { nextMainScreen, screens } from './screens';

/** Data the user enters along the flow. Screens read/write it via useFlow(). */
export interface FlowData {
  name: string;
  city: string;
  /** object URL of an uploaded photo, if the user picked one */
  photoUrl: string | null;
  /** hairstyle id -> rating */
  ratings: Record<string, 'like' | 'dislike' | undefined>;
  /** photos the user already picked in the app, newest first — fills the "recent" row of the photo sheet */
  recentPhotos: string[];
  /** the system camera permission was granted (asked once) */
  cameraAllowed: boolean;
  /** photos picked on the web funnel's upload step (3–6) */
  funnelPhotos: string[];
}

const defaultData: FlowData = { name: '', city: 'Kyiv, Ukraine', photoUrl: null, ratings: {}, recentPhotos: [], cameraAllowed: false, funnelPhotos: [] };

interface FlowApi {
  data: FlowData;
  update: (patch: Partial<FlowData>) => void;
  /** current screen id */
  current: string;
  /** go to a screen by id (see src/prototype/screens.tsx) */
  go: (id: string, opts?: NavOptions) => void;
  /** next screen in the main flow (screen.next or next registry entry) */
  next: (opts?: NavOptions) => void;
  back: () => void;
  /** 'frame' = desktop viewer with a phone mock; 'phone' = running full screen on a real device */
  mode: 'frame' | 'phone';
}

/** Screen transition, like Figma prototype transitions. Default: push (slide + blur + fade). */
export type Transition = 'none' | 'push';
export interface NavOptions {
  transition?: Transition;
}

const FlowCtx = createContext<FlowApi | null>(null);

export function FlowProvider({ children, mode }: { children: ReactNode; mode: 'frame' | 'phone' }) {
  const [data, setData] = useState<FlowData>(defaultData);
  const navigate = useNavigate();
  const { screenId = screens[0].id } = useParams();

  const go = useCallback(
    (id: string, opts?: NavOptions) => navigate(`/s/${id}`, { state: { transition: opts?.transition ?? 'push' } }),
    [navigate],
  );
  const update = useCallback((patch: Partial<FlowData>) => setData((d) => ({ ...d, ...patch })), []);
  const next = useCallback(
    (opts?: NavOptions) => {
      const target = nextMainScreen(screenId);
      if (target) go(target, opts);
    },
    [screenId, go],
  );
  const back = useCallback(() => navigate(-1), [navigate]);

  const api = useMemo(() => ({ data, update, current: screenId, go, next, back, mode }), [data, update, screenId, go, next, back, mode]);
  return <FlowCtx.Provider value={api}>{children}</FlowCtx.Provider>;
}

const noop = () => {};
/** Wraps a screen that is animating out: it can still read data but can no longer navigate. */
export function FrozenFlow({ children }: { children: ReactNode }) {
  const ctx = useContext(FlowCtx);
  const frozen = useMemo(() => (ctx ? { ...ctx, go: noop, next: noop, back: noop } : null), [ctx]);
  return <FlowCtx.Provider value={frozen}>{children}</FlowCtx.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowCtx);
  if (!ctx) throw new Error('useFlow must be used inside <FlowProvider>');
  return ctx;
}
