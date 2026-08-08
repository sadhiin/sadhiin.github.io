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
| 2 | Core layouts & includes (home, masthead, footer, archive cards) | 🟡 Next up | `redesign/layouts-and-includes` | — |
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
- [ ] **Still outstanding (now live, so worth doing soon)**: WCAG AA contrast check on the token pairs — no accessible contrast-checker tool in this environment
- [ ] **Still outstanding**: full local `bundle exec jekyll serve` visual check in both light and dark mode (sandbox has no working Ruby/Bundler toolchain for this repo's `Gemfile`) — needs to happen on your machine

## What's left to reach full migration

Everything in Phases 2–7 of [08-implementation-roadmap.md](08-implementation-roadmap.md), specifically:

- [ ] New `_layouts/home.html`, restyled `_layouts/single.html`/`_layouts/archive.html`, new masthead/footer includes (Phase 2)
- [ ] `_pages/home.md`, repoint `_pages/about.md` to `/about/`, new `_pages/contact.md`, new `/blog/` index, updated `_data/navigation.yml` (Phase 3)
- [ ] Restyle Portfolio/Publications/CV templates, add `featured: true` to chosen projects, update `scripts/update_site_from_resume.py`'s embedded CV template (Phase 4)
- [ ] Publish one real post through the new workflow end-to-end (Phase 5)
- [ ] SEO gap-fixes: populate `site.social`, default `og_image`, `BlogPosting` JSON-LD, `bing_site_verification`, turn on breadcrumbs, Lighthouse pass (Phase 6, full checklist in [07](07-seo-and-search-console-plan.md))
- [ ] Post-launch: GSC sitemap resubmission + indexing requests, Bing Webmaster Tools setup, stale-branch cleanup (Phase 7)

## Open decisions still waiting on you

- [ ] **Featured projects** — which 3–4 `_portfolio` entries get `featured: true` on the homepage (candidates suggested in [05](05-content-migration-plan.md), not confirmed)
- [ ] **Analytics** — enable GA4/Plausible/Umami or explicitly skip (currently off, not required, flagged in [07](07-seo-and-search-console-plan.md))
- [ ] **Contact page shape** — confirmed as a real `/contact/` page (default recommendation), no objection raised yet
- [ ] **Stale branches** — `c-rag-blog-update`, `dev`, `docs/migration-idea`, `fixing-seo-issue`, `index-issue`, `new-about`, `rewrite-projects` — keep, merge anything useful, or delete (Phase 7 housekeeping, not blocking)

## PRs open right now

None. #13 and #14 are merged; Phase 2 (`redesign/layouts-and-includes`) is
the next PR to open.
