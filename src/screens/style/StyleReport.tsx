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
  Swatch,
  SwatchRow,
  ShadeItem,
  ZoomableImage,
} from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import type { StyleReportCopy, StyleSection } from './content';
import '../analysis/analysis.css';
import './style.css';

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/figma/${name}`;

function Section({ s }: { s: StyleSection }) {
  if (s.kind === 'quote') return <PullQuote caption={s.caption}>{s.text}</PullQuote>;
  return (
    <section className="ana-section">
      <SectionHeader>{s.heading}</SectionHeader>
      {s.kind !== 'checks' && s.intro && <Text variant="body" tone="body" className="sty-section-intro">{s.intro}</Text>}
      {s.kind === 'entries' && (
        <>
          <EntryList>
            {s.items.map((e) => (
              <Entry
                key={e.title}
                eyebrow={e.eyebrow}
                size="md"
                title={
                  e.swatch ? (
                    <span className="sty-swatch-title">
                      <Swatch color={e.swatch} size={32} />
                      {e.title}
                    </span>
                  ) : (
                    e.title
                  )
                }
              >
                {e.swatches ? (
                  <>
                    <SwatchRow swatches={e.swatches} />
                    <span className="sty-entry-body">{e.body}</span>
                  </>
                ) : (
                  e.body
                )}
              </Entry>
            ))}
          </EntryList>
          {s.footnote && <Text variant="body" tone="secondary" className="sty-footnote">{s.footnote}</Text>}
        </>
      )}
      {s.kind === 'shades' && (
        <div className="ana-checklist">
          {s.items.map((it) => (
            <ShadeItem key={it.name} color={it.color} name={it.name} meta={it.bestFor && `Best for: ${it.bestFor}`}>
              {it.body}
            </ShadeItem>
          ))}
        </div>
      )}
      {s.kind === 'checks' && (
        <div className="ana-checklist">
          {s.items.map((it) => (
            <CheckItem key={it.title} kind={s.icon} title={it.title}>
              {it.body}
            </CheckItem>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Color & makeup reports (Figma Section 8: 419:14376 color, 419:14544 hair color,
 * 419:14624 makeup, 419:14745 makeup tips) in the editorial analysis-report format:
 * hero card → N° kicker, serif title, lead, spec sheet → pull quote → sections.
 */
export function StyleReport({ copy }: { copy: StyleReportCopy }) {
  const { next, back } = useFlow();
  return (
    <Screen
      className="ana ana--md sty"
      footer={
        <>
          <GlassButton onClick={back} />
          <NextButton title={copy.nextTitle} onClick={() => next()} />
        </>
      }
    >
      <div className="sty-hero">
        <ZoomableImage className="sty-hero__img" src={asset(copy.hero)} alt={copy.heroAlt} width={392} height={525} />
        <a className="ana-photo__download" href={asset(copy.hero)} download={copy.hero} aria-label="Download image">
          <Icon name="download" size={24} strokeWidth={2} />
        </a>
      </div>

      <article className="ana-article">
        <header className="ana-header">
          <div className="ana-masthead">
            <div className="ds-kicker">
              <span className="ds-text ds-text--eyebrow">{copy.number}</span>
              <span className="ds-kicker__rule" />
            </div>
            <Text as="h1" variant="display-serif" className="ana-title">
              {copy.title.map(([part, italic], i) => (italic ? <Em key={i}>{part}</Em> : <span key={i}>{part}</span>))}
            </Text>
            {copy.intro && <Text variant="lead">{copy.intro}</Text>}
          </div>
          {copy.spec && <SpecSheet rows={copy.spec} />}
        </header>

        {copy.takeaway && <PullQuote caption={copy.takeaway.caption}>{copy.takeaway.text}</PullQuote>}

        {copy.sections.map((s, i) => (
          <Section key={i} s={s} />
        ))}
      </article>
    </Screen>
  );
}
