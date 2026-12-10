# Design system

Dark "fashion-magazine" editorial style: black canvas, **Newsreader** serif for titles (with an
italic accent word), **Roboto** for UI and body, white text in opacity steps, hairline dividers,
white pill CTAs.

## Layers

```
tokens.css  →  components/*.tsx + components.css  →  screens/*
(values)        (patterns, only read tokens)          (compose components)
```

Rule: **screens never hard-code visual values** that exist as tokens, and components only read
`var(--…)`. Change a token once and every component and screen picks it up.

## Tokens (`src/design-system/tokens.css`)

| Group | Prefix | Examples |
|---|---|---|
| Fonts | `--font-` | `--font-serif` (Newsreader), `--font-sans` (Roboto), `--font-system` (browser chrome) |
| Surfaces | `--color-bg`, `--color-surface*`, `--color-sheet`, `--color-scrim`, `--color-inverse` | page black, glass .10, cards .06/.08 |
| Text | `--color-text-*` | primary 1.0, body .85, secondary .72, tertiary .60, placeholder .50, on-inverse `#1A1B1F` |
| Lines | `--color-hairline-*`, `--color-border-*` | strong .90, medium .35, subtle .18 |
| Accents | `--color-score`, `--color-success*`, `--color-error*`, `--color-accent-blue` | score ring `#8CF54A` |
| Gradients | `--gradient-*` | hero overlay, bottom CTA fade, analyzing text shimmer |
| Font sizes | `--font-size-12/14/16/18/20/24/32/36/40/48/56` | the only allowed sizes; text styles reference them |
| Typography | `--text-<style>` (CSS `font` shorthand) + `--tracking-<style>` | `--text-title-xl: 500 var(--font-size-32)/40px Newsreader` |
| Spacing | `--space-4/8/12/16/20/24/32/40/48/56/64` (named by value), `--screen-padding-x` (= 24), `--section-gap` (= 48) | the only allowed gaps/paddings |
| Radii | `--radius-*` | pill 999, xl 24, lg 16, md 12 |
| Sizes / effects | `--size-*`, `--blur-glass`, `--duration-*`, `--ease-standard` | 56px buttons, 32px glass blur |

### Editing tokens
- **In code:** edit `tokens.css`, commit.
- **Visually:** open `/#/design-system` → change colors (click a swatch) or any value in the *Token
  editor*. Changes apply live to the whole prototype (stored in your browser only). Click
  **Export tokens.css**, paste over the file, commit. *Reset all* reverts local edits.

## Typography styles (`<Text variant=…>`)

| Variant | Spec | Use |
|---|---|---|
| `display-onboarding` | Newsreader 700 40 | onboarding questions |
| `display-serif` | Newsreader 500 40/48 −0.6 | report titles ("Your face *analysis*") |
| `title-xl` | Newsreader 500 32/40 −0.4 | hero title, "Why this cut?", sheet title |
| `title-lg` | Newsreader 500 24/32 −0.2 | feature entries |
| `title-md` | Newsreader 500 24/32 −0.2 | reasons, poll question |
| `name-serif` | Newsreader 700 24 | profile name |
| `quote` | Newsreader 400 24/32 | pull quote |
| `heading-sans` | Roboto 700 24/32 | analyzing heading |
| `lead` / `lead-alt` | Roboto 400 18/28, .85 | intros |
| `body` | Roboto 400 16/24 | paragraphs (`tone="body"` = .85) |
| `strong` | Roboto 600 16/24 | spec values |
| `card-title` / `list-title` | Roboto 600 18/24 | cards, check items |
| `caption` / `meta` | Roboto 400 14/20 · 500 12 | secondary info |
| `section-head` | Roboto 600 14, +2.4, UPPERCASE | "WHAT WE RECOMMEND" |
| `spec-label` | Roboto 400 12, +1.4, UPPERCASE | spec rows |
| `eyebrow` | Roboto 500 12/16, +2.2, UPPERCASE, .72 | kickers |

Scales: font sizes 12 · 14 · 16 · 18 · 20 · 24 · 32 · 36 · 40 · 48 · 56; spacing 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 56 · 64.
One exception: the 86px "Reface" logotype on the welcome screen (a logo, not text).

`tone`: primary · body · secondary · tertiary · placeholder · inverse. `<Em>` = italic accent.

## Components (`src/design-system/components`)

| Component | Figma | Notes |
|---|---|---|
| `Screen` | screen frame | scroll area + floating `footer` (Bottom CTA over black fade), `center`, `overlay` |
| `Stack`, `Hairline` | — | layout helpers |
| `Button` | Button/primary, secondary pill | `variant`, `icon`, 56px |
| `NextButton` | Button/next | "Next" label + title + chevron |
| `GlassButton` | back circle | 56 (CTA) / 44 (nav), glass blur |
| `CountdownButton` | countdown ring + arrow | 96px, ring drains then pulses (Figma motion), loops |
| `IconButton` | thumbs | outline circle, `selected` = white |
| `NavBar` | nav bar | back + centered title |
| `SegmentedProgress` | onboarding progress | `total`, `done` |
| `Kicker`, `SectionHeader`, `SpecSheet`, `Entry`, `EntryList`, `CheckItem`, `PullQuote` | editorial blocks | |
| `Swatch`, `SwatchRow`, `ShadeItem` | color & makeup reports | swatch dot (hex or gradient), named palette row, shade list item with "Best for" line |
| `ScoreRing`, `HeroCard`, `Tabs` | result hero | ring color = `--color-score`; set `--color-score: var(--color-score-bad)` for low matches |
| `ActionCard`, `Card` | save card, city card | |
| `BottomSheet`, `Chip`, `TextArea`, `BigInput` | sheet / forms | |
| `Icon` | icons | 24px stroke icons, `currentColor`; add paths in `Icon.tsx` |

## Adding or changing a component
1. Build it in `components/` using only tokens; export it from `components/index.ts`.
2. Add a demo to `DesignSystemPage.tsx` so it shows up in the living docs.
3. Use it in screens; commit with a clear message (`ds: add Chip selected state`).
