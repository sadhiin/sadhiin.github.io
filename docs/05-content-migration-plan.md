# 05 — Content Migration Plan

How today's actual files map onto the new IA from
[04-information-architecture.md](04-information-architecture.md). Nothing
here is a content rewrite of substance — it's front-matter/placement changes
plus a small number of genuinely new files.

## `_pages/about.md` → split into two files

Today: `_pages/about.md` has `permalink: /` and `redirect_from: [/about/,
/about.html]` — it *is* the homepage.

Change:
1. **New `_pages/home.md`** — `permalink: /`, `layout: home` (new layout
   from [03-design-system.md](03-design-system.md)). Front matter carries
   the structured homepage content as data so the layout can render it
   without hardcoding copy in HTML:
   ```yaml
   ---
   layout: home
   permalink: /
   title: "Shanjidul Islam Sadhin — AI Engineer"
   excerpt: "AI Engineer building production-ready multimodal & RAG systems. Portfolio, writing, and publications."
   hero_eyebrow: "AI ENGINEER — RAG · LLM AGENTS · MLOPS"
   hero_tagline: "I build retrieval and agent systems that hold up outside a notebook."
   facts:
     - label: "NOW"
       value: "AI Engineer, Askturing.ai"
     - label: "FOCUS"
       value: "RAG · LLM Agents · MLOps"
     - label: "OPEN TO"
       value: "ML/AI roles & research collaboration"
   featured_portfolio: 4   # how many `featured: true` projects to show
   featured_posts: 3
   ---
   ```
   (Values above are illustrative — pull real current status from
   `_config.yml`'s existing `author.bio`/`employer` fields and confirm
   wording with Sadhin during implementation.)
2. **`_pages/about.md` stays, but changes**: `permalink: /about/`, drop the
   `redirect_from: [/about/, /about.html]` block (those paths are now real
   destinations, not redirects), keep all existing prose body content
   as-is — it already reads as a solid full bio. Add `last_modified_at`
   bump when edited.
3. Add `redirect_from: [/about.html]` only if that literal `.html` URL was
   ever indexed/linked externally (check Search Console's existing coverage
   report during phase 6 before deciding — see
   [07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md)).

## `_data/navigation.yml`

Replace `main:` list per
[04-information-architecture.md](04-information-architecture.md)'s nav
table. Keep the commented-out `Talks`/`Teaching` entries as-is (already
intentionally hidden).

## New `_pages/contact.md`

New file, `permalink: /contact/`, `layout: single` (or a small dedicated
`contact` layout if the design needs a distinct one-CTA-only shape — start
with `single` + a `page__contact.html` include, only split into a full
layout if that include grows complex). Content: short intro line, mailto
link, resume/CV link (`/cv/`), social icons (reuses the same author data
already in `_config.yml`, no new data source needed).

## `_portfolio/*.md` — add a `featured` flag

Add `featured: true` to the 3–4 strongest projects (candidates based on
current content: `deepcrawl-chat-intelligent-web-crawler-and-rag-system.md`,
`medichat-assistant.md`, `easyquery-conversational-database-query-system.md`,
`fashion-recommendation-system-using-resnet-50.md` — confirm final picks
with Sadhin). No other front-matter changes needed — existing fields
(`title`, `excerpt`, `collection: portfolio`, `date`) already work with the
new card template. Optional enhancement: add a `tech_stack:` array field
(currently tech stack is inline body text as `**Tech Stack:** …`) so the
restyled card can render stack chips structurally — nice-to-have, not
required for launch.

## `_publications/*.md`

No structural change — restyle the existing `_layouts/single.html` /
`_includes/archive-single.html` rendering only. `publication_category`
grouping in `_config.yml` (`books`/`manuscripts`/`conferences`) stays as-is.

## `_pages/cv.md` + `scripts/update_site_from_resume.py`

- Template restyle only (new CSS via the design system); URL (`/cv/`),
  `layout: archive`/`cv-layout`, and the `redirect_from: [/resume]` stay
  unchanged.
- **Action required**: `scripts/update_site_from_resume.py` regenerates
  `_pages/cv.md` from an embedded template string — when the CV
  layout/partials are restyled, update the front-matter block embedded in
  that script too, so the next time it's run it doesn't clobber the new
  front matter back to the old shape. Flag this explicitly in the phase-4
  PR description so it isn't missed silently (it won't show up as a broken
  page today — it'll silently regress the *next* time the script runs).

## Existing blog post — `_posts/2025-12-15-corrective-rag.md`

Already has clean front matter (`title`, `date`, `permalink`, `author`,
`sitemap: true`, `tags`). Matches the conventions defined in
[06-blogging-workflow.md](06-blogging-workflow.md) already — no changes
needed beyond whatever the new post-card template expects (e.g. if the
design adds a `header.teaser` cover-image slot, either add one image for
this post or make the template degrade gracefully with no image — prefer
the latter so future quick posts aren't blocked on producing cover art).

## `_talks`, `_teaching`

Unchanged, stay out of nav (per existing commented-out nav entries and
[04-information-architecture.md](04-information-architecture.md)).

## `_data/authors.yml`

Currently placeholder/template content (`Name Name`, `Name2 Name2` —
leftover from the Academic Pages starter, unused since posts use the
simple `author: Shanjidul Islam Sadhin` string field rather than the
multi-author lookup this file supports). Leave as-is unless multi-author
posts are ever needed — not in scope here, just noting it's dead template
content, not a migration blocker.

## `robots.txt`

Current disallow list already excludes `/year-archive/`, `/tags/`,
`/categories/`, `/page-archive/`, `/collection-archive/` — i.e. taxonomy/
archive utility pages are already correctly kept out of the index while
real content pages are crawlable. Add `/blog/`'s *absence* from any
disallow rule (it must stay crawlable, it's the new primary content index)
and double check during phase 6 — see
[07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md).

## Summary checklist for phase 3–4 PRs

- [x] `_pages/home.md` created, `layout: home` built (Phase 3)
- [x] `_pages/about.md` repointed to `/about/`, `redirect_from` removed (Phase 3)
- [x] `_pages/contact.md` created (Phase 3)
- [x] `_data/navigation.yml` updated (Phase 3)
- [x] `featured: true` added to chosen `_portfolio` entries (Phase 4 — the four
      candidates named above; still a one-line change if the picks change)
- [x] `scripts/update_site_from_resume.py` CV template block updated to
      match new front matter/layout (Phase 4)
- [x] `robots.txt` reviewed against final URL set (Phase 6) — `/blog/` confirmed
      crawlable; `/tags/` and `/categories/` un-disallowed now that `/blog/`
      links into both; `/docs/` and `/scripts/` added

The optional `tech_stack:` enhancement flagged above **was** taken in Phase 4:
the `**Tech Stack:** …` sentence at the foot of each project body is now a
`tech_stack:` list in front matter, rendered as chips on the project grid, the
project detail page, and the homepage's featured cards.
