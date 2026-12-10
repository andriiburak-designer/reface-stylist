# Reface Stylist — web prototype + design system

An interactive web prototype of the Reface Stylist flow (Figma **Web-App → Section 7**,
node `395:13920`, continued by **Section 8**, node `419:15371`: styles to avoid, colors &
makeup reports, look book, feedback, AI profile) built on a token-based design system you
can edit and version in Git.

- **Figma source:** https://www.figma.com/design/LmiBy7iG20rVXuGngLHJ9Y/Web-App?node-id=395-13920
- **Stack:** Vite + React 18 + TypeScript, plain CSS with CSS custom properties (tokens)

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static build in dist/
```

| URL | What |
|---|---|
| `/#/s/welcome` | Prototype from the first screen (desktop: phone frame + screen list; phone: fullscreen) |
| `/#/s/<screen-id>` | Jump to any screen — ids are listed in `src/prototype/screens.tsx` |
| `/#/design-system` | Living design system: colors, typography, components, icons, **token editor** |

Prototype controls (desktop): sidebar with every Figma frame (variants indented), `← / →` keys walk
through screens, toggle the **Instagram in-app browser** mock, a direct link to each Figma node,
**device size** (iPhone Pro Max 440×956 — the Figma frames — or iPhone Pro 402×874).

Device behaviour in the desktop viewer: tapping a text field slides up an **iOS keyboard** mock that
types into the field (on a real phone the system keyboard is used); system prompts (location
permission) are drawn as iOS alerts over the whole device. Screen changes can use a **Push**
transition: `next({ transition: 'push' })` / `go(id, { transition: 'push' })` — see
`src/prototype/ScreenStack.tsx`.

## Project structure

```
src/
  design-system/
    tokens.css             ← all design tokens (colors, type, spacing, radii, effects)
    base.css               ← resets
    components/            ← reusable UI components (Button, Text, HeroCard, BottomSheet, …)
    DesignSystemPage.tsx   ← /#/design-system documentation + live token editor
    tokenOverrides.ts      ← live token editing (localStorage) + export
  prototype/
    screens.tsx            ← screen registry: id, title, Figma node, component, props, order
    FlowContext.tsx        ← flow state (name, city, photo, ratings) + navigation
    PrototypeApp.tsx       ← viewer shell (phone frame, sidebar, toolbar)
    device/                ← Instagram in-app browser chrome mock
  screens/                 ← screen implementations grouped by flow step
public/assets/figma/       ← images exported from Figma
reference/screens/         ← Figma screenshots of every frame (for visual comparison)
docs/DESIGN_SYSTEM.md      ← how the design system works and how to change it
```

## Versioning workflow

1. Create a branch: `git checkout -b design/<change>`.
2. Change tokens (`tokens.css`), components or screens. For token tweaks you can use the editor on
   `/#/design-system`, then **Export tokens.css** and paste over `src/design-system/tokens.css`.
3. Commit, push and open a pull request. CI (`.github/workflows/deploy.yml`) builds every push/PR.
4. Merge to `main` → the prototype is deployed to GitHub Pages (enable *Settings → Pages → Source:
   GitHub Actions*; for a private repo Pages needs a paid GitHub plan).
5. Mark milestones with tags: `git tag v0.2.0 && git push --tags`.

See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) for the design-system reference.
