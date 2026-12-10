import { Suspense, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { FrozenFlow, type Transition } from './FlowContext';
import type { ScreenEntry } from './screens';

const DURATION = { none: 0, push: 480 } as const;
/** how long the staggered content entrance can take (then the class is dropped so later inserts don't animate) */
const ENTER_MS = 1400;
/** screens that share a layerKey are one mounted screen (e.g. carousel cards): moving between them doesn't remount or re-run the entrance */
const layerKey = (e: ScreenEntry) => e.layerKey ?? e.id;

interface Layer {
  entry: ScreenEntry;
  role: 'current' | 'leaving';
}

/**
 * Renders the current screen and, during a transition, the previous one on top of
 * each other so they can animate (Figma-style "Push": new screen slides in from the
 * right, the old one shifts left and dims). Transition comes from navigation state,
 * set by go(id, { transition }) / next({ transition }).
 */
export function ScreenStack({ entry }: { entry: ScreenEntry }) {
  const location = useLocation();
  // every navigation pushes unless it asks for 'none' (sidebar links, ← → keys included)
  const transition: Transition = (location.state as { transition?: Transition } | null)?.transition ?? 'push';
  // browser/flow "back" (POP) mirrors the direction
  const dir = useNavigationType() === 'POP' ? 'back' : 'fwd';
  const [layers, setLayers] = useState<Layer[]>([{ entry, role: 'current' }]);
  const [anim, setAnim] = useState<Transition>('none');
  const key = layerKey(entry);
  const [entering, setEntering] = useState(key);
  const prev = useRef(entry);

  // staggered content entrance for the screen that just opened
  useEffect(() => {
    setEntering(key);
    const t = window.setTimeout(() => setEntering(''), ENTER_MS + DURATION.push);
    return () => window.clearTimeout(t);
  }, [key]);

  useEffect(() => {
    if (prev.current.id === entry.id) return;
    const old = prev.current;
    prev.current = entry;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (transition === 'none' || reduce || layerKey(old) === layerKey(entry)) {
      setLayers([{ entry, role: 'current' }]);
      setAnim('none');
      return;
    }
    setLayers([
      { entry: old, role: 'leaving' },
      { entry, role: 'current' },
    ]);
    setAnim(transition);
    const t = window.setTimeout(() => {
      setLayers([{ entry, role: 'current' }]);
      setAnim('none');
    }, DURATION[transition]);
    return () => window.clearTimeout(t);
  }, [entry, transition]);

  return (
    <>
      {layers.map(({ entry: e, role }) => {
        const Screen = e.component;
        const content = (
          <Suspense fallback={<div className="app-loading" />}>
            <Screen {...e.props} />
          </Suspense>
        );
        return (
          <div
            key={layerKey(e)}
            className={`screen-layer is-${role} anim-${anim} dir-${dir} ${role === 'current' && entering === layerKey(e) ? 'is-entering' : ''}`}
            {...(role === 'leaving' ? { inert: '' } : {})}
          >
            {role === 'leaving' ? <FrozenFlow>{content}</FrozenFlow> : content}
          </div>
        );
      })}
    </>
  );
}
