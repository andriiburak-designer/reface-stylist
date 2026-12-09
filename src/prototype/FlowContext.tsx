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
}

const defaultData: FlowData = { name: '', city: 'Kyiv, Ukraine', photoUrl: null, ratings: {} };

interface FlowApi {
  data: FlowData;
  update: (patch: Partial<FlowData>) => void;
  /** current screen id */
  current: string;
  /** go to a screen by id (see src/prototype/screens.tsx) */
  go: (id: string) => void;
  /** next screen in the main flow (screen.next or next registry entry) */
  next: () => void;
  back: () => void;
}

const FlowCtx = createContext<FlowApi | null>(null);

export function FlowProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<FlowData>(defaultData);
  const navigate = useNavigate();
  const { screenId = screens[0].id } = useParams();

  const go = useCallback((id: string) => navigate(`/s/${id}`), [navigate]);
  const update = useCallback((patch: Partial<FlowData>) => setData((d) => ({ ...d, ...patch })), []);
  const next = useCallback(() => {
    const target = nextMainScreen(screenId);
    if (target) go(target);
  }, [screenId, go]);
  const back = useCallback(() => navigate(-1), [navigate]);

  const api = useMemo(() => ({ data, update, current: screenId, go, next, back }), [data, update, screenId, go, next, back]);
  return <FlowCtx.Provider value={api}>{children}</FlowCtx.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowCtx);
  if (!ctx) throw new Error('useFlow must be used inside <FlowProvider>');
  return ctx;
}
