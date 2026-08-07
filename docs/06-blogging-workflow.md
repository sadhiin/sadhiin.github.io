# 06 — Blogging Workflow

Goal: make it low-friction for Sadhin to keep publishing "learning and
development thought" posts after the redesign ships, without needing to
touch layout/CSS code for each post.

## Where posts live

All posts — technical write-ups, learning notes, project retrospectives —
stay in **`_posts/`** as one collection (decision recorded in
[01-overview-and-decisions.md](01-overview-and-decisions.md)). They're
differentiated by `tags` and a new `category` field, not by folder/collection,
so there's one feed, one sitemap section, one `/blog/` index to maintain.

## File naming & front matter (extends the existing `CLAUDE.md` template)

```
_posts/YYYY-MM-DD-your-title-slug.md
```

```yaml
---
title: "Your Post Title"                     # required, ≤ 60 chars for SEO
date: YYYY-MM-DD
permalink: /posts/YYYY/MM/your-title-slug/    # required, matches CLAUDE.md convention
excerpt: "One or two sentence summary, ≤ 155 chars."   # required — becomes meta description + card preview
category: "Learning Log"                      # new — one of the taxonomy below
tags:
  - tag1
  - tag2
header:
  teaser: /images/posts/your-title-slug/cover.png   # optional — card falls back to a plain type-only card if absent
sitemap: true
---
```

`excerpt` and a proper `title` are the two fields most posts already get
right (see `_posts/2025-12-15-corrective-rag.md`) — this just makes both
**required**, not optional, going forward, since they directly become the
`<meta description>` and social-card text (see
[07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md)).

## Suggested category taxonomy

A small, fixed set — shown as filter chips on `/blog/`:

| Category | Use for |
|---|---|
| `Learning Log` | "Here's what I learned this week / while building X" — the recurring, lower-effort post type the user specifically asked to be able to keep publishing |
| `Deep Dive` | Longer technical write-ups (the existing c-RAG post fits here) |
| `Project Notes` | Build-in-public notes tied to a specific `_portfolio` entry — cross-link to `/portfolio/:slug/` |
| `Field Notes` | Career/industry reflections, conference takeaways, etc. |

Keep this list short on purpose — a taxonomy with 15 categories and 2 posts
each is worse for both readers and SEO than 4 categories with real depth.
Revisit only after there's enough volume to justify a 5th.

## Authoring flow

1. **Draft**: start in `_drafts/` (already exists, currently has a
   `post-draft.md` placeholder) — no date prefix needed there, Jekyll infers
   it. Preview drafts locally with:
   ```bash
   bundle exec jekyll serve -l -H localhost --drafts
   ```
2. **Publish**: move/rename into `_posts/YYYY-MM-DD-slug.md` with full front
   matter per the template above.
3. **Local check**: `bundle exec jekyll serve -l -H localhost` (per
   `CLAUDE.md`) — verify the post renders, the `/blog/` index picks it up,
   tag links resolve, and the OG/meta tags look right (view source or a
   social-preview debugger locally).
4. **Pre-publish checklist**:
   - [ ] Title ≤ 60 chars, unique, descriptive (not just a slug repeated)
   - [ ] Excerpt written by hand (≤ 155 chars) — don't let it silently fall
     back to an auto-truncated first paragraph
   - [ ] At least one `tag`, one `category`
   - [ ] At least one internal link (related post, portfolio project, or
     publication) where relevant
   - [ ] Images have `alt` text
   - [ ] Cover image present *or* deliberately omitted (template must
     handle both — see [03-design-system.md](03-design-system.md))
5. **Commit + push to `main`** (posts don't need the feature-branch/PR
   ceremony that structural redesign work does — once the new design is
   live, publishing a post is a normal, low-risk content change, same as
   today).

## Optional future automation (not built as part of this plan — flag only)

A tiny `npm run new:post -- "Title Here"` script that scaffolds a
`_posts/YYYY-MM-DD-slug.md` file with the front-matter block pre-filled
(today, date + slug + permalink are hand-typed) would remove the last bit
of friction. Cheap to add later inside `scripts/` alongside the existing
Python tooling; not required for launch and left out of the roadmap in
[08-implementation-roadmap.md](08-implementation-roadmap.md) so it doesn't
block shipping the redesign.

## RSS / feed

`jekyll-feed` is already an active plugin (`_config.yml` `plugins:` list) —
no change needed; every new post automatically appears in `/feed.xml`. Just
confirm the feed's title/description still make sense post-redesign (they
pull from top-level `title`/`description` in `_config.yml`, which don't
need to change).
