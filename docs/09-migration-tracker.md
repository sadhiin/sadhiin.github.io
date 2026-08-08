# 09 — Migration Tracker

Living status doc for the portfolio redesign. Update this as work lands —
it's the one place to check "what's decided, what's done, what's left"
without re-reading every plan doc. Everything else in `docs/` (01–08) is
the stable plan; this file is the moving part.

**Last updated**: 2026-08-08

> ⚠️ **Live-site state**: PRs #13 and #14 are merged, so `main` now ships
> `site_theme: "editorial"`. The deployed site renders the **new palette and
> fonts on the old Academic Pages layouts** — an intentional intermediate
> state, not a bug. It is not visually "finished" until Phase 3 lands the new
> homepage/IA. Rollback if needed: set `site_theme` back to `"default"` in
> `_config.yml` (one-line revert, no other change required).

## Decisions locked in

| Decision | Choice | Doc |
|---|---|---|
| Framework | Stay on Jekyll, no migration | [01](01-overview-and-decisions.md) |
| Branch strategy | Archive current site, rebuild lands on `main` via feature-branch PRs | [02](02-branch-and-workflow-strategy.md) |
| Blog scope | Learning/dev posts stay in `_posts`, tagged/categorized, no new collection | [01](01-overview-and-decisions.md), [06](06-blogging-workflow.md) |
| Design inspiration | Structural ideas from `resources/image.png` (`ahammadnafiz.github.io/portfolio`), own color/type/copy | [03](03-design-system.md) |

## Phase status

| Phase | What | Status | Branch | PR |
|---|---|---|---|---|
| — | Planning docs (this package) | ✅ Merged to `main` | `worktree-portfolio-migration-plan` | [#13](https://github.com/sadhiin/sadhiin.github.io/pull/13) |
| 0 | Archive current Academic Pages site | ✅ Done | `archive/academic-pages-2026-08` + tag `v1-academic-pages` | — (frozen branch, not a PR) |
| 1 | Design-system theme (tokens, palette, fonts) | ✅ Merged to `main` | `redesign/design-system` | [#14](https://github.com/sadhiin/sadhiin.github.io/pull/14) |
| 2 | Core layouts & includes (home, masthead, footer, archive cards) | ✅ Done, in review | `redesign/layouts-and-includes` | [#15](https://github.com/sadhiin/sadhiin.github.io/pull/15) (open) |
| 3 | Information architecture & homepage (nav, `/`, `/about/`, `/contact/`) | ⬜ Not started | `redesign/information-architecture` | — |
| 4 | Content template restyle (portfolio/publications/CV) | ⬜ Not started | `redesign/content-migration` | — |
| 5 | Blogging workflow verification (real post through new pipeline) | ⬜ Not started | `redesign/blogging-workflow` | — |
| 6 | SEO hardening & launch QA | ⬜ Not started | `redesign/seo-and-launch` | — |
| 7 | Post-launch (GSC/Bing submission, monitoring, branch cleanup) | ⬜ Not started | — (ongoing) | — |

Full definition of each phase: [08-implementation-roadmap.md](08-implementation-roadmap.md).

## Done so far (detail)

**Planning (PR #13)**
- [x] All 8 plan docs + README index written (`docs/01`–`08`)

**Phase 0 — Archive**
- [x] `archive/academic-pages-2026-08` branch cut from `main`
- [x] `v1-academic-pages` tag on the exact frozen commit
- [x] `ARCHIVE.md` note added to the archive branch
- [x] Confirmed GitHub Pages still points at `main` (unaffected)

**Phase 1 — Design system (PR #14, merged into `main`)**
- [x] `_sass/theme/_editorial_light.scss` + `_editorial_dark.scss` — warm-paper/rust/teal palette, both modes, same `--global-*` contract as existing themes
- [x] `_config.yml`: `site_theme: "editorial"`
- [x] Self-hosted Fraunces/Inter/IBM Plex Mono, latin-subset `woff2`, under `assets/fonts/editorial/`
- [x] Preload tags for above-the-fold fonts in `_includes/head.html`
- [x] `_sass/include/_tokens.scss` — spacing/type-scale/motion custom properties
- [x] `_drafts/style-guide.md` — local-only token preview page
- [x] Verified full `main.scss` import chain compiles clean via `dart-sass`
- [x] WCAG AA contrast check on the token pairs — **done in Phase 2**, and it found two real failures in light mode (see below)
- [ ] **Still outstanding**: human visual check of both modes in a real browser. Phase 2 verified the site builds and serves, every route returns 200, and every internal link resolves — but "does it actually look right" still needs your eyes

**Phase 2 — Core layouts & includes (PR #15, open)**
- [x] `_layouts/home.html` — hero / facts / work / writing / about / contact, all driven by front matter, each section skipped when its data is absent
- [x] `_includes/status-strip.html`, `_includes/facts-table.html`, `_includes/footer/nav.html`
- [x] Reworked `_includes/masthead.html` (status strip, current-section nav state, `aria-current`) and `_includes/footer.html` (numbered nav, profile links from `_config.yml`, monospace meta)
- [x] Reworked `_layouts/single.html`, `_layouts/archive.html`, `_includes/archive-single.html` for the editorial type system; the 13-branch citation if/elsif chain in both templates collapsed to one test per field
- [x] `_sass/layout/_editorial.scss` — all Phase 2 component styles, imported last in `main.scss` so it restyles the inherited chrome without editing vendor partials
- [x] `assets/js/theme-toggle.js` — theme logic extracted out of `_main.js`, now vanilla (no jQuery), added to the `npm run build:js` chain. Also fixes a latent bug: the old `determineComputedTheme()` referenced an undefined `userPref` and would have thrown
- [x] No-FOUC inline theme snippet in `_includes/head.html` so dark-mode visitors don't get a flash of light paint
- [x] `assets/js/scroll-reveal.js` — 8px/150ms `IntersectionObserver` reveal, honours `prefers-reduced-motion` (including mid-session changes) and fails open: the hiding CSS is scoped to `html[data-reveal="on"]`, which only JS ever sets
- [x] `_drafts/home-preview.md` — renders `layout: home` locally with placeholder copy, never ships
- [x] `.gitignore` extended for `_site/`, `node_modules/`, `Gemfile.lock`, etc., which Phase 2's build steps now produce in a working checkout

**Contrast fix made during Phase 2** (light mode only; dark mode passed unchanged):

| Token | Was | Now | Why |
|---|---|---|---|
| `--accent` | `#C4571F` | `#B24F1C` | 4.04:1 on `--bg` → **4.75:1**. Same hue/saturation, lightness −3% |
| visited link | `mix(#fff, accent, 20%)` | `mix(#000, accent, 30%)` | 2.93:1 → **7.88:1**; lightening the accent on paper could never reach AA |

All other pairs pass AA in both modes: ink/bg 16.2:1, muted 6.6–8.8:1,
accent-2 5.6–8.2:1, focus ring ≥16:1. `docs/03-design-system.md` has been
updated to record the corrected value rather than leaving doc and code
disagreeing.

## What's left to reach full migration

Everything in Phases 2–7 of [08-implementation-roadmap.md](08-implementation-roadmap.md), specifically:

- [x] ~~New `_layouts/home.html`, restyled `_layouts/single.html`/`_layouts/archive.html`, new masthead/footer includes~~ (Phase 2 — done, in PR #15)
- [ ] `_pages/home.md`, repoint `_pages/about.md` to `/about/`, new `_pages/contact.md`, new `/blog/` index, updated `_data/navigation.yml` (Phase 3). Also repoint `_data/navigation.yml`'s `footer_pages` — Phase 2 pointed "Writing" at `/year-archive/` and used CV as the 4th item so the footer had no dead links before `/blog/` and `/contact/` exist
- [ ] Restyle Portfolio/Publications/CV templates, add `featured: true` to chosen projects, update `scripts/update_site_from_resume.py`'s embedded CV template (Phase 4)
- [ ] Publish one real post through the new workflow end-to-end (Phase 5)
- [ ] SEO gap-fixes: populate `site.social`, default `og_image`, `BlogPosting` JSON-LD, `bing_site_verification`, turn on breadcrumbs, Lighthouse pass (Phase 6, full checklist in [07](07-seo-and-search-console-plan.md))
- [ ] Post-launch: GSC sitemap resubmission + indexing requests, Bing Webmaster Tools setup, stale-branch cleanup (Phase 7)

## Open decisions still waiting on you

- [ ] **Featured projects** — which 3–4 `_portfolio` entries get `featured: true` on the homepage (candidates suggested in [05](05-content-migration-plan.md), not confirmed)
- [ ] **Analytics** — enable GA4/Plausible/Umami or explicitly skip (currently off, not required, flagged in [07](07-seo-and-search-console-plan.md))
- [ ] **Contact page shape** — confirmed as a real `/contact/` page (default recommendation), no objection raised yet
- [ ] **Stale branches** — `c-rag-blog-update`, `dev`, `docs/migration-idea`, `fixing-seo-issue`, `index-issue`, `new-about`, `rewrite-projects` — keep, merge anything useful, or delete (Phase 7 housekeeping, not blocking)

## Pre-existing issues found while verifying Phase 2

Neither is caused by the redesign; both are noted here so they don't get
rediscovered later.

- **`/cv-json/` links to a missing `/files/cv.pdf`** (404). The file simply
  isn't in `files/`. Either add the PDF or drop the button — Phase 4 owns the
  CV page, so it belongs there.
- **`/cv/` renders 8 `<h1>`s.** `_pages/cv.md` uses Setext `======` under
  each section name, which is markdown for H1, so every section competes with
  the page title. Bad for SEO and screen-reader outlines. Not fixed here on
  purpose: `scripts/update_site_from_resume.py` regenerates that file, so the
  fix has to land alongside the script update that Phase 4 already owns —
  otherwise the next run silently reverts it.

## Local toolchain note

`bundle exec jekyll serve` needs **Ruby 3.1**. The repo's `github-pages` gem
pins Jekyll 3.9 / Liquid 4.0.3, and Liquid 4.0.3 calls `Object#tainted?`,
which Ruby removed in 3.2 — so 3.2+ dies with `undefined method 'tainted?'`,
and macOS system Ruby 2.6 is too old to resolve the `Gemfile` at all.
Installed via `brew install ruby@3.1`; it's keg-only, so it doesn't shadow
system Ruby:

```
export PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH"
bundle install
bundle exec jekyll serve -l -H localhost --drafts
```

## PRs open right now

- [#15 — redesign: core layouts & includes (Phase 2)](https://github.com/sadhiin/sadhiin.github.io/pull/15) — needs your browser-eyeball pass on both modes before merge
