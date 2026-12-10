import { useCallback, useState } from 'react';
import { BottomSheet, Em, GlassButton, Icon, Screen, Text, Toast, type IconName } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { asset, COUNTDOWN } from './shared';
import './wrap.css';

const TAGS = ['Oval face', 'Wavy 2B', 'Fine hair', 'Ash blonde'];
const LOOK_BOOK = ['s8-card-result.jpg', 's8-thumb-face-analysis.jpg', 's8-card-hair.jpg', 's8-thumb-3.jpg', 's8-thumb-5.jpg'];
const OUTFITS = ['s8-look-1.jpg', 's8-look-2.jpg', 's8-look-3.jpg', 's8-look-1.jpg', 's8-look-1.jpg'];
const ACTIONS: { icon: IconName; label: string; danger?: boolean }[] = [
  { icon: 'pencil', label: 'Rename' },
  { icon: 'share', label: 'Share report' },
  { icon: 'download', label: 'Export PDF' },
  { icon: 'refresh', label: 'Generate more looks' },
  { icon: 'trash', label: 'Delete report', danger: true },
];

/** AI profile — redesign (Figma 419:14201); the report's "…" opens the actions sheet (419:14304). */
export default function Profile({ menuOpen = false }: { menuOpen?: boolean }) {
  const { back, go } = useFlow();
  const [menu, setMenu] = useState(menuOpen);
  const [toast, setToast] = useState<{ n: number; title: string }>({ n: 0, title: '' });
  const close = useCallback(() => setMenu(false), []);
  const act = (label: string) => {
    setMenu(false);
    if (label === 'Generate more looks') return go('more-styles');
    const title = { Rename: 'Renamed', 'Share report': 'Link copied', 'Export PDF': 'Download started', 'Delete report': 'Report deleted' }[label] ?? label;
    setToast((t) => ({ n: t.n + 1, title }));
  };

  return (
    <Screen
      className="wrp wrp--profile"
      overlay={
        <>
          <Toast open={toast.n > 0} id={toast.n} title={toast.title} onClose={() => setToast((t) => ({ ...t, n: 0 }))} />
          <BottomSheet open={menu} onClose={close}>
            <div className="wrp-menu">
              <div className="wrp-menu__head">
                <img src={asset('s8-sr-thumb-2.jpg')} alt="" />
                <div>
                  <span className="ds-text ds-text--card-title">Look Book</span>
                  <span className="ds-text ds-text--caption ds-tone--placeholder">Nov 18, 2026</span>
                </div>
              </div>
              {ACTIONS.map((a) => (
                <button key={a.label} className={`wrp-menu__row ${a.danger ? 'is-danger' : ''}`} onClick={() => act(a.label)}>
                  <Icon name={a.icon} size={22} />
                  <span className="ds-text ds-text--body">{a.label}</span>
                </button>
              ))}
            </div>
          </BottomSheet>
        </>
      }
    >
      <header className="wrp-nav">
        <GlassButton size={44} onClick={back} />
        <span className="ds-text ds-text--card-title">AI profile</span>
        <span className="wrp-nav__spacer" />
      </header>

      <div className="wrp-avatar">
        <span className="wrp-avatar__photo">
          <img src={asset('s8-avatar.png')} alt="Your AI avatar" />
          <button className="wrp-avatar__edit" aria-label="Edit avatar" onClick={() => go('photo')}>
            <Icon name="pencil" size={18} strokeWidth={2} />
          </button>
        </span>
        <button className="wrp-avatar__new" onClick={() => go('photo')}>
          <span className="wrp-avatar__plus">
            <Icon name="plus" size={28} strokeWidth={2} />
          </span>
          <span className="ds-text ds-text--meta ds-tone--tertiary">New avatar</span>
        </button>
      </div>

      <div className="wrp-text">
        <Text as="h1" variant="title-xl" align="center">
          This is your <Em>AI Avatar</Em>
        </Text>
        <div className="wrp-tags">
          {TAGS.map((t) => (
            <span key={t} className="wrp-tag">
              {t}
            </span>
          ))}
        </div>
      </div>

      <section className="wrp-reports">
        <div className="ds-section-head">
          <span className="ds-text ds-text--section-head">Your reports</span>
        </div>

        <article className="wrp-report">
          <header className="wrp-report__head">
            <div>
              <span className="ds-text ds-text--card-title">Look Book</span>
              <span className="ds-text ds-text--caption ds-tone--placeholder">Nov 18, 2026</span>
            </div>
            <button className="wrp-report__more" aria-label="Report actions" onClick={() => setMenu(true)}>
              <Icon name="more" size={18} />
            </button>
          </header>
          <div className="wrp-report__thumbs">
            {LOOK_BOOK.map((img, i) => (
              <img key={i} src={asset(img)} alt="" />
            ))}
          </div>
          <span className="wrp-badge">
            <Icon name="thumb-up" size={14} strokeWidth={2} />
            Top match: Soft curtain-bang bob
          </span>
        </article>

        <article className="wrp-report is-locked">
          <header className="wrp-report__head">
            <div>
              <span className="ds-text ds-text--card-title">Outfit guide</span>
              <span className="ds-text ds-text--caption ds-tone--placeholder">Ready soon</span>
            </div>
          </header>
          <div className="wrp-report__thumbs">
            {OUTFITS.map((img, i) => (
              <img key={i} src={asset(img)} alt="" />
            ))}
            <span className="wrp-report__timer">
              <span className="wrp-report__timer-label">
                <Icon name="lock" size={12} strokeWidth={2} /> Unlocks in
              </span>
              <span className="wrp-report__timer-row">
                {COUNTDOWN.map((u, i) => (
                  <span key={u.unit}>
                    {i > 0 && <i>:</i>}
                    <b>{u.value}</b>
                    <small>{u.short}</small>
                  </span>
                ))}
              </span>
            </span>
          </div>
          <span className="wrp-badge">
            <Icon name="sparkle" size={14} />
            Free for you · We’ll notify you
          </span>
        </article>
      </section>
    </Screen>
  );
}
