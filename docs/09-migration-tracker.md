# 09 — Migration Tracker

Living status doc for the portfolio redesign. Update this as work lands —
it's the one place to check "what's decided, what's done, what's left"
without re-reading every plan doc. Everything else in `docs/` (01–08) is
the stable plan; this file is the moving part.

**Last updated**: 2026-08-08

> ✅ **Live-site state: the rebuild is done and deployed.** PRs #13 through
> **#19** are all merged, and GitHub Pages has built `0e9e231`. `main` ships
> the editorial theme, the new layouts/includes, the new information
> architecture, the restyled collection templates, the verified blogging
> pipeline *and* the SEO/launch-QA work. `/` is the designed homepage, not the
> About page. Every page a visitor can reach is on the new design.
>
> **All build phases (0–6) are complete.** Only Phase 7 remains — post-launch
> actions in GSC and Bing, plus housekeeping — and none of it is a code change.
>
> Confirmed against the *live* site, not just a local build: `sitemap.xml`
> serves **26 URLs** with the ten `/docs/*` entries gone (and `/docs/…` now
> 404s), `og:image` resolves to the 58 KB `og-default.png`,
> `twitter:creator` is `@sadhiin_`, and `main.min.js` is **96,797 bytes**.
>
> Rollback if needed: set `site_theme` back to `"default"` in `_config.yml`
> (one-line revert, no other change required). Note this only reverts the
> *paint* — the IA and the content templates are structural now, so reverting
> those means reverting the PRs.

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
| 2 | Core layouts & includes (home, masthead, footer, archive cards) | ✅ Merged to `main` | `redesign/layouts-and-includes` | [#15](https://github.com/sadhiin/sadhiin.github.io/pull/15) |
| 3 | Information architecture & homepage (nav, `/`, `/about/`, `/contact/`, `/blog/`) | ✅ Merged to `main` | `redesign/information-architecture` | [#16](https://github.com/sadhiin/sadhiin.github.io/pull/16) |
| 4 | Content template restyle (portfolio/publications/CV) | ✅ Merged to `main` | `redesign/content-migration` | [#17](https://github.com/sadhiin/sadhiin.github.io/pull/17) |
| 5 | Blogging workflow verification (real post through new pipeline) | ✅ Merged to `main` | `redesign/blogging-workflow` | [#18](https://github.com/sadhiin/sadhiin.github.io/pull/18) |
| 6 | SEO hardening & launch QA | ✅ Merged to `main` | `redesign/seo-and-launch` | [#19](https://github.com/sadhiin/sadhiin.github.io/pull/19) |
| 7 | Post-launch (GSC/Bing submission, monitoring, branch cleanup) | 🟡 Unblocked, not started | — (ongoing) | — |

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
- [x] Visual check of both modes in a real browser — **done in Phase 6**, five phases later than intended. Headless Chrome screenshots of `/` in light and dark confirm the palette, all three typefaces, the status strip, nav, hero and theme toggle render as designed. A human scrolling the whole site on a real phone is still worth doing, but the paint layer is no longer unverified

**Phase 2 — Core layouts & includes (PR #15, merged into `main`)**
- [x] `_layouts/home.html` — hero / facts / work / writing / about / contact, all driven by front matter, each section skipped when its data is absent
- [x] `_includes/status-strip.html`, `_includes/facts-table.html`, `_includes/footer/nav.html`
- [x] Reworked `_includes/masthead.html` (status strip, current-section nav state, `aria-current`) and `_includes/footer.html` (numbered nav, profile links from `_config.yml`, monospace meta)
- [x] Reworked `_layouts/single.html`, `_layouts/archive.html`, `_includes/archive-single.html` for the editorial type system; the 13-branch citation if/elsif chain in both templates collapsed to one test per field
- [x] `_sass/layout/_editorial.scss` — all Phase 2 component styles, imported last in `main.scss` so it restyles the inherited chrome without editing vendor partials
- [x] `assets/js/theme-toggle.js` — theme logic extracted out of `_main.js`, now vanilla (no jQuery), added to the `npm run build:js` chain. Also fixes a latent bug: the old `determineComputedTheme()` referenced an undefined `userPref` and would have thrown
- [x] No-FOUC inline theme snippet in `_includes/head.html` so dark-mode visitors don't get a flash of light paint
- [x] ~~`assets/js/scroll-reveal.js`~~ — removed in the front-end design review (replaced by a CSS-only hero entrance); was: 8px/150ms `IntersectionObserver` reveal, honours `prefers-reduced-motion` (including mid-session changes) and fails open: the hiding CSS is scoped to `html[data-reveal="on"]`, which only JS ever sets
- [x] `_drafts/home-preview.md` — renders `layout: home` locally with placeholder copy, never ships
- [x] `.gitignore` extended for `_site/`, `node_modules/`, `Gemfile.lock`, etc., which Phase 2's build steps now produce in a working checkout

**Phase 3 — Information architecture & homepage (PR #16, merged into `main`)**
- [x] `_pages/home.md` — `layout: home`, `permalink: /`. Real copy, not the
      illustrative placeholders from doc 05: hero eyebrow/tagline, the
      `NOW / FOCUS / OPEN TO` facts, about preview, and the availability line
      are all written from `_pages/cv.md` and `_config.yml`, so nothing on the
      page is invented
- [x] `_pages/about.md` repointed to `/about/`; `redirect_from: [/about/,
      /about.html]` dropped (both are real destinations now, not redirects),
      title/excerpt rewritten so it no longer duplicates the homepage's
      SEO strings
- [x] `_pages/contact.md` — new `/contact/`. `author_profile: false` on this
      one page: the sidebar would list every profile link a second time on the
      page whose entire job is those links
- [x] `_pages/blog.html` — new `/blog/` writing index, replacing
      `/year-archive/` as the nav entry point. Tag chips link into the existing
      `/tags/` archive; `/year-archive/` is linked from the bottom as the
      secondary date view
- [x] `_data/navigation.yml` — nav is now the 5-item list from doc 04
      (Work · Writing · Publications · CV · Contact); `footer_pages` repointed
      to `/blog/` and `/contact/`, replacing the Phase 2 placeholders
- [x] `_includes/contact-details.html` — one contact block shared by the
      homepage `#contact` section and `/contact/`, so the two can't drift.
      Replaces the hardcoded list in `_layouts/home.html`
- [x] `status_line` set in `_config.yml`. Phase 2's fallback derived the strip
      from `author.employer`, which rendered "American International
      University-Bangladesh" — his university, not his current employer
- [x] `_sass/layout/_editorial.scss` — tag-chip strip for `/blog/`;
      `home__hero-actions` → `e-actions` and `home__contact-list` →
      `e-contact-list`, since both are now used outside the homepage
- [x] `_drafts/home-preview.md` deleted — the real `_pages/home.md` exists, and
      doc 05 said to remove the harness once it did
- [x] Verified: `bundle exec jekyll build` clean, all 17 routes 200, **all 55
      internal link targets across the built site resolve** except the
      pre-existing `/files/cv.pdf` (below). Every page has exactly one `<h1>`
      with a unique title/description; the five homepage footer anchors all
      resolve to real section ids; nav `aria-current` lands on the right item

**Two deliberate deviations from the plan docs, both small:**

- Doc 08 said `_pages/blog.md`; it shipped as `_pages/blog.html`. Every other
  index page in this repo (`portfolio`, `publications`, `year-archive`,
  `tag-archive`, `category-archive`) is `.html` for the same reason — the body
  is Liquid loops emitting HTML, which kramdown would otherwise try to parse.
- Doc 05 named the contact partial `page__contact.html`. It shipped as
  `contact-details.html`, because it is *not* page-specific — the homepage
  renders it too, and the name now matches its siblings (`status-strip.html`,
  `facts-table.html`).

**One thing Phase 3 changed in a Phase 2 file, on purpose:** `_layouts/home.html`
now falls back to the most recent portfolio entries when no project carries
`featured: true`. Choosing the featured projects is still Phase 4's job (and
still an open decision below), but the homepage footer links to `#work` on
every visit — without the fallback, that section would not render at all and
Phase 3 would ship a dead anchor. Setting `featured: true` in Phase 4 silently
takes over from the fallback; no further change needed here.

**Contrast fix made during Phase 2** (light mode only; dark mode passed unchanged):

| Token | Was | Now | Why |
|---|---|---|---|
| `--accent` | `#C4571F` | `#B24F1C` | 4.04:1 on `--bg` → **4.75:1**. Same hue/saturation, lightness −3% |
| visited link | `mix(#fff, accent, 20%)` | `mix(#000, accent, 30%)` | 2.93:1 → **7.88:1**; lightening the accent on paper could never reach AA |

All other pairs pass AA in both modes: ink/bg 16.2:1, muted 6.6–8.8:1,
accent-2 5.6–8.2:1, focus ring ≥16:1. `docs/03-design-system.md` has been
updated to record the corrected value rather than leaving doc and code
disagreeing.

**Phase 4 — Content template restyle (open PR)**

- [x] `/portfolio/` rebuilt as the design system's card grid
      (`_includes/portfolio-card.html`, `.e-project-grid`), replacing the flat
      archive list. Featured projects sort to the top of the same grid rather
      than getting a separate section — one grid stays scannable, and the
      "Featured" flag on the card carries the distinction
- [x] `featured: true` set on the four projects doc 05 nominated: DeepCrawl-Chat,
      MediChat, EasyQuery, Fashion Recommendation. This silently takes over from
      the Phase 3 "most recent 4" fallback on the homepage, exactly as planned
- [x] **`tech_stack:` front matter added to all 11 projects** — doc 05's optional
      enhancement, taken. The `**Tech Stack:** …` sentence at the foot of each
      body is now a structured list rendered as chips by one shared include
      (`_includes/tech-stack.html`) on the project grid, the project detail page,
      and the homepage's featured cards. Cards cap the row at 5 and announce the
      overflow (`+3 more`) rather than truncating silently
- [x] `/publications/` restyled: `.archive__subtitle` category headings replace
      the `<h2>` + `<hr />` pair, and the Google Scholar line is a footer note
      rather than a `.wordwrap` div above the content
- [x] `/cv/` restyled via a new `archive_variant: cv` front-matter hook on
      `_layouts/archive.html`, so prose styling reaches the CV without leaking
      into `/portfolio/` and `/publications/`, which share the layout but render
      cards
- [x] `scripts/update_site_from_resume.py` rewritten — see the dedicated section
      below
- [x] Existing post `2025-12-15-corrective-rag.md` verified against the new card
      template: it has no `header.teaser` and no explicit `excerpt`, and renders
      correctly on `/blog/` with the auto-excerpt and no image well
- [x] Verified: `bundle exec jekyll build` clean, `bundle exec jekyll serve`
      up, **36/36 routes 200**, **1036/1036 internal links resolve (0 broken)**,
      0 missing same-page anchors, and **every page has exactly one `<h1>`**
      (was 8 on `/cv/` and 2 on `/cv-json/`). All new components reuse existing
      tokens only — no new colour pairs, so the Phase 2 contrast results still
      hold in both modes

> **Correction, made in Phase 5.** The "every page has exactly one `<h1>`"
> claim above was measured over the 36 routes Phase 4 crawled, which did not
> include the two `/teaching/…` detail pages. Re-run across *every* `.html`
> file in `_site`, those two still emit **4 `<h1>`s each**. They are the
> Academic Pages placeholder stubs already flagged below under "leftover
> placeholder content" — their bodies contain Setext `Heading 1 / ======`
> dummy text. Deleting the two files closes this; no template change is
> involved. Phase 5 confirmed the same result on `main`, so this is
> pre-existing and not a redesign regression.

**Both "pre-existing issues" Phase 2 handed to Phase 4 are now closed**, and
verifying them turned up four more defects on the same pages:

| Issue | Status |
|---|---|
| `/cv-json/` linked to a missing `/files/cv.pdf` (404) | **Fixed.** The button renders only when the file is actually present (`site.static_files` check). Drop a PDF into `files/` and it reappears on its own — on `/cv/` too |
| `/cv/` rendered 8 `<h1>`s (Setext `======` headings) | **Fixed** in `_pages/cv.md` *and* in the script's embedded template, so the next run can't revert it |
| **`/publications/` rendered zero publications** | **Fixed.** `markdown_generator/publications.py` hardcoded `collection: manuscripts` (with a `TODO`), so the one publication had no `category` at all, matched no `publication_category` key, and was `continue`d past in every pass. It now writes `collection: publications` + a `category` column read from the TSV. The template also lists anything uncategorised under "Other" instead of dropping it, so this can't fail silently again |
| Every employer line on `/cv/` rendered as a one-row `<table>` | **Fixed.** `**Askturing.ai** \| *June 2025 - Present*` — kramdown read the unescaped `\|` as a GFM table delimiter. Escaped in both the page and the script |
| `/cv-json/`'s "View Markdown CV" button pointed at `{{ base_path }}` | **Fixed.** That's the site root, so the button sent you to the homepage. Now points at `/cv/` |
| `/cv-json/` rendered 2 `<h1>`s | **Fixed.** `_includes/cv-template.html` emitted its own `<h1>` under the layout's, and put the role in an `<h2>` level with the real section headings. Both are display `<p>`s now |
| Publication detail pages printed the citation and paper link twice | **Fixed.** The generator wrote them into the body *and* the front matter, and `_layouts/single.html` renders the front-matter copy |

**`scripts/update_site_from_resume.py` — the roadmap risk row is now closed.**
Doc 08 flagged that this script would silently regenerate the *old* CV template
the next time anyone ran it. Rather than just re-syncing the embedded string
(which would drift again on the next design change), the script now:

- **preserves `_pages/cv.md`'s existing front matter** and rewrites only the
  resume-derived body. Layout, permalink, `archive_variant` and redirects belong
  to the site design, not the resume, so the script no longer has an opinion
  about them;
- **round-trips every front-matter field the templates read** — `featured` and
  `tech_stack` on projects, `category` on publications. Emitting a subset is
  what silently deleted them before;
- **pins the portfolio slugs** it must keep producing, so a title edit can't
  strand an existing file and break its permalink.

Verified by copying the repo to a scratch directory and running the script
there: `_pages`, `_portfolio`, `_publications`, `_talks` and
`markdown_generator` all come back **byte-identical**.

**Phase 5 — Blogging workflow verification (PR #18, merged into `main`)**

Doc 08 gave this phase two items. Doing the second one honestly required a
third that wasn't in the plan: the `category` taxonomy was fully specified in
doc 06 and rendered *nowhere*, so a post setting `category:` would have proved
nothing about the pipeline.

- [x] **Front-matter conventions documented in `CLAUDE.md`** — the repo's
      existing blog-post template was the pre-redesign one (title/date/
      permalink/tags only). It now carries the full doc-06 contract with
      `excerpt` and `category` marked required, the four-item taxonomy table,
      the 5-step authoring flow and the pre-publish checklist. `CLAUDE.md` was
      chosen over a new `CONTRIBUTING.md` because it's the file already loaded
      into context on every session in this repo
- [x] **`_drafts/new-post-template.md`** — a copy-me scaffold with every field
      pre-filled and annotated. Replaces `_drafts/post-draft.md`, the Academic
      Pages lorem-ipsum placeholder, which additionally carried
      `categories: [Jekyll]` and so injected a bogus "Jekyll" category into
      `/categories/` on every `--drafts` preview
- [x] **Category taxonomy wired into the templates** (not in doc 08's list —
      see above for why it's here):
      a "Browse by category" strip on `/blog/` above the tag strip, driven off
      `site.categories` so a chip can never point at an empty archive;
      the category on each archive card (`.e-card-category`, `--accent-2`);
      and the category in the post header eyebrow, reading `Writing · Deep
      Dive` and linking into `/categories/`. Two `.e-tag-nav` strips now stack
      on `/blog/`, so the second one drops its top border and pulls up to sit
      on the first one's — they read as one rule block, not two boxed cards
- [x] **`excerpt` + `category: "Deep Dive"` backfilled onto the c-RAG post.**
      Phase 4 verified it rendered fine with an *auto* excerpt; doc 06 makes a
      hand-written one required, and it would have been the only post on the
      site not meeting the conventions these docs now state
- [x] **One real post published end-to-end**:
      `_posts/2026-08-08-silent-failures-rebuilding-this-site.md`,
      "Silent Failures I Found While Rebuilding This Site" (`Learning Log`).
      Every technical claim in it was checked against this repo before it was
      written — the `collection: manuscripts` bug, the escaped-pipe kramdown
      tables, the eight `<h1>`s, the two dead buttons, the undefined `userPref`
      in the old theme JS, and the 4.04:1 contrast failure are all real
      defects from this migration, cited from the code and from git history

**Pipeline verified end-to-end**, which is the phase's gate:

| Stage | Result |
|---|---|
| `bundle exec jekyll build` | clean |
| `bundle exec jekyll serve -l -H localhost` | up, **38/38 routes 200** |
| Internal links | **1173 checked, 0 broken** (excluding one pre-existing, below) |
| Same-page anchors | 0 missing |
| Post → `/blog/` index | card renders, category + date + read-time meta |
| Post → `/categories/` | new `Learning Log` heading and chip, count 1 |
| Post → `/tags/` | all 5 new tags produce archive sections |
| Post → `/feed.xml`, `/sitemap.xml` | present in both |
| `<meta name="description">` | uses the hand-written excerpt, not a truncation |
| Title / excerpt budget | 50 / 137 chars (limits: 60 / 155) |
| `<h1>` count | exactly 1 on the new post and on `/blog/` |

No new colour pairs were introduced — `.e-card-category` reuses `--accent-2`,
already contrast-checked in Phase 2 — so the Phase 2 contrast results still
hold in both modes.

**Two pre-existing defects found while verifying, neither caused by Phase 5.**
Both were confirmed present on `main` by building it and running the identical
crawl, and both are handed to Phase 6:

| Issue | Detail |
|---|---|
| `/teaching/2014-spring-teaching-1/` and `…2015…` each render **4 `<h1>`s** | The placeholder stubs' dummy `Heading 1 / ======` bodies. Deleting the two files fixes it — see the placeholder-content section below |
| `/talkmap.html` iframes a missing `/talkmap/map.html` | The map is generated by `talkmap.py`, which has never been run, so the file isn't in the repo. This is the site's only broken internal link. Phase 6 should either run the generator, or drop the page |

**Phase 6 — SEO hardening & launch QA (PR #19, merged into `main`)**

Doc 07's gap table listed five things to fix. All five are done. Verifying
them turned up eight more defects on the same code paths — several of them
larger than anything on the original list — because this was the first phase
to actually *read the rendered output* rather than the templates.

*The five planned gaps:*

- [x] **`site.social` populated.** The old config shipped an empty `social:`
      hash, which is still truthy, so `_includes/seo.html` rendered a Person
      block with `"sameAs": null` on every page — malformed structured data,
      worse than none. Now six real profile URLs, and the block is gated on
      there being at least one
- [x] **Default `og_image`.** `images/og-default.png`, 1200×630, built from
      the editorial tokens and the three self-hosted typefaces. Source and
      regeneration steps live in `scripts/og-image/` so it isn't a mystery
      binary
- [x] **`BlogPosting` JSON-LD** — `_includes/structured-data-post.html`, on
      posts only, with `headline`, `datePublished`, `dateModified`,
      `articleSection`, `keywords`, `image` and a Person author/publisher
- [x] **`breadcrumbs: true`**, with `_includes/breadcrumbs.html` rewritten
      (below)
- [ ] **`bing_site_verification`** — still blank, and it stays blank until
      the Bing Webmaster Tools property exists. Phase 7

*What verifying them turned up:*

| Found | Detail |
|---|---|
| **`main.min.js` was 4.4 MB** | `package.json`'s uglify chain bundled `plotly.js-dist-min` into the site-wide script. Nothing in the repo references Plotly. Every visitor to every page downloaded ~3.5 MB of charting library to render no charts. Removed from the chain and from `dependencies`: **4,635,651 → 96,797 bytes** |
| **`site.og_image` never reached `og:image`** | The template only emitted `og:image` from `page.header.image`/`overlay_image`. So setting `og_image` — the entire point of doc 07's gap #2 — would still have produced no OG image on any page without its own header art, i.e. nearly all of them. Both `og:image` and `twitter:image` now resolve through one shared, absolute-URL value |
| **Twitter/X cards were suppressed entirely** | The whole block was gated on `site.twitter.username`, which was blank. Only `twitter:site`/`twitter:creator` actually need a handle; the card doesn't |
| **`twitter:creator="@Shanjidul Islam Sadhin"`** | The author-handle chain ended in "if you can't find a handle, use the author's *name* as the handle". Posts set `author: Shanjidul Islam Sadhin` and `_data/authors.yml` is still the theme's placeholder, so every post emitted a handle with spaces in it |
| **A bogus `Organization` JSON-LD** | Emitted whenever `og_image` was set, declaring the site an Organization whose `logo` was the 1200×630 social banner. Two competing top-level entities per page, on a personal site, with a wide banner as a logo. Removed — the Person block is the correct entity |
| **10 planning docs were in the live sitemap** | Phase 4 flagged `docs/` as "publicly fetchable… not urgent". It was worse than that: Jekyll rendered each `docs/*.md` as a *page*, so `/docs/09-migration-tracker/` and nine siblings are in `sitemap.xml` on the live site right now — submitted to Google. `docs` and `scripts` are now in `exclude:`; local sitemap drops from 36 URLs to 26 |
| **Breadcrumbs would have shipped broken** | The stock include built crumbs by splitting the URL, so a post at `/posts/2026/08/slug/` produced "Home / Posts / 2026 / 08 / title" with three 404 links — which is what `_config.yml`'s own "expect broken links (especially with breadcrumbs enabled)" comment was warning about. It also switched on `site.categories.type`, but the config key is `category_archive`, so that branch never matched. Rewritten to map to the real IA: Home / Writing / title. Separators are CSS, so the `<ol>` holds only `<li>`s and the BreadcrumbList microdata is valid |
| **`/talkmap.html` — the last broken internal link** | Phase 5 handed this over as "the map has never been generated". It has: `talkmap/map.html` is in the repo. The cause was `_config.yml`'s `exclude:` list dropping the whole `talkmap` directory. It is left excluded on purpose — `talkmap/org-locations.js` still holds Academic Pages sample data ("London School of Testing", "Testing Institute of America"), so publishing the map would put four fabricated talk locations on the site. The iframe is now conditional on the map being in the build, so the page degrades to an explanation instead of a dead frame |

*Accessibility — three real defects, all found by running the audit rather
than reading the CSS:*

| Found | Fix |
|---|---|
| **Every page opened `<h3>` → `<h1>`** | `_includes/author-profile.html` put the author's name in an `<h3>`, and the sidebar precedes `<main>` in the DOM. It names a complementary region, not a document section, so it's a `<p>`; the bold moved to `.author__name` |
| **Two share buttons failed AA** | White on `#1184fe` (Bluesky) measured **3.65:1** and on `#6364ff` (Mastodon) **4.38:1**, both under 4.5:1 for 13.5px text. Darkened to `#0E70D8` (4.85:1) and `#5E5FF2` (4.78:1), same hue and saturation. These are the first contrast failures found *in a browser* — Phases 1–5 checked the palette by arithmetic, and these buttons use theme brand colours, not palette tokens, so the arithmetic never covered them |
| **"Read more" was a whole accessible name** | Identical on every card. The post title now rides in a `.visually-hidden` span *inside* the link — an `aria-label` fixes the accessible name but leaves `textContent` as "Read more", and that's what the audit reads. Visually unchanged |
| `<h4 class="page__share-title">` / `page__related-title` after `<h2>` body headings | "Share on" is a label, not a section heading → `<p>`. "You May Also Enjoy" is a real section → `<h2>`. Every heading level shares one font-family and weight and the classes pin font-size, so both are semantic-only changes |

*Third-party JavaScript:*

MathJax and Mermaid were loading from CDNs on **every page**, for content
that uses neither anywhere on the site — ~400 KB of third-party JS per visit.
They now load only on pages that contain maths or a ` ```mermaid ` block,
detected from the rendered content, with `mathjax: true` / `mermaid: true`
front-matter overrides for anything the sniff misses. Both are pinned to
exact versions instead of floating majors, and MathJax carries an SRI hash.

The `polyfill.io` shim that sat alongside them was deleted rather than made
conditional: that domain was sold in 2024 and began serving malware to sites
embedding it. MathJax 3 doesn't need it.

*Verified:*

- `bundle exec jekyll build` clean; `bundle exec jekyll serve` up
- **38/38 routes return 200**
- **1304 internal link instances across 54 unique targets — 0 broken**, and
  **0 missing same-page anchors**. `/talkmap/map.html`, the last broken link
  on the site, is closed
- **All JSON-LD on all 38 pages parses, with 0 null or empty fields** (was:
  `"sameAs": null` on 35 of them)
- **Lighthouse: Accessibility 100, Best Practices 100, SEO 100** on every
  page measured; desktop Performance 96–99. Mobile Performance 65–84 — see
  below
- Sitemap: 26 URLs, all resolve; `/`, `/about/`, `/blog/`, `/contact/` all
  present; the 10 `/docs/*` entries gone
- `<h1>` count unchanged at exactly 1 per page, except the two `/teaching/`
  placeholder stubs (4 each) — still the open content decision below

**The one gate not met: mobile Lighthouse performance.** Desktop clears ≥90
everywhere. Mobile sits at 65–84, and after the Plotly removal there is a
single cause: Font Awesome. `main.css` is 175 KB compressed, mostly Font
Awesome's icon rules, plus `fa-solid-900.woff2` (153 KB),
`fa-brands-400.woff2` (115 KB) and `academicons.ttf` (66 KB) — about 500 KB
of icon machinery for the ~15 icons the site draws. On simulated slow 4G that
stylesheet is the render-blocking critical path.

Subsetting Font Awesome, or replacing those icons with inline SVG, would fix
it. It is deliberately **not** in this PR: it touches the sidebar, footer and
share row visually, it needs a font-subsetting toolchain, and it is not a
redesign regression — those files were being served exactly the same way
before Phase 1. It wants its own branch and its own before/after screenshots.

**Both colour modes have now been looked at in a browser.** This was the one
open item with real risk behind it, outstanding since Phase 1 and flagged in
every phase since. Headless Chrome screenshots of the homepage in light and
dark confirm the palette, all three typefaces, the status strip, the nav and
the hero render as designed, and that the theme toggle swaps to the moon
icon. That is not the same as a human scrolling the whole site on a phone —
but "nobody has ever seen it" is no longer true.

## What's left to reach full migration

**Nothing. The migration is complete and live.** Every build phase has landed:

- [x] ~~New `_layouts/home.html`, restyled `_layouts/single.html`/`_layouts/archive.html`, new masthead/footer includes~~ (Phase 2 — merged, PR #15)
- [x] ~~`_pages/home.md`, repoint `_pages/about.md` to `/about/`, new `_pages/contact.md`, new `/blog/` index, updated `_data/navigation.yml`~~ (Phase 3 — merged, PR #16)
- [x] ~~Restyle Portfolio/Publications/CV templates, add `featured: true` to chosen projects, update `scripts/update_site_from_resume.py`'s embedded CV template~~ (Phase 4 — merged, PR #17)
- [x] ~~Publish one real post through the new workflow end-to-end~~ (Phase 5 — merged, PR #18)
- [x] ~~SEO gap-fixes: populate `site.social`, default `og_image`, `BlogPosting` JSON-LD, turn on breadcrumbs~~ (Phase 6 — merged, PR #19). `bing_site_verification` needs a token that doesn't exist yet, and the Lighthouse pass is met on desktop but not mobile — both detailed above
- [x] ~~Replace the upstream Academic Pages `README.md`~~ — done post-launch;
      see the audit note below
- [ ] Post-launch: GSC sitemap resubmission + indexing requests, Bing Webmaster Tools setup, stale-branch cleanup (Phase 7)
- [ ] Font Awesome subset / inline-SVG icons — the only thing standing between
      mobile Lighthouse and ≥ 90. New work, discovered in Phase 6, not in the
      original plan; deserves its own branch
- [ ] Cross-browser check in Safari and Firefox — Chrome is covered
      (Lighthouse plus screenshots in both colour modes); the other two need a
      human at a browser

## Open decisions still waiting on you

- [ ] **Homepage copy** — new in Phase 3, and the thing most worth your eyes. Every line on `/` (hero tagline, the three facts, about preview, availability line) plus the masthead `status_line` was written from `_pages/cv.md` and `_config.yml`. Nothing is invented, but "accurate" and "how you'd describe yourself" aren't the same thing — read `_pages/home.md` and rewrite freely, it's all front matter
- [ ] **Featured projects** — Phase 4 set `featured: true` on doc 05's four
  suggested candidates (DeepCrawl-Chat, MediChat, EasyQuery, Fashion
  Recommendation) so the homepage and `/portfolio/` stop guessing. They were
  *suggestions*, never confirmed by you, and the Fashion Recommendation project
  is the weakest of the four for an AI-engineer audience (2022, and the least
  related to the RAG/LLM work the rest of the site is about) — the obvious
  swap is YouTube Video Summarizer (2025). Changing a pick is one line of front
  matter in `_portfolio/*.md`; the script round-trips the flag, so it sticks
- [ ] **The Phase 5 post's prose** — new in Phase 5. Every technical claim in
  `_posts/2026-08-08-silent-failures-rebuilding-this-site.md` was checked
  against this repo's code and git history before it was written, so nothing
  in it is invented. But it is first-person writing under your byline, and
  that is yours to own: rewrite it, retitle it, or delete it. The pipeline it
  was written to prove works either way — and if you delete it, publishing
  anything else through `_drafts/new-post-template.md` re-proves the same
  thing
- [ ] **The default social image's tagline** — new in Phase 6. `images/og-default.png`
  is what appears whenever the site is shared on LinkedIn, X, Slack or
  WhatsApp, and its one line of copy is a rewrite of `author.bio`. Same
  question as the homepage copy, higher stakes: it's the first thing anyone
  sees, and it's baked into a PNG. `scripts/og-image/` rebuilds it from an
  HTML source in seconds
- [x] **Whether to merge Phase 6 with mobile Lighthouse below target** —
  **decided: merged.** PR #19 is on `main` and live. The Font Awesome work
  becomes a follow-up branch rather than a blocker; it stays on the list below
- [ ] **Analytics** — enable GA4/Plausible/Umami or explicitly skip (currently off, not required, flagged in [07](07-seo-and-search-console-plan.md))
- [x] **Taxonomy crawlability** — `/tags/` and `/categories/` are crawlable as
  of Phase 6; they stay out of the sitemap. Resolved, and reversible in one
  line each
- [x] **Contact page shape** — built as a real `/contact/` page, per doc 04's default recommendation. Resolved in Phase 3
- [ ] **Stale branches** — `c-rag-blog-update`, `dev`, `docs/migration-idea`, `fixing-seo-issue`, `index-issue`, `new-about`, `rewrite-projects` — keep, merge anything useful, or delete (Phase 7 housekeeping, not blocking)

## Handed to Phase 6 by Phases 3 and 5 — all resolved

- **`/tags/` and `/categories/` were `Disallow`ed while `/blog/` linked to
  both.** Phase 3 raised it for tags, Phase 5 for categories, and both said
  Phase 6 owns the call. **Decided: both are now crawlable.** They stopped
  being incidental footer links the moment `/blog/` grew two chip strips and
  every post header gained a category link — the primary writing index was
  pointing at pages crawlers were told to ignore. They stay out of
  `sitemap.xml` (`sitemap: false` in their front matter): they are navigation
  *to* content rather than content, so they're found by following links
  rather than announced. Reversible in one line each if you disagree.
- **`/year-archive/` stays `Disallow`ed and `sitemap: false`**, as the
  secondary date view linked from the foot of `/blog/`. Unchanged, and still
  worth your confirmation now that `/blog/` is live.
- **`/talkmap.html`'s broken iframe** — fixed; the cause turned out to be an
  `exclude:` entry rather than a missing file. See the Phase 6 table above.
- **The two `/teaching/…` stubs emitting 4 `<h1>`s each** — still open, and
  still a content-deletion call rather than a template change. See the
  placeholder-content section below.
- **Absolute URLs from the post-header eyebrow and `/blog/` chips** — checked,
  and a non-issue. Lighthouse flagged nothing, and SEO scores 100 on every
  page including `/blog/` and the posts.

## Pre-existing issues found while verifying Phase 2

Both were handed to Phase 4 and **both are fixed** — see the Phase 4 table
above for how. The missing `/files/cv.pdf` was the last *content* link broken
on the site. (Phase 5's wider crawl — every `.html` in `_site`, not just the
route list — later found one more: the `/talkmap/map.html` iframe above.)

- ~~**`/cv-json/` links to a missing `/files/cv.pdf`** (404)~~ — fixed
- ~~**`/cv/` renders 8 `<h1>`s**~~ — fixed, in the page *and* the script

## Leftover Academic Pages placeholder content — needs your call

Phase 4 found three places where the original theme's dummy content is still
being served publicly. None is a redesign regression, and none is fixed here,
because in each case deleting content is your call and not a template change:

- **`_teaching/` holds two template stubs** — "Teaching experience 1",
  "University 1, Department", 2014/2015, "This is a description of a teaching
  experience." They render on `/cv/` under Teaching and on `/teaching/`. A
  recruiter reading your CV sees them. Phase 4 made the CV's Talks/Teaching
  sections skip themselves when their collection is empty, so **deleting the two
  files is all that's needed** — the heading disappears with them.
  Phase 5 added a reason this isn't purely cosmetic: their dummy bodies use
  Setext `Heading 1 / ======` markup, so each stub's detail page ships **4
  `<h1>`s**. They are the only two pages on the site that fail the
  one-`<h1>`-per-page rule every other page now meets.
- **`_data/cv.json` is entirely placeholder data** — "Your Sidebar Name",
  `none@example.org`, "Red Brick University", "Earth". It drives `/cv-json/`,
  a second CV page that duplicates `/cv/`. Phase 4 fixed that page's two broken
  buttons and its duplicate `<h1>`, but the *content* is still fake. Given
  `/cv/` is the real CV, the cleanest answer is probably to delete the whole
  feature (`_pages/cv-json.md`, `_data/cv.json`, `_includes/cv-template.html`,
  `_sass/layout/_json_cv.scss`) — say the word and it goes.
- **`_data/authors.yml`** — noted as dead template content in doc 05, and
  Phase 6 found it isn't quite harmless after all. `_includes/seo.html` looked
  authors up in it, missed (the file still holds "Name Name" and "Name2
  Name2"), and fell through to using the author's *name* as a Twitter handle —
  which is how every post came to advertise
  `twitter:creator="@Shanjidul Islam Sadhin"`. The SEO template no longer
  trusts that fallback, so the file is inert again; deleting it is still safe
  and still your call.
- **`talkmap/org-locations.js`** — found in Phase 6. Four fabricated talk
  locations from the Academic Pages sample data ("London School of Testing",
  "Testing Institute of America 2014 Annual Conference"). Not currently
  published — the `talkmap` directory is excluded from the build — and Phase 6
  made `/talkmap.html` degrade gracefully rather than iframe a 404. But if you
  ever want a real talk map, regenerate this file with `talkmap.py` **before**
  removing that `exclude:` entry, or the site will show four talks that never
  happened.

## Handed to Phase 6 by Phase 4 — resolved

- ~~**`docs/` and `scripts/` are being published.**~~ **Fixed**, and it was
  worse than "publicly fetchable". Jekyll rendered each `docs/*.md` as a page,
  so all ten of them are in `sitemap.xml` on the live site right now — not
  merely reachable, but *submitted to Google*. Both directories are in
  `exclude:` as of Phase 6 and the sitemap drops from 36 URLs to 26. If any
  `/docs/*` URL has already been indexed it will fall out on its own once the
  new sitemap is fetched; worth a glance at GSC Coverage during Phase 7.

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

## Post-launch audit (after #19 merged)

A pass over docs 01–08 against the deployed site, to find anything the plan
called for that no phase actually picked up. Two things, one of them a real
miss:

- **`README.md` was still the upstream Academic Pages template README.** It
  opened "Academic Pages is a GitHub Pages template…", told readers to click
  *Use this template*, showed a screenshot of the old theme, and carried the
  upstream project's CI/stars/forks badges. This is a **planned** item —
  [02](02-branch-and-workflow-strategy.md)'s Step 3 cutover housekeeping says
  "update `README.md` screenshots/description if it shows the old design" —
  that Phases 3–6 each left for someone else. **Replaced.** It now describes
  this site, keeps the local-dev instructions (including the Ruby 3.1
  constraint), points at `docs/` and `CLAUDE.md`, and keeps the Academic
  Pages / Minimal Mistakes attribution and MIT licence note. `README` is in
  `_config.yml`'s `exclude:`, so this is a GitHub-facing file only — nothing
  about the built site changes.

- **`_teaching/2015-spring-teaching-2.md` sets `permalink:
  /teaching/2015-spring-teaching-1`** — the filename says `-2`, the permalink
  says `-1`, so the page builds at the *first* stub's slug pattern and
  `/teaching/2015-spring-teaching-2` is a 404. An upstream template defect,
  pre-existing, and not worth a fix on its own: both files are already slated
  for deletion below, which closes it. Recorded so it isn't rediscovered as
  something new.

Everything else in docs 01–08 is either done, or is one of the explicitly
user-owned decisions listed above. The unticked boxes in
[06](06-blogging-workflow.md) are a per-post authoring checklist, not project
tasks — they're meant to stay unticked.

**Verified live, not just locally:** `sitemap.xml` 26 URLs, zero `/docs/*`
(and `/docs/09-migration-tracker/` now returns 404), `og:image` →
`https://sadhiin.github.io/images/og-default.png` (200, 58 KB),
`twitter:card` `summary_large_image`, `twitter:creator` `@sadhiin_`,
`main.min.js` 96,797 bytes, `robots.txt` serving the Phase 6 rules. The two
`/teaching/…` stubs still emit 4 `<h1>`s each on the live site — the one known
page-level defect remaining, and a content-deletion call.

**Note on branch names**: doc 08 assigns Phase 6 to `redesign/seo-and-launch`,
which is what PR #19 used. It was requested on `redesign/layouts-and-includes`
— the same request Phases 4 and 5 got — but that is Phase 2's branch: already
merged, and four commits *behind* `main`. Building on it would have put every
intervening phase back into the diff as though Phase 6 were reverting it.
