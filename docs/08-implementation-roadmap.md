# 08 — Implementation Roadmap

Ties docs 02–07 into one sequenced checklist. Each phase corresponds to a
branch from [02-branch-and-workflow-strategy.md](02-branch-and-workflow-strategy.md)
and is small enough to be its own reviewable PR into `main`. Nothing here
is committed-to-date scheduling — it's dependency order.

## Phase 0 — Archive (blocking, do first)

- [ ] Cut `archive/academic-pages-2026-08` branch + `v1-academic-pages` tag
      ([02](02-branch-and-workflow-strategy.md))
- [ ] Add `ARCHIVE.md` note on that branch
- [ ] Confirm GitHub Pages **Settings → Pages** source is still `main`
      (unaffected, just a sanity check before touching anything)

## Phase 1 — Design system foundation

Branch: `redesign/design-system`

- [ ] Add color/type/spacing tokens as `_sass/theme/_editorial_light.scss` +
      `_editorial_dark.scss` ([03](03-design-system.md))
- [ ] Set `site_theme: "editorial"` in `_config.yml`
- [ ] Self-host font subsets under `assets/fonts/`, wire into
      `_includes/head/head.html` with preload + `font-display: swap`
- [ ] WCAG AA contrast check on all token pairs, both modes
- [ ] Build a throwaway style-guide page (not committed / or committed
      under `_drafts/` so it never ships) to visually confirm tokens before
      building real layouts on top of them

**Gate to merge**: renders correctly locally in both light/dark, doesn't
touch any live page yet (safe to merge early since nothing opts in until
Phase 2).

## Phase 2 — Core layouts & includes

Branch: `redesign/layouts-and-includes`

- [ ] New `_layouts/home.html`
- [ ] New `_includes/status-strip.html`, `_includes/facts-table.html`
- [ ] Reworked `_includes/masthead.html`, `_includes/footer.html` +
      `_includes/footer/*`
- [ ] Reworked `_layouts/single.html`, `_layouts/archive.html`,
      `_includes/archive-single.html`
- [ ] `assets/js/theme-toggle.js`, folded into the `npm run build:js`
      pipeline
- [ ] Scroll-reveal JS with `prefers-reduced-motion` respected

**Gate to merge**: new layouts exist and render on a couple of test pages,
but old pages haven't switched over yet — low blast radius.

## Phase 3 — Information architecture & homepage

Branch: `redesign/information-architecture`

- [ ] `_pages/home.md` created (`layout: home`, `permalink: /`)
      ([05](05-content-migration-plan.md))
- [ ] `_pages/about.md` repointed to `/about/`, old `redirect_from` removed
- [ ] `_pages/contact.md` created
- [ ] `_data/navigation.yml` updated to the new 5-item nav
      ([04](04-information-architecture.md))
- [ ] New `_pages/blog.md` index (replaces `/year-archive/` as the primary
      writing entry point)

**Gate to merge**: this is the first PR where the live homepage actually
changes — do a full manual click-through of every nav item, every footer
link, mobile + desktop, before merging.

## Phase 4 — Content template restyle

Branch: `redesign/content-migration`

- [x] Portfolio index/detail restyled, `featured: true` added to chosen
      projects ([05](05-content-migration-plan.md))
- [x] Publications index/detail restyled
- [x] CV page restyled; `scripts/update_site_from_resume.py` template
      block updated to match
- [x] Existing post (`2025-12-15-corrective-rag.md`) checked against new
      card template (no-cover-image fallback verified)

**Gate to merge**: every collection page (portfolio/publications/CV/blog
post) visually matches the new design system.

## Phase 5 — Blogging workflow verification

Branch: `redesign/blogging-workflow`

- [ ] Front-matter conventions from [06](06-blogging-workflow.md)
      documented (e.g. in `CLAUDE.md` or a short `CONTRIBUTING.md` note)
- [ ] Publish one real new post through the full new workflow end-to-end as
      a live test of the pipeline (draft → `_posts/` → tags/category →
      `/blog/` index → tag archive), not a synthetic test post

**Gate to merge**: a real post exists, proving the authoring loop works
post-redesign.

## Phase 6 — SEO hardening & launch QA

Branch: `redesign/seo-and-launch`

- [ ] All items from [07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md)'s
      launch-day checklist
- [ ] Cross-browser check (Chrome, Safari, Firefox), mobile + desktop
      viewport check
- [ ] Accessibility pass: keyboard navigation through nav/footer/forms,
      screen-reader landmark check, focus-visible states on the new tokens
- [ ] Lighthouse/PageSpeed thresholds met (Performance ≥ 90, SEO 100,
      Accessibility ≥ 95, Best Practices ≥ 95)

**Gate to merge**: this PR completes the transition — once merged, `main`
is the new live design with nothing left half-migrated.

## Phase 7 — Post-launch (ongoing, not a PR)

- [ ] GSC sitemap resubmission + indexing requests for changed URLs
- [ ] Bing Webmaster Tools setup
- [ ] Monitor GSC Coverage report for 2–4 weeks
- [ ] Housekeeping: resolve or delete stale branches
      (`c-rag-blog-update`, `dev`, `docs/migration-idea`, `fixing-seo-issue`,
      `index-issue`, `new-about`, `rewrite-projects`) per
      [02](02-branch-and-workflow-strategy.md)
- [ ] Establish a posting cadence (even "one Learning Log post every 2
      weeks" is enough to keep `/blog/` and the GSC index meaningfully
      fresh) — a process note, not a code task

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| `main` breaks mid-rebuild since GitHub Pages deploys straight from it | Phases 1–2 don't touch live pages; Phases 3–6 are each fully manually verified locally (`bundle exec jekyll serve -l -H localhost`) before merge, per existing `CLAUDE.md` workflow |
| `/`'s meaning changing (About → Home) causes a temporary SEO snippet mismatch in search results | Expected and time-boxed — mitigated by immediate GSC indexing requests at launch ([07](07-seo-and-search-console-plan.md)); not a real regression, just a lag |
| `scripts/update_site_from_resume.py` silently regenerates the *old* CV template next time it's run, undoing Phase 4's restyle | **Closed in Phase 4.** The script now preserves `_pages/cv.md`'s existing front matter instead of overwriting it, and round-trips every field the templates read (`featured`, `tech_stack`, `category`). Verified by running it against a copy of the repo: every file it writes comes back byte-identical |
| Reference-site inspiration drifts into literal copying under time pressure | [03-design-system.md](03-design-system.md) locks distinct color/type tokens and copy up front — treat any implementation that reuses the reference's actual hex values, fonts, or copy as a bug, not a style choice |
| GitHub's built-in Pages build only allows the `github-pages` gem's whitelisted plugins | No new plugins are introduced by this plan — everything (theme switching, structured data, breadcrumbs, fonts, JS) is achievable with Liquid/Sass/vanilla JS already available in this repo's existing toolchain |
