# Themes — Endfield / Palace

One component tree, two visual systems. The theme is `data-theme` on `<html>`
(`endfield` is the default and has no attribute; `palace` sets it).

| | Endfield | Palace |
|---|---|---|
| Ground | white paper, halftone dots | near-black violet, glow + grain |
| Lines | dashed hairlines, square corner handles | gilt hairline + diamond, filigree corners |
| Type | Archivo / Inter / JetBrains Mono | Cormorant Garamond / Inter / Cinzel |
| Accent | hazard yellow `#ffe500` | gold `#c9a96a` + violet |
| Hero | bracket title + swoosh | gold serif title, gilt rule, framed random portrait |

## How it works

- `index.html` runs a tiny inline script before first paint: `?theme=palace|endfield`
  wins, otherwise the choice saved in `localStorage` (`archive_theme`).
- `src/lib/theme.js` — `useTheme()`, `setTheme(next, origin)`. Uses the View
  Transitions API for a circular reveal from the clicked button; falls back to an
  instant swap (also under `prefers-reduced-motion`).
- `src/components/ThemeSwitch.jsx` — the segmented control (header rail on
  desktop, mobile menu below 900px).
- `src/styles/palace.css` — **every** Palace rule. It flips the shared tokens
  (`--paper`, `--ink`, `--hair`, `--signal`, fonts, `--cut`) and then overrides only
  what tokens can't reach (ornaments, shapes, hard-coded colors).
- `src/lib/copy.js` — `useCopy()`: every HUD/terminal label per theme. Endfield keeps
  its terminal voice; Palace speaks like a Victorian gazette ("Case Files", "The
  Curator", "Lost in the Fog"). Add new UI strings here, not inline.
- `src/components/Embers.jsx` — Palace-only drifting sparks (CSS animation, hidden
  under `prefers-reduced-motion`).
- `src/components/PalaceFeature.jsx` — Palace-only hero portrait, rendered by
  `Home` when `useTheme() === 'palace'`.

## Adding a component

Style it with tokens first; it will follow both themes. If it needs a Palace-only
tweak, add a `[data-theme='palace'] .your-class { … }` rule in `palace.css`, never in
the component's own sheet. Check both themes at 1440px and 390px.

## Palace motifs (Victorian fantasy · dark fables)

Gaslit city, clockwork and fire: gold-and-ember palette (`--ember`, `--silver`),
a gilded-diamond cursor, crosshairs rendered as clock faces, a slow cog behind the
hero portrait, rising embers, and newspaper-style copy.

Text reveals: `DecodeText` keeps the terminal glyph-scramble in Endfield; in Palace
it renders an ink-wipe (CSS mask + blur, `.decode--ink` in `palace.css`) and drops
the class when finished so nothing stays masked. Cards (`.card`, `.banner-card`)
become gilded case files: one filigree mat on the art, gem-style entry marker, serif
names.

Route changes: Endfield keeps the yellow/black slab wipe. Palace turns the page like
paper and ink — a pale torn-edged sheet rises over the old page, a title card for the
new page sits on it, then dark ink runs down from the top and the new page is there
(`InkTransition` in `PageTransition.jsx`; styles under "ink and paper" at the end of
`palace.css`; titles in `copy.js` → `transition`). The torn edge is one generated SVG
mask. The first page load skips it. Reduced motion gets a plain fade in both themes.
Timings: `INK_COVER` / `INK_CONTENT_AT` in the component, plus the 1.5s stage
animations in `palace.css` (keep them in sync).

## Ornaments

All Palace ornaments are original inline SVG/CSS (`--corner` in `palace.css`).
Don't import logos, fonts or art from any game site.
