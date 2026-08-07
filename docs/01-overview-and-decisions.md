# 01 — Overview & Decisions

## Current state (as of 2026-08-08)

- **Stack**: Jekyll (`github-pages` gem, Ruby, vanilla GitHub Pages build —
  no `.github/workflows`, no custom Actions deploy). Theme is a locally
  vendored fork of **Academic Pages** (a Minimal Mistakes derivative).
- **Content model**: Jekyll collections — `_posts` (1 post so far,
  `2025-12-15-corrective-rag.md`), `_publications`, `_portfolio` (10
  projects), `_talks`, `_teaching`, plus static `_pages`
  (`about.md` as the homepage via `permalink: /`, `cv.md`, `portfolio.html`,
  `publications.html`, `talks.html`, `teaching.html`, `talkmap.html`,
  archive/taxonomy pages, `404.md`).
- **Automation already in place**: `scripts/update_site_from_resume.py`
  regenerates `_pages/cv.md` from resume data;
  `scripts/cv_markdown_to_json.py` / `_data/cv.json` power a JSON-CV view;
  `scripts/validate_sitemap.py` smoke-tests the live sitemap;
  `markdown_generator/` converts BibTeX/TSV into `_publications` /
  `_talks` entries.
- **SEO groundwork already in place**: `sitemap.xml` (Liquid-generated),
  `robots.txt`, `google_site_verification` set in `_config.yml`,
  `_includes/seo.html`. `bing_site_verification`, `analytics.provider`, and
  `og_image` are present in config but unset.
- **Design**: default Academic Pages "air"/"default" skin — light theme,
  system sans/serif stack, sidebar author profile, dense CV-style layout.
  Functional and information-dense, but reads as an academic CV, not a
  personal/engineering portfolio.

## What the user asked for

1. Archive the current Academic Pages site so it isn't lost — move it to its
   own branch.
2. Ship a redesigned, **deployed** personal portfolio at `sadhiin.github.io`,
   whose color palette and visual style take **inspiration** from the
   reference dropped in `resources/` (`resources/image.png`,
   `resources/url.tx` → `ahammadnafiz.github.io/portfolio`), *without*
   copying it outright.
3. Keep — and grow — the ability to publish new pages/blog posts about
   learning and development, going forward.
4. A full multi-page site (not a single scrolling page) with complete SEO:
   Google Search Console indexing, sitemap, structured data, social
   previews, etc.

## Reference site read (what "inspired by" means concretely)

`resources/image.png` (a screenshot of `ahammadnafiz.github.io/portfolio`)
shows:

- A warm gradient photographic border framing a light, graph-paper-textured
  canvas.
- A rotating monospace uppercase status ticker directly under the browser
  chrome (`IN EUROPE / OPEN TO ML / AI ENGINEERING ROLES / …`).
- A page header block with two small monospace uppercase labels
  (role, left; location + local time, right).
- A huge serif display wordmark (the person's handle) as the dominant
  element.
- A two-line serif/humanist pull-quote sentence describing what they build.
- A short prose bio paragraph, left-aligned, narrow measure.
- A compact key/value facts strip (`NOW` / `BEFORE` / `FOCUS` / `GOAL`) —
  hairline-divided rows, monospace labels + regular values.
- A footer bar with numbered section jump links (`01 About · 02 Skills · 03
  Work · 04 Contact`) and a `SCROLL ↓` affordance.

This plan borrows the **structural ideas** — monospace label + serif display
pairing, hairline-divided facts strip, numbered section navigation, high
information density delivered with a lot of whitespace and restrained color —
and reinterprets them with:

- A **different, original color palette** (see
  [03-design-system.md](03-design-system.md)) — not the same gradient,
  not the same grey.
- **Sadhin's own name, copy, and content structure** (e.g. facts strip uses
  his actual "Now / Focus / Goal" data, not a re-arrangement of the
  reference's wording).
- A genuine **multi-page** architecture (About, Blog, Publications,
  Portfolio, CV, Contact as real pages/URLs) rather than the reference's
  single anchor-scrolled page — because ongoing blogging and SEO both need
  real, independently-indexable URLs.

## Decisions already made (do not re-litigate without reason)

| Decision | Choice | Why |
|---|---|---|
| Framework | **Stay on Jekyll** | Zero migration risk, keeps native GitHub Pages deploy (no Actions needed), keeps every existing script/collection/SEO asset working. Design ambition is achievable in CSS alone — no framework change required to get an editorial, dark-capable, typographic redesign. |
| Repo/branch strategy | **Archive current `main`, rebuild happens on branches merged back into `main`** | `main` is what GitHub Pages deploys to `sadhiin.github.io` from. The current site is frozen on an archive branch first; the redesign then lands on `main` via normal feature-branch PRs so the archive step is a one-time, low-risk snapshot rather than an ongoing parallel branch to maintain. |
| Content model | **Keep existing collections** (`_posts`, `_publications`, `_portfolio`, `_talks`, `_teaching`), restyle their templates | The IA the user wants (blog + publications + portfolio + CV + about) already maps 1:1 onto these collections. Rebuilding the collection structure would be churn with no benefit. |
| Blog scope | **Learning/dev-thought posts live in `_posts`** alongside existing posts, distinguished by tags/category, not a new collection | Keeps one feed, one sitemap section, one RSS feed (`jekyll-feed` already installed) — simpler for both SEO and authoring. See [06-blogging-workflow.md](06-blogging-workflow.md). |

## Non-goals

- Not adopting a different theme/generator (Chirpy, Astro, Next.js, Hugo).
  A prior exploratory branch (`docs/migration-idea`) sketched a Chirpy
  migration — that direction is **superseded** by this plan; the branch can
  stay as historical reference or be deleted once this plan is agreed.
- Not redesigning the CV/resume automation pipeline
  (`scripts/update_site_from_resume.py`, `cv_markdown_to_json.py`) — only
  its output template/layout changes to match the new design system.
- Not standing up analytics/comments unless explicitly requested — these are
  called out as optional follow-ups in
  [07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md),
  not committed work.
