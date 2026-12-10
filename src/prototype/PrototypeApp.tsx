import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FlowProvider } from './FlowContext';
import { nextMainScreen, screens } from './screens';
import { ChromeBottom, ChromeTop } from './device/InAppBrowserChrome';
import './prototype.css';

const FIGMA_FILE = 'https://www.figma.com/design/LmiBy7iG20rVXuGngLHJ9Y/Web-App';
const DEVICE_W = 440;
const DEVICE_H = 956;

function useIsPhone() {
  const q = '(max-width: 520px)';
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const h = () => setM(mq.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);
  return m;
}

export function PrototypeApp() {
  const { screenId } = useParams();
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const [chrome, setChrome] = useState(() => localStorage.getItem('proto.chrome') !== 'off');
  const [sidebar, setSidebar] = useState(() => window.innerWidth > 860);
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const entry = screens.find((s) => s.id === screenId);

  useEffect(() => localStorage.setItem('proto.chrome', chrome ? 'on' : 'off'), [chrome]);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setScale(Math.min(1, (r.height - 48) / DEVICE_H, (r.width - 48) / DEVICE_W));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isPhone]);

  // keyboard: ← / → walk through the main flow
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable]')) return;
      const idx = screens.findIndex((s) => s.id === screenId);
      if (e.key === 'ArrowRight' && idx < screens.length - 1) navigate(`/s/${screens[idx + 1].id}`);
      if (e.key === 'ArrowLeft' && idx > 0) navigate(`/s/${screens[idx - 1].id}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screenId, navigate]);

  if (!entry) return <div style={{ padding: 24 }}>Unknown screen. <Link to="/">Restart</Link></div>;
  const Screen = entry.component;

  const viewport = (
    <div className="app-viewport" key={entry.id}>
      <Suspense fallback={<div className="app-loading" />}>
        <Screen {...entry.props} />
      </Suspense>
    </div>
  );

  if (isPhone) {
    return (
      <FlowProvider>
        <div className="phone-full">{viewport}</div>
      </FlowProvider>
    );
  }

  const groups = [...new Set(screens.map((s) => s.group))];
  return (
    <FlowProvider>
      <div className={`proto ${sidebar ? '' : 'proto--collapsed'}`}>
        <aside className="proto-sidebar">
          <div className="proto-brand">
            Reface Stylist <span>prototype</span>
          </div>
          <nav>
            {groups.map((g) => (
              <section key={g}>
                <h4>{g}</h4>
                {screens
                  .filter((s) => s.group === g)
                  .map((s) => (
                    <Link key={s.id} to={`/s/${s.id}`} className={`proto-link ${s.id === entry.id ? 'is-active' : ''} ${s.variant ? 'is-variant' : ''}`}>
                      {s.title}
                    </Link>
                  ))}
              </section>
            ))}
          </nav>
          <Link className="proto-ds-link" to="/design-system">Design system →</Link>
        </aside>

        <main className="proto-main">
          <header className="proto-toolbar">
            <button onClick={() => setSidebar((v) => !v)} title="Toggle screen list">☰</button>
            <span className="proto-title">
              {entry.title}
              <a href={`${FIGMA_FILE}?node-id=${entry.figma.replace(':', '-')}`} target="_blank" rel="noreferrer">
                Figma {entry.figma}
              </a>
            </span>
            <label className="proto-toggle">
              <input type="checkbox" checked={chrome} onChange={(e) => setChrome(e.target.checked)} /> Instagram browser
            </label>
            <button onClick={() => navigate('/s/welcome')}>Restart</button>
            {nextMainScreen(entry.id) && (
              <button onClick={() => navigate(`/s/${nextMainScreen(entry.id)}`)}>Next ›</button>
            )}
          </header>
          <div className="proto-stage" ref={stageRef}>
            <div className="device" style={{ width: DEVICE_W, height: DEVICE_H, transform: `scale(${scale})` }}>
              {chrome && <ChromeTop />}
              {viewport}
              {chrome && <ChromeBottom />}
            </div>
          </div>
        </main>
      </div>
    </FlowProvider>
  );
}
