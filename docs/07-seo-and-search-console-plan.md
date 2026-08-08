# 07 — SEO & Search Console Plan

## Starting point: more is already built than it looks like

`_includes/seo.html` (included from `_includes/head/head.html`) already
generates: dynamic `<title>`, meta description (from `page.description` →
`page.excerpt` → `site.description`), canonical URL, Twitter Card tags,
Open Graph tags, `article:published_time` for dated content,
Google/Bing/Alexa/Yandex verification meta tags, and a `Person`/`Organization`
JSON-LD block. `sitemap.xml` is a Liquid template that auto-includes every
page and every `output: true` collection doc not explicitly opted out
(`sitemap: false`). `robots.txt` already disallows the right
utility/taxonomy pages. This is a genuinely solid base — the plan below is
gap-filling and reinforcement, not a rebuild.

> **Phase 6 has closed every gap in the table below** — plus five more that
> only became visible once the tags they affect were actually being emitted.
> See "Launch-day SEO checklist" and the Lighthouse section at the foot of
> this file for what was found and what remains.
>
> **PR #19 is merged and live.** All of it is verifiable on the deployed site:
> `sitemap.xml` serves 26 URLs with the ten `/docs/*` entries gone,
> `og:image` resolves, and `twitter:creator` is `@sadhiin_` rather than the
> author's name with spaces in it. What's left here is the Google/Bing
> submission work in the checklist below, which needs a browser, not a commit.

## Gaps found in the current setup (fix during phase 6)

| Gap | File | Fix |
|---|---|---|
| `site.social` block in `_config.yml` (`social: type / name / links`) is **entirely blank**, but `_includes/seo.html:89-99` renders a `Person` JSON-LD block whenever `site.social` is truthy — today it likely emits a JSON-LD object with an empty/nil `name` and `sameAs`, which is worse than no structured data (search engines may flag malformed structured data in GSC's Enhancements report) | `_config.yml` | Populate `social.type: Person`, `social.name: "Shanjidul Islam Sadhin"`, `social.links:` with the real profile URLs already listed under `author:` (GitHub, Google Scholar, ORCID, ResearchGate, Twitter/X) |
| `og_image` is unset, so any page without a `header.image` (i.e. almost every page — About, Blog index, Publications, CV, Contact) has **no social preview image** | `_config.yml` (`og_image:`), plus a new asset | Design one default 1200×630 OG image using the new design-system tokens ([03-design-system.md](03-design-system.md)) — name/eyebrow/tagline treatment, no per-post specificity needed for the default. Set `og_image: "og-default.png"` |
| No `BlogPosting`/`Article` structured data — only generic `Person`/`Organization` | new `_includes/structured-data-post.html` | Add a JSON-LD block on the post layout (`headline`, `datePublished`, `dateModified` from `last_modified_at`, `author`, `image`) — this is what makes posts eligible for rich blog-post search results |
| `bing_site_verification` unset | `_config.yml` | Register in Bing Webmaster Tools (can import verification from the existing GSC property), paste token in |
| `breadcrumbs: false` in `_config.yml`, `_includes/breadcrumbs.html` exists but unused | `_config.yml` | Now that the IA is genuinely multi-level (`/blog/` → post, `/portfolio/` → project), turn breadcrumbs on — helps both users and SERP breadcrumb rendering |

## Sitemap & robots review (phase 6)

- No structural change needed to `sitemap.xml`'s generation logic — new
  pages (`home.md`, `about.md`, `contact.md`, a new `blog.md` index) are
  automatically included since they're plain `_pages` without
  `sitemap: false`.
- Run `python3 scripts/validate_sitemap.py` against the local build (or
  live site post-deploy) as part of phase-6 QA — it already checks the
  sitemap parses and is non-empty; extend the manual check to confirm the
  new URLs (`/`, `/about/`, `/blog/`, `/contact/`) are present with sane
  `lastmod` values.
- `robots.txt`'s disallow list stays correct as long as `/blog/` (new) is
  **not** added to it — double check this explicitly, since it's easy to
  reflexively disallow a new archive-shaped page the way `/year-archive/`
  is disallowed today. `/blog/` is the primary content index and must stay
  crawlable.

## Structured data plan summary

| Page type | Schema |
|---|---|
| Homepage / About | `Person` (via fixed `site.social`) |
| Blog post | `BlogPosting` (new) |
| Publication | Existing generic handling is fine; optional future enhancement: `ScholarlyArticle` — not required for launch |
| All pages | `BreadcrumbList` once `breadcrumbs: true` is enabled |

## Google Search Console — launch-day actions

The property is already verified (`google_site_verification` set in
`_config.yml`, rendered by `_includes/seo.html:101-103`) — **do not remove
that include/config value** during the redesign, verification breaks
silently if it's dropped from a rewritten `<head>`.

1. After the final `redesign/seo-and-launch` PR merges and GitHub Pages
   rebuilds: in GSC → **Sitemaps**, resubmit
   `https://sadhiin.github.io/sitemap.xml` (forces a fresh crawl signal
   even though the URL itself hasn't changed).
2. In GSC → **URL Inspection**, request indexing individually for `/`,
   `/about/`, `/blog/`, `/contact/` — `/`'s *meaning* changed (was the About
   page, is now a new Home page), so Google needs an explicit nudge to
   recrawl rather than waiting for its normal schedule. Expect the search
   snippet for `sadhiin.github.io` to show stale title/description for a
   few days until recrawled — normal, not a regression to chase.
3. Watch the **Coverage / Pages** report for 2–4 weeks post-launch for new
   404s. Risk is low since every existing collection URL
   (`/posts/…`, `/portfolio/…`, `/publication/…`, `/cv/`) is unchanged —
   only `/` and `/about/` swap meaning and `/contact/`/`/blog/` are net-new.
   If any external site links to the old `/about.html` redirect target,
   confirm it still resolves (see redirect note in
   [05-content-migration-plan.md](05-content-migration-plan.md)).
4. Check **Enhancements** for any structured-data errors/warnings on the
   new `Person`/`BlogPosting` JSON-LD — fix before considering launch done,
   not after.
5. Add the same sitemap to **Bing Webmaster Tools** once
   `bing_site_verification` is set.

## Performance / technical SEO (feeds Core Web Vitals, which affects ranking)

- Keep `compress_html` enabled (already on in `_config.yml`).
- Self-host subset font files with `font-display: swap`, preload only the
  above-the-fold weights (from [03-design-system.md](03-design-system.md))
  — avoids the render-blocking third-party font request and layout shift
  from late-swapping web fonts.
- All new content/portfolio images: reasonable dimensions, compressed
  (WebP where practical), explicit `width`/`height` attributes to prevent
  layout shift, `loading="lazy"` below the fold.
- Keep new JS (theme toggle, scroll-reveal) small and vanilla; fold it into
  the existing `npm run build:js` minify/concat pipeline
  (`assets/js/main.min.js`) rather than adding new unminified `<script>`
  tags — one deferred bundle, not several blocking ones.
- Before merging `redesign/seo-and-launch`, run Lighthouse/PageSpeed
  Insights (mobile + desktop) against a preview build. Target: Performance
  ≥ 90, SEO = 100, Accessibility ≥ 95, Best Practices ≥ 95. Treat this as a
  merge gate for that PR, not a someday-follow-up.

## Analytics — open decision, not committed work

`analytics.provider` is `"false"` in `_config.yml` today. Enabling GA4 (or
a privacy-friendly alternative like Plausible/Umami) would let query data
from GSC be correlated with actual visit/engagement data, which is useful
for iterating on which posts/pages are working. This wasn't explicitly
requested, so it's flagged here as a decision for Sadhin to make explicitly
(and, if yes, which provider) rather than assumed — see
[01-overview-and-decisions.md](01-overview-and-decisions.md)'s non-goals.

## Launch-day SEO checklist

Phase 6 status. Everything that can be done in the repo is done; the four
unticked items need either a credential or an action in someone's browser.

- [x] `site.social` populated, JSON-LD validates — all 38 built pages parse,
      0 null/empty fields. The old block emitted `"sameAs": null` on every
      page
- [x] Default `og_image` created and set — `images/og-default.png`,
      1200×630, source + regeneration steps in `scripts/og-image/`
- [x] `BlogPosting` structured data added to post layout —
      `_includes/structured-data-post.html`
- [ ] `bing_site_verification` set — **needs a token from Bing Webmaster
      Tools**; nothing to write until the property is registered (Phase 7)
- [x] `breadcrumbs: true`, rendering correctly on multi-level pages —
      `_includes/breadcrumbs.html` rewritten; the stock one linked URL
      fragments that aren't pages
- [x] `sitemap.xml` validated — 26 URLs, all 200, `/`, `/about/`, `/blog/`
      and `/contact/` present. Dropped 10 `/docs/*` pages that should never
      have been in it
- [x] `robots.txt` reviewed, `/blog/` confirmed crawlable — and `/tags/` +
      `/categories/` un-disallowed, see below
- [x] Lighthouse thresholds met on desktop — **not on mobile**, see the
      section below for the numbers and the one remaining cause
- [ ] GSC: sitemap resubmitted, key URLs indexing-requested — **now unblocked**:
      PR #19 is merged and Pages has built it, so the live sitemap is already
      the new 26-URL one. This is the next thing to do
- [ ] Bing Webmaster Tools: site added, sitemap submitted — Phase 7
- [ ] Analytics decision made explicitly (enable or consciously skip) —
      still open, still Sadhin's call

## Lighthouse results (Phase 6)

Measured against `bundle exec jekyll serve` on localhost with Lighthouse
12.x, headless Chrome, default mobile preset and `--preset=desktop`.

| Page | Desktop perf | Mobile perf | A11y | Best practices | SEO |
|---|---|---|---|---|---|
| `/posts/…/silent-failures…/` | 96 | 84 | 100 | 100 | 100 |
| `/portfolio/` | 96 | 65 | 100 | 100 | 100 |
| `/blog/` | 96 | 65 | 100 | 100 | 100 |
| `/cv/` | 96 | — | 100 | 100 | 100 |
| `/contact/` | 97 | — | 100 | 100 | 100 |
| `/about/` | 99 | — | 100 | 100 | 100 |

**Accessibility 100, Best Practices 100 and SEO 100 on every page measured**,
which meets the ≥95 / ≥95 / 100 targets above. Desktop performance clears
≥90 everywhere.

**Mobile performance does not clear 90, and one thing is responsible.** After
Phase 6 removed Plotly from the JS bundle (4.4 MB → 95 KB) the remaining
weight is Font Awesome: `main.css` is 175 KB compressed, of which the great
majority is Font Awesome's icon rules, plus `fa-solid-900.woff2` (153 KB),
`fa-brands-400.woff2` (115 KB) and `academicons.ttf` (66 KB) — roughly 500 KB
of icon machinery to draw the ~15 icons the site actually uses. On Lighthouse's
simulated slow-4G mobile profile that stylesheet is the render-blocking
critical path and holds FCP around 4–5 s.

Fixing it means subsetting Font Awesome (or replacing the used icons with
inline SVG) — a contained but real piece of work with visible regression risk
across the sidebar, footer and share row, and large enough to deserve its own
branch rather than riding along in the launch-QA PR. It is **not** a redesign
regression: the same fonts were being served before Phase 1.

> A note on measuring this yourself: run Lighthouse against `jekyll serve`'s
> own build, not against `jekyll build` + `serve --skip-initial-build`. A
> production build hardcodes `https://sadhiin.github.io` into every asset URL,
> so the local page loads the *live* site's CSS and JS and you end up scoring
> production rather than your branch. Phase 6 lost a round of measurements to
> exactly this.

The homepage is the one page with no Lighthouse score: every run returns
`NO_FCP`. It is an instrumentation quirk, not a defect — headless Chrome
screenshots the fully-painted homepage at a 600 ms virtual-time budget, and
its markup and assets are the same as `/about/`, which scores 99.
