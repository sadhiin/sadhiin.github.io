# 08 — Implementation Roadmap

Ties docs 02–07 into one sequenced checklist. Each phase corresponds to a
branch from [02-branch-and-workflow-strategy.md](02-branch-and-workflow-strategy.md)
and is small enough to be its own reviewable PR into `main`. Nothing here
is committed-to-date scheduling — it's dependency order.

> **Status**: Phases 0–6 are complete and merged. **The rebuild is done and
> live** — PR #19 landed on `main` and GitHub Pages has built it. Only Phase 7
> (post-launch actions in GSC and Bing, plus housekeeping) remains, and none of
> it is a code change. Live per-phase status, branches and PR links live in
> [09-migration-tracker.md](09-migration-tracker.md) — this file is the
> definition of each phase, that one is the moving part.

## Phase 0 — Archive (blocking, do first)

- [x] Cut `archive/academic-pages-2026-08` branch + `v1-academic-pages` tag
      ([02](02-branch-and-workflow-strategy.md))
- [x] Add `ARCHIVE.md` note on that branch
- [x] Confirm GitHub Pages **Settings → Pages** source is still `main`
      (unaffected, just a sanity check before touching anything)

## Phase 1 — Design system foundation

Branch: `redesign/design-system`

- [x] Add color/type/spacing tokens as `_sass/theme/_editorial_light.scss` +
      `_editorial_dark.scss` ([03](03-design-system.md))
- [x] Set `site_theme: "editorial"` in `_config.yml`
- [x] Self-host font subsets under `assets/fonts/`, wire into
      `_includes/head/head.html` with preload + `font-display: swap`
- [x] WCAG AA contrast check on all token pairs, both modes — actually run
      during Phase 2; found and fixed two real light-mode failures (`--accent`
      4.04:1 → 4.75:1, visited link 2.93:1 → 7.88:1)
- [x] Build a throwaway style-guide page (not committed / or committed
      under `_drafts/` so it never ships) to visually confirm tokens before
      building real layouts on top of them — `_drafts/style-guide.md`

**Still outstanding**: a human visual check of both colour modes in a real
browser. Every phase since has verified structure (builds, routes, links,
contrast arithmetic) but nobody has looked at the paint.

**Gate to merge**: renders correctly locally in both light/dark, doesn't
touch any live page yet (safe to merge early since nothing opts in until
Phase 2).

## Phase 2 — Core layouts & includes

Branch: `redesign/layouts-and-includes`

- [x] New `_layouts/home.html`
- [x] New `_includes/status-strip.html`, `_includes/facts-table.html`
- [x] Reworked `_includes/masthead.html`, `_includes/footer.html` +
      `_includes/footer/*`
- [x] Reworked `_layouts/single.html`, `_layouts/archive.html`,
      `_includes/archive-single.html`
- [x] `assets/js/theme-toggle.js`, folded into the `npm run build:js`
      pipeline
- [x] Scroll-reveal JS with `prefers-reduced-motion` respected

**Gate to merge**: new layouts exist and render on a couple of test pages,
but old pages haven't switched over yet — low blast radius.

## Phase 3 — Information architecture & homepage

Branch: `redesign/information-architecture`

- [x] `_pages/home.md` created (`layout: home`, `permalink: /`)
      ([05](05-content-migration-plan.md))
- [x] `_pages/about.md` repointed to `/about/`, old `redirect_from` removed
- [x] `_pages/contact.md` created
- [x] `_data/navigation.yml` updated to the new 5-item nav
      ([04](04-information-architecture.md))
- [x] New `_pages/blog.md` index (replaces `/year-archive/` as the primary
      writing entry point) — shipped as `_pages/blog.html`, matching every
      other Liquid-loop index page in the repo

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

- [x] Front-matter conventions from [06](06-blogging-workflow.md)
      documented (e.g. in `CLAUDE.md` or a short `CONTRIBUTING.md` note) —
      landed in `CLAUDE.md`, plus a copy-me scaffold at
      `_drafts/new-post-template.md`
- [x] Publish one real new post through the full new workflow end-to-end as
      a live test of the pipeline (draft → `_posts/` → tags/category →
      `/blog/` index → tag archive), not a synthetic test post —
      `_posts/2026-08-08-silent-failures-rebuilding-this-site.md`
- [x] **Added during the phase**: the `category` taxonomy had nowhere to
      render. Wiring it up was a prerequisite for the pipeline test above
      being meaningful — category strip on `/blog/`, category on archive
      cards, category in the post header, all linking into `/categories/`
- [x] **Added during the phase**: backfilled `excerpt` + `category` onto the
      existing c-RAG post, so both posts satisfy the conventions the same
      docs now call required

**Gate to merge**: a real post exists, proving the authoring loop works
post-redesign.

## Phase 6 — SEO hardening & launch QA

Branch: `redesign/seo-and-launch`

- [x] All items from [07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md)'s
      launch-day checklist — every repo-side item done; the remainder need a
      Bing token or a browser action and belong to Phase 7
- [x] Accessibility pass: keyboard navigation through nav/footer/forms,
      screen-reader landmark check, focus-visible states on the new tokens —
      **Lighthouse accessibility 100 on every page measured**, after fixing
      three real defects it found (see the tracker)
- [x] Lighthouse thresholds met: **SEO 100, Accessibility 100, Best
      Practices 100**, desktop Performance 96–99. **Mobile performance is
      65–84 and does not meet ≥ 90** — one cause, ~500 KB of Font Awesome
      icon CSS and fonts, analysed in [07](07-seo-and-search-console-plan.md)
- [ ] Cross-browser check (Chrome, Safari, Firefox), mobile + desktop
      viewport check — **not done, and not doable from here.** Chrome is
      verified (Lighthouse + screenshots, both colour modes); Safari and
      Firefox need a human at a browser

**Gate to merge**: this PR completes the transition — once merged, `main`
is the new live design with nothing left half-migrated. **Met and merged**
(PR #19), with one gate consciously waived: mobile Lighthouse performance,
below. Nothing is half-migrated — every route a visitor can reach is on the
new design.

**Added during the phase** (none of it optional once found):

- [x] `assets/js/main.min.js` was **4.4 MB** — the bundle included
      `plotly.js-dist-min`, which nothing on the site uses, on every page.
      Dropped from the uglify chain and from `dependencies`: **4.4 MB → 95 KB**
- [x] MathJax and Mermaid loaded from CDNs on every page for content that
      uses neither; now loaded only on pages that need them, pinned to exact
      versions with SRI where the tag allows it
- [x] The `polyfill.io` shim was removed outright — that domain was sold in
      2024 and served malware
- [x] Three accessibility defects fixed: the author sidebar opened every page
      with an `<h3>` before the `<h1>`; two share buttons put white on
      colours measuring 3.65:1 and 4.38:1; "Read more" was the entire
      accessible name of a link
- [x] `_pages/talkmap.html` iframed a map the build excludes — the site's
      last broken internal link

## Phase 7 — Post-launch (ongoing, not a PR)

**Unblocked as of PR #19's merge** — every item below waited on the redesign
being live, and it is. Verified against the deployed site: `sitemap.xml` serves
26 URLs with the ten `/docs/*` entries gone, `og:image` resolves,
`twitter:creator` is `@sadhiin_`, and `main.min.js` is 96 KB.

- [ ] GSC sitemap resubmission + indexing requests for changed URLs
- [ ] Bing Webmaster Tools setup
- [ ] Monitor GSC Coverage report for 2–4 weeks — watch specifically for the
      ten `/docs/*` URLs dropping out of the index now that they 404 and have
      left the sitemap
- [x] Housekeeping: `README.md` replaced — it was still the upstream Academic
      Pages template README ("click *Use this template*", old-theme screenshot,
      upstream CI badges), which [02](02-branch-and-workflow-strategy.md)'s
      cutover checklist called out and no phase had picked up
- [ ] Housekeeping: resolve or delete stale branches
      (`c-rag-blog-update`, `dev`, `docs/migration-idea`, `fixing-seo-issue`,
      `index-issue`, `new-about`, `rewrite-projects`) per
      [02](02-branch-and-workflow-strategy.md). The six merged `redesign/*`
      branches are now deletable too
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
