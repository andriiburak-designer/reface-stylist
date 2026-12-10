import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ActionCard, BigInput, BottomSheet, Button, CheckItem, Chip, Em, Entry, EntryList, GlassButton, HeroCard, Icon,
  IconButton, iconNames, CountdownButton, Kicker, NavBar, NextButton, PullQuote, ScoreRing, SectionHeader, SegmentedProgress,
  SpecSheet, Tabs, Text, TextArea, textVariants, Card, Toast, Fab,
} from './components';
import { readDeclaredTokens, readOverrides, writeOverrides, type Overrides } from './tokenOverrides';
import './design-system-page.css';

const sampleText: Record<string, string> = {
  'display-onboarding': 'Where do you live?',
  'display-serif': 'Your face analysis',
  'title-xl': 'Textured collarbone lob',
  'title-lg': 'Equal thirds',
  'title-md': 'Completes your oval',
  'name-serif': 'Samantha',
  quote: 'This is the most flexible face structure to work with.',
  'heading-sans': 'Analyzing what makes your look unique',
  'value-lg': 'Kyiv, Ukraine',
  lead: 'It works with your face, not against it.',
  'lead-alt': 'Your face is a balanced oval.',
  subtitle: 'We use it to match styles to your climate.',
  'card-title': 'Save for your hairdresser',
  'list-title': 'Length between the jaw and the collarbone.',
  body: 'Hair ending below the jaw adds width where your face narrows.',
  strong: 'Equal thirds',
  tab: 'Front',
  caption: 'All angles and cut notes in one image',
  meta: 'New profile',
  'section-head': 'What we recommend',
  'spec-label': 'Proportions',
  eyebrow: 'Your best hairstyle',
};

function isColor(v: string) {
  return /^(#|rgb|hsl)/i.test(v);
}
function toHex(v: string): string {
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.fillStyle = v;
  const s = ctx.fillStyle;
  return s.startsWith('#') ? s : '#000000';
}

export function DesignSystemPage() {
  const [tokens, setTokens] = useState<ReturnType<typeof readDeclaredTokens>>([]);
  const [overrides, setOverrides] = useState<Overrides>(readOverrides);
  const [filter, setFilter] = useState('');
  const [tab, setTab] = useState<'front' | 'angle' | 'side' | 'back'>('front');
  const [sheet, setSheet] = useState(false);
  const [liked, setLiked] = useState<'up' | 'down' | null>(null);
  const [chips, setChips] = useState<string[]>(['Too short']);
  const [copied, setCopied] = useState(false);

  useEffect(() => setTokens(readDeclaredTokens()), []);
  const setToken = (name: string, value: string) => {
    const o = { ...overrides, [name]: value };
    setOverrides(o);
    writeOverrides(o);
  };
  const resetToken = (name: string) => {
    const o = { ...overrides };
    delete o[name];
    setOverrides(o);
    writeOverrides(o);
  };
  const resetAll = () => {
    setOverrides({});
    writeOverrides({});
  };
  const exportCss = useMemo(
    () => `:root {\n${tokens.map((t) => `  ${t.name}: ${overrides[t.name] ?? t.value};`).join('\n')}\n}\n`,
    [tokens, overrides],
  );
  const changed = Object.keys(overrides).length;

  const colorTokens = tokens.filter((t) => t.name.startsWith('--color-'));
  const filtered = tokens.filter((t) => t.name.includes(filter));

  return (
    <div className="dsp">
      <header className="dsp-header">
        <div>
          <h1>Reface Stylist · Design System</h1>
          <p>
            Tokens live in <code>src/design-system/tokens.css</code>, components in <code>src/design-system/components</code>. Edit tokens
            below to preview changes across the whole prototype, then <b>Export</b> and commit.
          </p>
        </div>
        <Link to="/" className="dsp-back">← Prototype</Link>
      </header>

      <nav className="dsp-toc">
        <a href="#colors" onClick={(e) => { e.preventDefault(); document.getElementById('colors')?.scrollIntoView(); }}>Colors</a>
        <a href="#type" onClick={(e) => { e.preventDefault(); document.getElementById('type')?.scrollIntoView(); }}>Typography</a>
        <a href="#components" onClick={(e) => { e.preventDefault(); document.getElementById('components')?.scrollIntoView(); }}>Components</a>
        <a href="#icons" onClick={(e) => { e.preventDefault(); document.getElementById('icons')?.scrollIntoView(); }}>Icons</a>
        <a href="#tokens" onClick={(e) => { e.preventDefault(); document.getElementById('tokens')?.scrollIntoView(); }}>Token editor {changed > 0 && <span className="dsp-badge">{changed}</span>}</a>
      </nav>

      <section id="colors">
        <h2>Colors</h2>
        <div className="dsp-swatches">
          {colorTokens.map((t) => {
            const v = overrides[t.name] ?? t.value;
            return (
              <label className="dsp-swatch" key={t.name}>
                <span className="dsp-swatch__chip" style={{ background: `var(${t.name})` }}>
                  <input type="color" value={toHex(v)} onChange={(e) => setToken(t.name, e.target.value)} />
                </span>
                <span className="dsp-swatch__name">{t.name.replace('--color-', '')}</span>
                <span className="dsp-swatch__value">{v}</span>
              </label>
            );
          })}
        </div>
      </section>

      <section id="type">
        <h2>Typography</h2>
        <div className="dsp-type">
          {textVariants.map((v) => (
            <div className="dsp-type__row" key={v}>
              <code>{v}</code>
              <Text variant={v}>{v === 'display-serif' ? <>Your face <Em>analysis</Em></> : sampleText[v]}</Text>
            </div>
          ))}
        </div>
      </section>

      <section id="components">
        <h2>Components</h2>
        <div className="dsp-grid">
          <Demo name="Button · primary / secondary">
            <Button>Continue</Button>
            <Button variant="secondary">No, use my location</Button>
            <Button icon="plus">Create Look-book</Button>
            <Button disabled>Disabled</Button>
          </Demo>
          <Demo name="NextButton + GlassButton (Bottom CTA)">
            <div style={{ display: 'flex', gap: 8 }}>
              <GlassButton />
              <NextButton title="Other good matches" />
            </div>
          </Demo>
          <Demo name="CountdownButton (auto-advance)">
            <CountdownButton onClick={() => {}} />
          </Demo>
          <Demo name="IconButton (rate)">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Text variant="title-md" style={{ flex: 1 }}>Do you like this result?</Text>
              <IconButton icon="thumb-up" label="Like" selected={liked === 'up'} onClick={() => setLiked(liked === 'up' ? null : 'up')} />
              <IconButton icon="thumb-down" label="Dislike" selected={liked === 'down'} onClick={() => setLiked(liked === 'down' ? null : 'down')} />
            </div>
          </Demo>
          <Demo name="Tabs">
            <Tabs
              items={[{ id: 'front', label: 'Front' }, { id: 'angle', label: 'Angle' }, { id: 'side', label: 'Side' }, { id: 'back', label: 'Back' }]}
              value={tab}
              onChange={setTab}
            />
          </Demo>
          <Demo name="ScoreRing">
            <div style={{ display: 'flex', gap: 16 }}>
              <ScoreRing value={96} />
              <ScoreRing value={88} />
              <ScoreRing value={72} />
            </div>
          </Demo>
          <Demo name="HeroCard">
            <div style={{ width: 240 }}>
              <HeroCard src={`${import.meta.env.BASE_URL}assets/figma/lob-front.jpg`} eyebrow="Your best hairstyle" title="Textured lob" score={96} />
            </div>
          </Demo>
          <Demo name="Kicker · display · lead">
            <Kicker>N°01</Kicker>
            <Text variant="display-serif">Your face <Em>analysis</Em></Text>
            <Text variant="lead-alt">Your face is a balanced oval.</Text>
          </Demo>
          <Demo name="SpecSheet">
            <SpecSheet rows={[{ label: 'Proportions', value: 'Equal thirds' }, { label: 'Widest zone', value: 'Cheekbones' }, { label: 'Jawline', value: 'Tapered' }]} />
          </Demo>
          <Demo name="PullQuote">
            <PullQuote caption="What it means for you">This is the most flexible face structure to work with.</PullQuote>
          </Demo>
          <Demo name="SectionHeader + EntryList">
            <SectionHeader>Your features</SectionHeader>
            <EntryList>
              <Entry eyebrow="Proportions" title="Equal thirds">Forehead, midface and lower face sit close to equal thirds.</Entry>
              <Entry eyebrow="Widest zone" title="Cheekbones">Your face reaches its full width at the cheekbones.</Entry>
            </EntryList>
          </Demo>
          <Demo name="CheckItem · check / cross">
            <CheckItem title="Length between the jaw and the collarbone.">Hair ending below the jaw adds width.</CheckItem>
            <CheckItem kind="cross" title="A blunt bob ending exactly at the chin.">The line sits at the narrowest point.</CheckItem>
          </Demo>
          <Demo name="ActionCard · Card">
            <ActionCard title="Save for your hairdresser" subtitle="All angles and cut notes in one image" />
            <Card style={{ padding: 20 }}>
              <Text variant="body" tone="tertiary">Looks like you're in</Text>
              <Text variant="value-lg">Kyiv, Ukraine</Text>
            </Card>
          </Demo>
          <Demo name="Toast · Fab (Summarize)">
            <ToastFabDemo />
          </Demo>
          <Demo name="NavBar · SegmentedProgress">
            <NavBar title="AI profile" onBack={() => {}} />
            <SegmentedProgress done={6} />
          </Demo>
          <Demo name="BigInput">
            <BigInput placeholder="Your name" defaultValue="Samantha" />
          </Demo>
          <Demo name="BottomSheet · Chip · TextArea">
            <Button variant="secondary" onClick={() => setSheet(true)}>Open sheet</Button>
            <div className="dsp-sheet-host">
              <BottomSheet open={sheet} onClose={() => setSheet(false)}>
                <Text variant="title-xl">What didn't you like?</Text>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Too short', 'Too long', 'Not my style', 'Colour'].map((c) => (
                    <Chip key={c} selected={chips.includes(c)} onClick={() => setChips((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]))}>{c}</Chip>
                  ))}
                </div>
                <TextArea placeholder="Tell us more (optional)" />
                <Button onClick={() => setSheet(false)}>Send</Button>
              </BottomSheet>
            </div>
          </Demo>
        </div>
      </section>

      <section id="icons">
        <h2>Icons</h2>
        <div className="dsp-icons">
          {iconNames.map((n) => (
            <div key={n}><Icon name={n} /><code>{n}</code></div>
          ))}
        </div>
      </section>

      <section id="tokens">
        <h2>Token editor</h2>
        <div className="dsp-tokenbar">
          <input placeholder="Filter tokens… (e.g. color, text, radius)" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <button onClick={() => { navigator.clipboard.writeText(exportCss); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            {copied ? 'Copied ✓' : 'Export tokens.css'}
          </button>
          <button onClick={resetAll} disabled={!changed}>Reset all ({changed})</button>
        </div>
        <table className="dsp-tokens">
          <tbody>
            {filtered.map((t) => {
              const v = overrides[t.name] ?? t.value;
              return (
                <tr key={t.name} className={overrides[t.name] ? 'is-changed' : ''}>
                  <td><code>{t.name}</code></td>
                  <td className="dsp-tokens__preview">{isColor(v) && <span style={{ background: v }} />}</td>
                  <td><input value={v} onChange={(e) => setToken(t.name, e.target.value)} /></td>
                  <td>{overrides[t.name] && <button onClick={() => resetToken(t.name)}>reset</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function ToastFabDemo() {
  const [n, setN] = useState(0);
  return (
    <div style={{ position: 'relative', height: 200, borderRadius: 16, background: 'var(--color-bg)', overflow: 'hidden' }}>
      <Toast open={n > 0} id={n} title="Download started" caption="Your hairdresser guide · PDF" onClose={() => setN(0)} />
      <div style={{ position: 'absolute', left: 24, bottom: 16 }}>
        <Button variant="secondary" onClick={() => setN((x) => x + 1)}>Show toast</Button>
      </div>
      <Fab icon="sparkle" onClick={() => setN((x) => x + 1)}>Summarize</Fab>
    </div>
  );
}

function Demo({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="dsp-demo">
      <div className="dsp-demo__name">{name}</div>
      <div className="dsp-demo__body">{children}</div>
    </div>
  );
}
