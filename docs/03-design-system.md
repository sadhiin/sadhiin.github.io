# 03 — Design System

Source of inspiration: `resources/image.png` (screenshot of
`ahammadnafiz.github.io/portfolio`, see `resources/url.tx`). This doc
extracts the *structural* ideas worth reusing and defines **Sadhin's own**
tokens so the result reads as a distinct, original site.

## What we're taking from the reference (structure, not styling)

| Pattern | Reference does it as | We reuse the *idea* as |
|---|---|---|
| Status/context line | Rotating monospace ticker under the browser chrome | A single-line "currently" strip under the masthead, scrolling right-to-left. **Revised after launch** — this was originally built static on the argument that a marquee fights accessibility and performance; Sadhin asked for the motion, and it's implemented so those costs don't land: a CSS `transform` animation (compositor-only, no layout thrash, no JS), a duplicated `aria-hidden` copy so the line is announced once, and pause on hover/focus plus a full static fallback under `prefers-reduced-motion` |
| Identity block | Giant serif wordmark of the handle | Giant serif treatment of Sadhin's name on the homepage hero only (not repeated per-page — that would hurt page-specific SEO titles) |
| Facts strip | `NOW / BEFORE / FOCUS / GOAL` hairline table | A `NOW / FOCUS / OPEN TO` facts table on the homepage, real content, own wording |
| Section footer nav | `01 About · 02 Skills · 03 Work · 04 Contact` anchor jumps | Numbered anchor jumps *within* the homepage one-pager, which also link out to the corresponding full page (Blog, Publications, Portfolio, Contact) — reconciles the reference's single-page feel with this site's multi-page/SEO requirement |
| Density via whitespace + hairlines | Thin 1px dividers, generous vertical rhythm, no drop shadows | Same restraint: no shadows/grad/rounded cards; borders are `1px solid` hairlines |

## What we are explicitly changing (so it isn't a re-skin)

- **Color palette** — different hues entirely (see below); no warm
  photographic gradient border/frame.
- **Typeface choices** — different serif and different monospace (see
  below).
- **Copy and data** — all headline/body/facts content is Sadhin's own; no
  phrase structures borrowed verbatim.
- **Page shape** — genuinely multi-page (see
  [04-information-architecture.md](04-information-architecture.md)), not a
  single anchor-scrolled page.

## Color tokens

Two-mode system (light default, dark via `prefers-color-scheme` and a
manual toggle), implemented as CSS custom properties so both modes share one
markup/JS layer.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F7F4EE` (warm paper) | `#14130F` (warm near-black, not pure black) | Page background |
| `--bg-raised` | `#FFFFFF` | `#1D1B15` | Cards/facts-strip background |
| `--ink` | `#1A1810` | `#F3EFE6` | Primary text |
| `--ink-muted` | `#5B5748` | `#B8B29E` | Secondary text, captions |
| `--line` | `#DEDACC` | `#332F24` | Hairline dividers/borders |
| `--accent` | `#B24F1C` (burnt amber/rust) [^a11y] | `#E88A4C` | Links, active nav, primary CTA |
| `--accent-2` | `#1F6E5C` (deep teal) | `#4FBFA3` | Tags, code highlights, secondary accents |
| `--focus-ring` | `#1A1810` | `#F3EFE6` | Keyboard focus outline |

Rationale: warm paper/rust/teal is a deliberately different palette family
from the reference's grey-grid + orange/yellow/blue gradient — it still
reads "warm, editorial, confident" but is unmistakably its own.
`--accent`/`--accent-2` give exactly two accent colors total (plus
ink/bg/line neutrals) to keep the "restrained palette" quality of the
reference without matching its actual colors.

[^a11y]: Originally specified as `#C4571F`. The Phase 2 contrast pass measured
that at **4.04:1** on `--bg` and 4.44:1 on `--bg-raised`, below the AA 4.5:1
this doc requires for body text. Darkened to `#B24F1C` — same hue and
saturation, lightness −3% — which measures 4.75:1 / 5.21:1. The light-mode
visited-link derivation was changed from lightening to darkening the accent
for the same reason (it measured 2.93:1). Dark mode passed unchanged.

Accessibility check before implementation: verify `--ink`/`--bg` and
`--accent`/`--bg` pairs hit **WCAG AA (4.5:1)** for body text and **3:1**
for large text/UI, in both modes, with a contrast checker — do this as part
of phase 1 QA, not left to launch QA (see
[08-implementation-roadmap.md](08-implementation-roadmap.md)).

## Typography

| Role | Typeface | Fallback stack | Notes |
|---|---|---|---|
| Display (hero name, page H1) | **Fraunces** (variable serif) | `Georgia, "Times New Roman", serif` | Distinct from the reference's condensed display serif; Fraunces has an "optical size" axis that gets genuinely bigger/bolder at display sizes without looking like a scaled-up body font |
| Body | **Inter** | `-apple-system, "Segoe UI", Helvetica, Arial, sans-serif` | Neutral, highly legible at small sizes, already battle-tested for long-form technical writing |
| Monospace (labels, meta, code) | **IBM Plex Mono** | `Menlo, Consolas, "Liberation Mono", monospace` | Used for uppercase eyebrow labels, dates, tags, facts-table keys, and code blocks — one mono face for both UI chrome and code keeps the system tight |

Delivery: self-host subset `woff2` files under `assets/fonts/` (variable
font where available) rather than a Google Fonts `<link>`, to avoid a
third-party render-blocking request and keep Core Web Vitals clean. Use
`font-display: swap` and preload the two above-the-fold weights (display
serif regular/bold, body regular) from `_includes/head/head.html`.

Type scale (rem, 1rem = 16px base):

| Token | Size | Used for |
|---|---|---|
| `--text-display` | `clamp(2.75rem, 6vw, 5.5rem)` | Homepage hero name |
| `--text-h1` | `clamp(2rem, 4vw, 3rem)` | Page titles |
| `--text-h2` | `1.5rem` | Section headings |
| `--text-body` | `1.0625rem` | Body copy (slightly above 16px for long-form reading) |
| `--text-small` | `0.875rem` | Captions, dates |
| `--text-label` | `0.75rem` | Monospace eyebrow labels, uppercase, `letter-spacing: 0.08em` |

## Layout & spacing

- 8px base spacing scale: `--space-1: 0.5rem` … `--space-8: 4rem`.
- Content measure capped at `65ch` for body text (readability), `1200px`
  max page container width.
- Grid: CSS Grid for multi-column sections (facts strip, project grid,
  post-index cards), single column below `768px`.
- Breakpoints: `480 / 768 / 1024 / 1440` — matches the existing
  `_sass/vendor/breakpoint` tool already vendored, no new dependency
  needed.
- No border-radius beyond `2px` on interactive elements (buttons/inputs);
  everything else is square, hairline-bordered — matches the reference's
  flat, drafting-table aesthetic.

## Motion

- Respect `prefers-reduced-motion: reduce` everywhere — disable all of the
  below when set.
- Section entrance: a small (8px, 150ms) fade/slide-up on scroll for
  homepage sections only, via `IntersectionObserver` — no library
  dependency needed.
- Link/nav hover: underline draws in from left, `150ms ease-out`.
- No parallax, no scroll-jacking, no autoplaying carousels — keeps the
  design fast and calm rather than chasing the reference's more elaborate
  scroll effects (which come easier in a React stack than in a static
  Jekyll build, and aren't worth fighting for).

## Component inventory → implementation targets

Maps each design element to where it lands in the existing Jekyll structure
(new files unless noted):

| Component | File(s) |
|---|---|
| Design tokens (colors/type/spacing as CSS custom properties) | New `_sass/theme/_editorial_light.scss` + `_editorial_dark.scss` (sibling to existing `_default_light.scss`/`_air_light.scss`); set `site_theme: "editorial"` in `_config.yml` (`assets/css/main.scss:15-16` already interpolates `site.site_theme` into the import path, so this is a drop-in) |
| Masthead + status strip | Rework `_includes/masthead.html`, new partial `_includes/status-strip.html` |
| Homepage hero + facts table + numbered section nav | New `_layouts/home.html` (replaces `splash.html` usage for `_pages/about.md`'s `permalink: /`), new `_includes/facts-table.html` |
| Post/page template | Rework `_layouts/single.html` for the new type system |
| Archive/index cards (blog index, portfolio grid, publications list) | Rework `_layouts/archive.html`, `_includes/archive-single.html` |
| Footer | Rework `_includes/footer.html`, `_includes/footer/*` |
| Dark/light toggle | New `assets/js/theme-toggle.js` (vanilla JS, `localStorage` + `prefers-color-scheme` fallback — same low-dependency approach as the existing `assets/js/theme.js`) |

## Non-goals for the design system

- No CSS-in-JS, no component framework, no build-step change beyond the
  existing `npm run build:js` / Jekyll Sass compilation already in
  `CLAUDE.md`.
- No icon font replacement — Font Awesome stays (already vendored in
  `_sass/vendor/font-awesome`), just restyled to match the new palette.
