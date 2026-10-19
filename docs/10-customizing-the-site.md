# 10 — Customizing the Site

Docs 01–08 record **why** the site is shaped the way it is; doc 09 tracks
what's left. This one is the **operational cookbook**: how to change a given
section of the live site without reading the whole theme.

Every entry follows the same triple, because almost every section of this
site separates the three:

| | Means | Typically lives in |
|---|---|---|
| **Copy** | The words and data | `_config.yml`, `_data/*.yml`, or a page's front matter |
| **Markup** | The HTML structure | `_includes/*.html`, `_layouts/*.html` |
| **Style** | The CSS | `_sass/layout/_editorial.scss`, `_sass/include/_tokens.scss` |

**Change copy first.** Most requests ("different tagline", "add a nav item",
"new fact row") are a one-line edit to a YAML file — no markup or CSS. If you
find yourself editing HTML to change words, check whether the include already
reads the words from front matter.

## Before you start

```bash
bundle exec jekyll serve -l -H localhost     # http://localhost:4000, live reload
```

`_config.yml` is the one file **not** picked up by live reload — restart the
server after editing it.

**Ruby version matters.** The pinned `github-pages` stack is Jekyll 3.9 +
Liquid 4.0.3, and Liquid 4.0.3 calls `Object#tainted?`, which Ruby **removed
in 3.2**. On a newer Ruby the build dies with
`undefined method 'tainted?' for an instance of String` while rendering
`_layouts/single.html`. This is a toolchain constraint, not a site bug —
GitHub Pages builds on its own older Ruby. Locally you need **Ruby ≤ 3.1**
(via `rbenv`/`asdf`) to preview. The `Dockerfile` pins `ruby:3.2`, which is
already past that line.

If you change anything under `assets/js/` (other than `main.min.js`), rebuild
the bundle or the change won't ship:

```bash
npm run build:js
```

The site theme is selected by `site_theme: "editorial"` in `_config.yml:11`.
That string is interpolated in `assets/css/main.scss` to pick
`_sass/theme/_editorial_light.scss` and `_editorial_dark.scss`. Changing it to
`default` or `air` swaps to the inherited Academic Pages palettes and undoes
the redesign — it is not the knob for tweaking colors. Use the token tables
below instead.

---

## 1. The scrolling status strip (the "Currently" banner)

The single line under the masthead that scrolls horizontally:

```
Currently   Mid-AI Engineer at Inument.com · Dhaka, Bangladesh · Open to AI/ML roles
```

| | Where |
|---|---|
| **Copy** | `_config.yml:26` (`status_line`), or `status_line:` in any page's front matter |
| **Markup** | `_includes/status-strip.html` |
| **Style** | `_sass/layout/_editorial.scss:193` (`.e-status-strip`), keyframes at `:257`, reduced-motion block at `:270` |
| **Rendered by** | `_includes/masthead.html`, at the very bottom, *inside* `.masthead` |

### Change the text

Site-wide — edit `_config.yml` and restart the server:

```yaml
status_line              : "Mid-AI Engineer at Inument.com · Dhaka, Bangladesh · Open to AI/ML roles"
```

One page only — add to that page's front matter, which wins over the config
value:

```yaml
---
title: "Contact"
status_line: "Fastest reply is email — usually within a day"
---
```

Resolution order is `page.status_line` → `site.status_line` → a fallback built
from `site.author.employer` and `site.author.location`. The fallback exists so
the strip never renders empty while the config value is being written; it is
not meant to be the permanent copy.

The line scrolls, so it no longer has to fit a phone's width — but keep it to
roughly one sentence anyway. The animation takes a fixed 32 seconds regardless
of length, so a longer line simply scrolls faster and takes just as long to
come back around.

**Separator convention:** ` · ` (space, middle dot, space) between clauses.
It's a plain character in the YAML string, not markup, so you can use anything
— but the strip's monospace type is tight and a middle dot reads better than a
pipe or a dash at that size.

### Turn it off

Set the copy to an empty string:

```yaml
status_line              : ""
```

The include's `{% if status_line != '' %}` guard means the whole `<div>`
disappears — no empty band, no leftover border. To remove it from one page
only, set `status_line: ""` in that page's front matter. To remove the feature
entirely, delete the `{% include status-strip.html %}` line at the bottom of
`_includes/masthead.html`.

### Change the speed

`_sass/layout/_editorial.scss:231`:

```scss
animation: e-status-strip-scroll 32s linear infinite;
```

That's seconds for one full cycle — larger is slower. Keep `linear`: an eased
timing function makes the loop visibly stutter at the seam, because the second
copy arrives at the start position at a different speed than the first left it.

### Change the direction (right-to-left ⇄ left-to-right)

It currently scrolls **right-to-left** — text enters from the right edge and
exits left, the way a news ticker reads. The keyframes at
`_sass/layout/_editorial.scss:257` do it by sliding the track negatively:

```scss
@keyframes e-status-strip-scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
```

To reverse it so text travels **left-to-right**, swap the endpoints:

```scss
@keyframes e-status-strip-scroll {
  from { transform: translateX(-50%); }
  to   { transform: translateX(0); }
}
```

Do it that way rather than adding `animation-direction: reverse` to the
`animation` shorthand — the shorthand already sets `animation-direction` to its
default, so a separate declaration afterwards works but a re-ordered shorthand
silently resets it. Swapping the keyframes is one edit in one place.

Reversing the direction also means the visible copy is the *second* one, and
the fade mask on the viewport (`_editorial.scss:220`, `mask-image`) still fades
the right-hand edge — which is now the edge text enters from rather than exits.
If that reads wrong, flip the gradient's direction in the same block.

### Why the line is duplicated

`_includes/status-strip.html` renders the value **twice**:

```html
<p class="e-status-strip__value">{{ status_line }}</p>
<p class="e-status-strip__value" aria-hidden="true">{{ status_line }}</p>
```

This is load-bearing, and two invariants keep it working:

1. **Both copies must be exactly the same width.** The trailing gap between
   them is `padding-right: var(--space-6)` on `.e-status-strip__value`
   (`_editorial.scss:253`), deliberately *on each copy* rather than a flex
   `gap` on the track. A flex gap sits outside the measured width, so
   translating by `-50%` would land slightly off and the loop would visibly
   jump every cycle.
2. **The second copy is `aria-hidden`.** It is decorative duplication;
   screen readers and the accessibility tree see the line once. If you edit
   this include, keep the attribute on the second copy only.

If you widen the gap, change `--space-6` to another spacing token on that one
declaration — don't add margin to the track.

### Motion is opt-out in three ways

Preserve all three if you touch this component:

- **`prefers-reduced-motion: reduce`** (`_editorial.scss:270`) removes the
  animation, un-clips the viewport, drops the duplicate copy, and lets the line
  wrap over two rows — the static strip this replaced.
- **Hover** pauses it (`&__viewport:hover &__track`).
- **Keyboard focus inside the strip** pauses it (`&__inner:focus-within
  &__track`), so a link in the strip can't slide out from under someone
  tabbing to it.

### Gotchas

- **The include must stay inside `.masthead`.** The masthead is
  `position: fixed`, and `assets/js/plugins/jquery.greedy-navigation.js` sets
  the body's `padding-top` from the masthead's *measured* height. Move the
  strip outside and it renders underneath the fixed header.
- **Don't put block HTML in `status_line`.** The value is dropped into a `<p>`
  with `white-space: nowrap`. Inline markup (a link, `<em>`) is fine; anything
  that introduces a line box will break the measurement the `-50%` depends on.
- **The animation is `transform`-only** — compositor work, no layout, no JS.
  Animating `left` or `margin` instead would reintroduce the per-frame layout
  cost the design explicitly avoids (see
  [03-design-system.md](03-design-system.md)).

---

## 2. Masthead and top navigation

| | Where |
|---|---|
| **Copy** | `_data/navigation.yml` (`main:`), site name from `_config.yml` `title` |
| **Markup** | `_includes/masthead.html` |
| **Style** | `_sass/layout/_masthead.scss`, `_sass/layout/_navigation.scss` |

Add, remove or reorder nav items by editing the `main:` list:

```yaml
main:
  - title: "Work"
    url: /portfolio/
```

Commenting an entry out removes it from the nav without unpublishing the page —
`/talks/` and `/teaching/` are currently parked that way.

**Keep the list short.** Doc 04 fixes it at five items; "About" is deliberately
absent because it's reached from the homepage `#about` section and the footer.
Adding a sixth is a real IA decision, not a config tweak.

The current-section highlight is computed in the include: an item is marked
`aria-current="page"` when `page.url` equals its URL *or* contains it, so
`/portfolio/some-project/` highlights "Work" too. It's written as nested `if`s
on purpose — Liquid has no parentheses and resolves `and`/`or` right-to-left, so
a combined condition is easy to misread.

The **light/dark toggle** is the last `<li>` (`#theme-toggle`), driven by
`assets/js/theme-toggle.js`. Rebuild with `npm run build:js` after editing it.

---

## 3. Homepage

The homepage is one file of copy plus one layout: **all its text lives in
`_pages/home.md` front matter**, and `_layouts/home.html` only arranges it.
You should almost never need to edit the layout to change the homepage.

| Section | Front-matter keys in `_pages/home.md` | Rendered at |
|---|---|---|
| Hero | `hero_name`, `hero_eyebrow`, `hero_tagline`, `hero_actions` | `_layouts/home.html:27` |
| `01 — Now` | `facts` (list of `label`/`value`) | `:54`, via `_includes/facts-table.html` |
| `02 — Work` | `featured_portfolio` (count) | `:76` |
| `03 — Writing` | `featured_posts` (count) | `:98` |
| `04 — About` | `about_preview`, `about_url` | `:122` |
| `05 — Contact` | `open_to` | `:132`, via `_includes/contact-details.html` |

### Hero

```yaml
hero_eyebrow: "AI ENGINEER — RAG · VISION-LANGUAGE · MLOPS"
hero_tagline: "I build retrieval, vision-language, and agent systems — …"
hero_actions:
  - title: "Read the writing"
    url: /blog/
  - title: "See the work"
    url: /portfolio/
```

The eyebrow renders through `.e-label` (monospace, uppercase, tracked out) —
type it in caps, the CSS does not transform it. The first action gets
`.e-btn--accent` (filled); every one after is outlined. Two buttons is the
intended maximum.

The giant serif name resolves `page.hero_name` → `site.name` → `site.title`, so
it comes from `_config.yml` unless you add a `hero_name:` override to
`_pages/home.md`. It is *not* the page `title` — the page title stays free to
be the SEO title (`"Shanjidul Islam Sadhin — AI Engineer"`) without that whole
string appearing at display size. The name appears on the homepage only;
repeating it per-page would fight page-specific SEO titles.

### Facts table (`NOW / FOCUS / OPEN TO`)

```yaml
facts:
  - label: "NOW"
    value: "Mid-AI Engineer at Inument.com (on-site)"
```

Rows are free-form — add or rename them by editing the list. `value` is run
through `markdownify`, so a link works: `value: "See [the work](/portfolio/)"`.
`_includes/facts-table.html` renders nothing at all when `facts` is absent, so
it's safe to drop into another layout.

Three rows is the design intent. Beyond about five the hairline table stops
reading as a summary.

### Featured work / latest writing

These are counts, not lists:

```yaml
featured_portfolio: 4
featured_posts: 3
```

**Which projects appear** is controlled from the projects themselves — set
`featured: true` in a `_portfolio/*.md` file. The same flag hoists a project to
the top of `/portfolio/`. Posts are simply the most recent N.

Card markup is `_includes/portfolio-card.html` and `_includes/tech-stack.html`;
styles are `.e-card-grid` / `.e-card` (`_editorial.scss:421`) and `.e-post-list`
(`:479`).

### Section numbering and anchors

The `01`–`05` numbers are hardcoded in `_layouts/home.html` next to each
`<section>`, and the section `id`s (`#now`, `#work`, `#writing`, `#about`,
`#contact`) are what the homepage footer links jump to. **If you add, remove or
reorder a section, update three things together:** the number, the `id`, and
the matching entry in `_data/navigation.yml` under `footer_home:`.

---

## 4. Footer

| | Where |
|---|---|
| **Copy** | `_data/navigation.yml` (`footer_pages:`, `footer_home:`), `_config.yml` `author:` block |
| **Markup** | `_includes/footer.html`, `_includes/footer/nav.html` |
| **Style** | `_sass/layout/_footer.scss` |

The footer shows two different link lists: `footer_home:` (in-page anchors) on
the homepage, `footer_pages:` (real page links) everywhere else.
`_includes/footer/nav.html` picks between them by layout.

**Profile links are config-driven, not markup.** Each social entry in
`_includes/footer.html` is wrapped in an `{% if site.author.<field> %}` guard,
so adding or removing a profile is an edit to the `author:` block in
`_config.yml` — leave a field blank and its icon disappears. Note the two icon
families in use: Font Awesome (`fab fa-*`) for most, Academicons (`ai ai-*`)
for Scholar and ORCID.

`_includes/footer/custom.html` is *not* footer content — it's where the
conditional MathJax and Mermaid loaders live. See §7.

---

## 5. Index pages (`/blog/`, `/portfolio/`)

Both are `layout: archive` pages whose body is Liquid, so their structure is in
the page file itself rather than an include.

**`/blog/`** (`_pages/blog.html`) stacks a category strip over a tag strip,
both plain links into `/categories/` and `/tags/` rather than a JS filter. The
category strip is driven off `site.categories`, not a hardcoded list — a chip
appears only once a post actually uses that category, so the taxonomy can't
advertise an empty archive. Adding a fifth category is a taxonomy decision
documented in [06-blogging-workflow.md](06-blogging-workflow.md), not a
per-post one.

**`/portfolio/`** (`_pages/portfolio.html`) sorts by date descending, then
hoists `featured: true` projects to the top of the same grid.

Chip styles for both: `.e-tag-nav` / `.e-tag` (`_editorial.scss:855`).

---

## 6. Colors, type and spacing

Three files, split by what varies:

| File | Holds |
|---|---|
| `_sass/include/_tokens.scss` | Spacing scale, type scale, layout widths, motion — **mode-independent** |
| `_sass/theme/_editorial_light.scss` | Light palette + the typeface assignments |
| `_sass/theme/_editorial_dark.scss` | Dark palette |

### Colors

Edit the `$` variables in the two theme files — `$ink`, `$ink-muted`, `$bg`,
`$bg-raised`, `$line`, `$accent`, `$accent-2`, `$focus-ring`. They're exposed
to markup as `var(--ink)`, `var(--accent)` and so on.

**Check contrast before committing a new accent.** Doc 03 sets WCAG AA
(4.5:1 against `--bg`) as a hard requirement, and the original spec'd accent
`#C4571F` failed it at 4.04:1 — that's why the shipped value is `#B24F1C`. The
same applies to `$accent-visited`, which *darkens* the accent in light mode
rather than lightening it, for the same reason.

The palette is deliberately two accents total plus neutrals. Adding a third is
a design-system change, not a tweak.

### Type

Font stacks are `$editorial-font-display` (Fraunces), `$editorial-font-body`
(Inter) and `$editorial-font-mono` (IBM Plex Mono), defined at the bottom of
`_sass/include/_fonts.scss` and assigned in `_editorial_light.scss`.

Fonts are **self-hosted** as woff2 under `assets/fonts/editorial/` so the page
makes no render-blocking third-party request. Swapping a typeface means
dropping the woff2 in, updating the `@font-face` block, and updating the stack
variable — not adding a Google Fonts `<link>`, which would undo that.

Sizes are `--text-display`, `--text-h1`, `--text-h2`, `--text-body`,
`--text-small`, `--text-label` in `_tokens.scss`. The display and h1 sizes use
`clamp()` and are already responsive; don't add breakpoint overrides for them.

### Spacing

An 8px scale, `--space-1` (0.5rem) through `--space-8` (4rem). Use the tokens
rather than raw rem values — the rhythm is what makes the hairline layout hold
together.

### Dark mode

Two triggers, one stylesheet: the OS `prefers-color-scheme` and the manual
toggle in the masthead. Any new component styled with `var(--*)` tokens gets
both for free. Hardcoding a hex is what breaks dark mode.

---

## 7. Motion, MathJax and Mermaid

**Page-load entrance** — the only automatic motion on the site: the homepage
hero (name, tagline, actions) settles in with a short staggered fade-and-rise
(`e-settle` in `_sass/layout/_editorial.scss`). It is pure CSS and wrapped in
`prefers-reduced-motion: no-preference`, so reduced-motion visitors see the
final state immediately. Keep it to this one moment: sections do not animate
on scroll, and the "Now" strip is static (a scrolling marquee can't be paused
on touch devices).

**MathJax and Mermaid load per-page, not site-wide** (`_includes/footer/custom.html`).
Detection is automatic — `$$…$$` / `\(…\)` for maths, a ` ```mermaid ` fence
for diagrams. Set `mathjax: true` or `mermaid: true` in front matter only when
the content arrives by a route the sniff misses, e.g. maths built by an
include. Setting either unnecessarily re-adds a download the site deliberately
removed.

Both CDN URLs are **pinned to exact versions with SRI hashes**. To upgrade,
bump the version *and* recompute the hash:

```bash
curl -sfL <url> | openssl dgst -sha384 -binary | openssl base64 -A
```

A stale hash blocks the script outright, which is the intended failure mode.

---

## 8. Content (posts, projects, publications, talks)

Adding content is not customization and is covered elsewhere — front-matter
contracts and the category taxonomy are in **`CLAUDE.md`** (the operational
source of truth) with the reasoning in
[06-blogging-workflow.md](06-blogging-workflow.md).

Start from `_drafts/new-post-template.md`. Copy it, don't edit it in place.

For research-and-draft help, use the **`blog-writer`** agent
(`.claude/agents/blog-writer.md`) — it researches a topic, drafts or rewrites
against the front-matter contract and the pre-publish checklist, and writes to
`_drafts/` only. Publishing stays a manual step.

---

## 9. After any change

- [ ] `bundle exec jekyll serve -l -H localhost` builds with no errors
- [ ] Section renders correctly at mobile width and desktop
- [ ] **Dark mode checked** — nothing hardcoded a hex
- [ ] Keyboard focus is visible on any interactive element you touched
- [ ] `npm run build:js` run, if `assets/js/` changed
- [ ] `prefers-reduced-motion` still respected, if motion was involved
- [ ] Structural changes go via a feature branch + PR
      ([02-branch-and-workflow-strategy.md](02-branch-and-workflow-strategy.md));
      content changes can go straight to `main`
