import { createPortal } from 'react-dom';
import './system-alert.css';

/**
 * iOS system alert (e.g. the location permission prompt). In the desktop viewer it is
 * portalled over the whole device (#device-overlay), chrome included; elsewhere over the page.
 */
export function SystemAlert({
  title,
  message,
  actions,
}: {
  title: string;
  message?: string;
  actions: { label: string; onPress: () => void; bold?: boolean }[];
}) {
  const host = document.getElementById('device-overlay') ?? document.body;
  return createPortal(
    <div className="sys-alert" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="sys-alert__box">
        <div className="sys-alert__text">
          <p className="sys-alert__title">{title}</p>
          {message && <p className="sys-alert__msg">{message}</p>}
        </div>
        <div className={`sys-alert__actions ${actions.length > 2 ? 'is-stacked' : ''}`}>
          {actions.map((a) => (
            <button key={a.label} type="button" className={a.bold ? 'is-bold' : ''} onClick={a.onPress}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>,
    host,
  );
}
