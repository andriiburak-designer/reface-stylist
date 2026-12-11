import { useEffect, useRef, useState } from 'react';
import {
  Screen,
  Text,
  Em,
  SpecSheet,
  SectionHeader,
  Entry,
  EntryList,
  CheckItem,
  PullQuote,
  NextButton,
  GlassButton,
  Icon,
  Fab,
  ZoomableImage,
} from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import type { ReportCopy, ReportItem } from './content';
import './analysis.css';

/** scroll distance after which the Summarize FAB shows up */
const FAB_SCROLL_PX = 80;

export type ReportVariant = 'full' | 'summary';

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

/** Chevron down (not in the DS icon set) — 24px grid, currentColor. */
function ChevronDown() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CheckList({ heading, items, kind, compact }: { heading: string; items: ReportItem[]; kind: 'check' | 'cross'; compact: boolean }) {
  return (
    <section className="ana-section">
      <SectionHeader>{heading}</SectionHeader>
      <div className={`ana-checklist ${compact ? 'is-compact' : ''}`}>
        {items.map((it) => (
          <CheckItem key={it.title} kind={kind} title={it.title}>
            {compact ? undefined : it.body}
          </CheckItem>
        ))}
      </div>
    </section>
  );
}

/**
 * Editorial analysis report ("fashion magazine" page) shared by the face, hair
 * and length & condition screens. Opens with the full text; the "Summarize" FAB
 * (above the bottom buttons) switches to the short version, whose "Show full
 * analysis" button switches back. `variant="summary"` opens in the short version
 * (reference frames).
 */
export function AnalysisReport({ copy, variant = 'full' }: { copy: ReportCopy; variant?: ReportVariant }) {
  const { next, back } = useFlow();
  const [isSummary, setSummary] = useState(variant === 'summary');
  const scroller = useRef<HTMLDivElement>(null);
  // the Summarize FAB appears once the reader scrolls into the text
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const el = scroller.current?.closest('.ds-screen')?.querySelector('.ds-screen__scroll');
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > FAB_SCROLL_PX);
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);
  const switchTo = (summary: boolean) => {
    setSummary(summary);
    // jump back to the top of the article, like a page swap
    const el = scroller.current?.closest('.ds-screen')?.querySelector('.ds-screen__scroll');
    el?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const text = isSummary ? copy.summary : copy.full;

  return (
    <Screen
      className={`ana ana--${copy.scale}`}
      footer={
        <>
          {copy.hasBack && <GlassButton onClick={back} />}
          <NextButton title={copy.nextTitle} onClick={() => next()} />
        </>
      }
      overlay={
        <Fab icon="sparkle" hidden={isSummary || !scrolled} onClick={() => switchTo(true)}>
          Summarize
        </Fab>
      }
    >
      <div className="ana-photo" ref={scroller}>
        <ZoomableImage className="ana-photo__img" src={asset(copy.photo)} alt={copy.photoAlt} width={256} height={343} />
        <a className="ana-photo__download" href={asset(copy.photo)} download={copy.photo} aria-label="Download image">
          <Icon name="download" size={24} strokeWidth={2} />
        </a>
      </div>

      <article className={`ana-article ${isSummary ? 'is-summary' : ''}`}>
        <header className="ana-header">
          <div className="ana-masthead">
            <div className="ds-kicker">
              <span className="ds-text ds-text--eyebrow">{copy.number}</span>
              <span className="ds-kicker__rule" />
              {isSummary && <span className="ds-text ds-text--eyebrow">{copy.summary.kicker}</span>}
            </div>
            <Text as="h1" variant="display-serif" className="ana-title">
              {copy.title.map(([part, italic], i) => (italic ? <Em key={i}>{part}</Em> : <span key={i}>{part}</span>))}
            </Text>
            <Text variant={copy.scale === 'lg' ? 'lead-alt' : 'lead'}>{text.intro}</Text>
          </div>
          <SpecSheet rows={copy.spec} />
        </header>

        <PullQuote caption={copy.pullQuoteCaption}>{text.pullQuote}</PullQuote>

        {!isSummary && (
          <section className="ana-section">
            <SectionHeader>{copy.entriesHeading}</SectionHeader>
            <EntryList>
              {copy.entries.map((e) => (
                <Entry key={e.title} eyebrow={e.eyebrow} title={e.title} size={copy.scale}>
                  {e.body}
                </Entry>
              ))}
            </EntryList>
          </section>
        )}

        <CheckList heading={copy.recommendHeading} items={copy.recommend} kind="check" compact={isSummary} />
        {copy.avoid && copy.avoidHeading && (
          <CheckList heading={copy.avoidHeading} items={copy.avoid} kind="cross" compact={isSummary} />
        )}

        {isSummary && (
          <button className="ds-btn ds-btn--secondary ds-btn--block ana-show-full" onClick={() => switchTo(false)}>
            <span>{copy.summary.showFull}</span>
            <ChevronDown />
          </button>
        )}
      </article>
    </Screen>
  );
}
