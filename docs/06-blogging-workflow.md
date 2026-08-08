# 06 — Blogging Workflow

Goal: make it low-friction for Sadhin to keep publishing "learning and
development thought" posts after the redesign ships, without needing to
touch layout/CSS code for each post.

> **Status: implemented in Phase 5.** Everything below is now live, not
> planned. The operational copy of the conventions — the one to actually
> follow when writing — is in **`CLAUDE.md`**, alongside a copy-me scaffold at
> **`_drafts/new-post-template.md`**. This doc keeps the *reasoning*; treat
> `CLAUDE.md` as the source of truth if the two ever disagree.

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
category: "Learning Log"                      # required — one of the taxonomy below
author: Shanjidul Islam Sadhin
tags:                                         # required, at least one
  - tag1
  - tag2
header:
  teaser: /images/posts/your-title-slug/cover.png   # optional — omit the whole
                                              # `header:` block if there's no cover;
                                              # cards render without an image well
sitemap: true
---
```

`excerpt` and a proper `title` are the two fields most posts already get
right (see `_posts/2025-12-15-corrective-rag.md`) — this just makes both
**required**, not optional, going forward, since they directly become the
`<meta description>` and social-card text (see
[07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md)).

## Category taxonomy

A small, fixed set. As shipped in Phase 5 it surfaces in three places, all
linking into the existing `/categories/` archive:

- a **"Browse by category" strip** at the top of `/blog/`, above the tag
  strip, with a post count per category;
- the **category on each archive card**, so `/blog/` shows what kind of post
  an entry is without opening it;
- the **post header eyebrow**, which reads `Writing · Learning Log`.

The strip is driven off `site.categories`, not a hardcoded list — a category
chip only appears once a post actually uses it, so the taxonomy can't
advertise an empty archive. Jekyll folds the singular `category:` key into
`page.categories`, so the templates read the plural and both spellings work.

These are plain links rather than a JavaScript filter, for the same reason
the tag strip is: at this post count a filter UI would be more machinery than
content, and links work with JavaScript disabled.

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

1. **Draft**: copy `_drafts/new-post-template.md` to `_drafts/your-slug.md`
   and write. No date prefix is needed in `_drafts/`, Jekyll infers it.
   Preview drafts locally with:
   ```bash
   bundle exec jekyll serve -l -H localhost --drafts
   ```
   (Phase 5 replaced the theme's lorem-ipsum `post-draft.md` placeholder with
   that template. The old file also carried `categories: [Jekyll]`, which
   polluted the category archive on every `--drafts` preview.)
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

## Optional future automation (still not built — flag only)

A tiny `npm run new:post -- "Title Here"` script that scaffolds a
`_posts/YYYY-MM-DD-slug.md` file with date, slug and permalink already
filled in would remove the last bit of friction. Phase 5 deliberately shipped
`_drafts/new-post-template.md` instead: it covers the same ground with zero
new tooling, and the three fields the script would compute are the three
easiest to get right by hand.

Worth adding only if the hand-typed `date` / `permalink` / filename triple
actually starts drifting out of sync in practice. Cheap to add later inside
`scripts/` alongside the existing Python tooling; still deliberately out of
the roadmap in [08-implementation-roadmap.md](08-implementation-roadmap.md).

## RSS / feed

`jekyll-feed` is already an active plugin (`_config.yml` `plugins:` list) —
no change needed; every new post automatically appears in `/feed.xml`. Just
confirm the feed's title/description still make sense post-redesign (they
pull from top-level `title`/`description` in `_config.yml`, which don't
need to change).
