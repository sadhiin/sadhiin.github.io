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

- [ ] `site.social` populated, JSON-LD validates (test with Google's Rich
      Results Test)
- [ ] Default `og_image` created and set
- [ ] `BlogPosting` structured data added to post layout
- [ ] `bing_site_verification` set
- [ ] `breadcrumbs: true`, rendering correctly on multi-level pages
- [ ] `sitemap.xml` validated (`scripts/validate_sitemap.py` + manual URL
      spot-check)
- [ ] `robots.txt` reviewed, `/blog/` confirmed crawlable
- [ ] Lighthouse/PageSpeed thresholds met
- [ ] GSC: sitemap resubmitted, key URLs indexing-requested
- [ ] Bing Webmaster Tools: site added, sitemap submitted
- [ ] Analytics decision made explicitly (enable or consciously skip)
