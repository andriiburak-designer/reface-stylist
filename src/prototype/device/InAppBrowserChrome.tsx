/**
 * Instagram in-app browser chrome as drawn in the Figma frames:
 * iOS status bar (54px) + URL bar (54px) on top, browser toolbar (90px incl. home indicator) at the bottom.
 * This is a mock of the host environment, not part of the product UI.
 */
import './chrome.css';

/** iOS status bar (time · island · levels), 54px. Reused by full-screen system mocks (camera). */
export function StatusBar({ className = '' }: { className?: string }) {
  return (
  <div className={`chrome-status ${className}`}>
    <span className="chrome-time">9:41</span>
    <span className="chrome-island" />
    <span className="chrome-levels">
      <svg width="19" height="12" viewBox="0 0 19 12" fill="#fff"><rect x="0" y="8" width="3.2" height="4" rx="1" /><rect x="5" y="5.5" width="3.2" height="6.5" rx="1" /><rect x="10" y="3" width="3.2" height="9" rx="1" /><rect x="15" y="0" width="3.2" height="12" rx="1" /></svg>
      <svg width="17" height="12" viewBox="0 0 17 12" fill="#fff"><path d="M8.5 2.6c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8.5.9 10.2 10.2 0 0 0 1.3 3.8L2.5 5a8.5 8.5 0 0 1 6-2.4Zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.2a6.9 6.9 0 0 0-9.6 0l1.2 1.2c1-.9 2.2-1.4 3.6-1.4Zm0 3.4c.5 0 1 .2 1.3.5L8.5 11.2 7.2 9.9c.3-.3.8-.5 1.3-.5Z" /></svg>
      <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.8" stroke="#fff" strokeOpacity=".35" /><rect x="2" y="2" width="20" height="9" rx="2.5" fill="#fff" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="#fff" fillOpacity=".4" /></svg>
    </span>
  </div>
  );
}

export function ChromeTop() {
  return (
    <div className="chrome-top" aria-hidden>
      <StatusBar />
      <div className="chrome-url">
        <svg className="chrome-close" width="20" height="20" viewBox="0 0 20 20" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M2 2l16 16M18 2 2 18" /></svg>
        <div className="chrome-url-center">
          <div className="chrome-host">
            <svg width="9" height="11" viewBox="0 0 9 11" fill="#fff"><rect x="0" y="4.5" width="9" height="6.5" rx="1.5" /><path d="M2 4.8V3.3a2.5 2.5 0 0 1 5 0v1.5" stroke="#fff" strokeWidth="1.4" fill="none" /></svg>
            web.reface.app
          </div>
          <div className="chrome-app">Instagram</div>
        </div>
        <svg className="chrome-more" width="18" height="4" viewBox="0 0 18 4" fill="#fff"><circle cx="2" cy="2" r="2" /><circle cx="9" cy="2" r="2" /><circle cx="16" cy="2" r="2" /></svg>
      </div>
    </div>
  );
}

export function ChromeBottom() {
  const c = '#f1f4f7';
  const dim = '#595b5e';
  return (
    <div className="chrome-bottom" aria-hidden>
      <div className="chrome-toolbar">
        <svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke={dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2 2 10l8 8" /></svg>
        <svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke={dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 2 8 8-8 8" /></svg>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round"><path d="M2 3.5h18L11.5 19l-2-7.5L2 3.5Z" /><path d="M9.5 11.5 20 3.5" /></svg>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round"><path d="M12 2.5A9.5 9.5 0 1 1 3.3 8.2" strokeDasharray="2.4 2.6" /><path d="M12 2.5A9.5 9.5 0 0 1 21.5 12" /><path d="m12 12 4-4" /></svg>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 11a7.5 7.5 0 1 0 2.4-5.5" /><path d="M6 1.5v4.5h4.5" /></svg>
      </div>
      <div className="chrome-home" />
    </div>
  );
}
