# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Run Server (Local)**: `bundle exec jekyll serve -l -H localhost` (serves at localhost:4000)
- **Run Server (Docker)**: `docker compose up`
- **Install Dependencies**: `bundle install` (Ruby 3.1; newer versions fail)
- CSS and JavaScript have no build step

## Content Management

### Blog Posts

All posts live in `_posts/` as one collection — technical write-ups, learning
notes and project retrospectives alike. They are differentiated by `category`
and `tags`, never by folder, so there is one feed, one sitemap section and one
`/blog/` index to maintain. Full rationale: `docs/06-blogging-workflow.md`.

Start from `_drafts/new-post-template.md` (copy it, don't edit it in place),
then move to `_posts/YYYY-MM-DD-your-title-slug.md` when ready to publish.

**Front Matter Template:**
```yaml
---
title: "Your Post Title"                    # required, ≤ 60 chars, unique
date: YYYY-MM-DD                            # required, matches the filename
permalink: /posts/YYYY/MM/your-title-slug/  # required, matches the filename slug
excerpt: "One or two sentences, ≤ 155 chars."  # required — becomes the meta
                                            # description and the /blog/ card preview
category: "Learning Log"                    # required, exactly one of the four below
author: Shanjidul Islam Sadhin
sitemap: true
tags:                                       # required, at least one
  - tag1
  - tag2
header:
  teaser: /images/posts/your-title-slug/cover.png   # optional — omit entirely
                                            # if there's no cover image; cards
                                            # render fine without one
mathjax: true                               # optional, see "Maths and diagrams"
mermaid: true                               # optional, see "Maths and diagrams"
---
```

**Maths and diagrams.** MathJax and Mermaid load only on pages that need them
(they used to load on every page, for content that used neither). Detection is
automatic — `$$…$$` or `\(…\)` for maths, a ` ```mermaid ` fence for diagrams —
so normally you write nothing. Set `mathjax: true` or `mermaid: true` only if
you're rendering either through some route the sniff misses, e.g. maths built
by an include rather than typed into the post body. Setting them when the page
has no maths or diagrams just re-adds the download this removed.

**Social preview image.** Every page without its own `header.teaser` falls back
to `images/og-default.png`. That's usually what you want; a post only needs its
own image if the image is genuinely worth showing.

`excerpt` and `category` are **required**, not optional. Omitting `excerpt`
lets Jekyll auto-truncate the first paragraph into the `<meta description>`,
which is almost never what you want; omitting `category` drops the post out of
the `/blog/` category strip.

**Category taxonomy** — a fixed set of four, rendered as chips on `/blog/` and
in the post header. Adding a fifth is a deliberate taxonomy decision, not a
per-post one:

| Category | Use for |
|---|---|
| `Learning Log` | "Here's what I learned this week / while building X" — the recurring, lower-effort post type |
| `Deep Dive` | Longer technical write-ups |
| `Project Notes` | Build-in-public notes tied to a `_portfolio` entry — cross-link to `/portfolio/:slug/` |
| `Field Notes` | Career/industry reflections, conference takeaways |

**Authoring flow:**
1. Copy `_drafts/new-post-template.md` to `_drafts/your-slug.md` and write.
   For an assisted draft, use the **`blog-writer`** agent
   (`.claude/agents/blog-writer.md`) — it researches the topic, drafts or
   rewrites against the contract above, and writes to `_drafts/` only.
   Steps 3–5 stay manual either way.
2. Preview with drafts included: `bundle exec jekyll serve -l -H localhost --drafts`
3. Move to `_posts/YYYY-MM-DD-your-slug.md` with complete front matter.
4. Verify with `bundle exec jekyll serve -l -H localhost` — check the post
   renders, `/blog/` picks it up, and the category/tag chips resolve.
5. Commit and push to `main`. Posts are normal content changes; they don't
   need the feature-branch/PR ceremony that structural work does.

**Pre-publish checklist:**
- [ ] Title ≤ 60 chars, unique, descriptive
- [ ] Excerpt hand-written, ≤ 155 chars
- [ ] Exactly one `category` from the four above, at least one `tag`
- [ ] At least one internal link (related post, portfolio project, publication)
- [ ] All images have `alt` text
- [ ] Cover image present *or* `header.teaser` omitted entirely
- [ ] Post appears on `/blog/`, `/categories/` and `/tags/` after a local build

### Publications
Create a new file in `_publications/` named `YYYY-MM-DD-paper-title.md`.
**Front Matter Template:**
```yaml
---
title: "Paper Title"
collection: publications
category: conferences # or manuscripts, books (see _config.yml)
permalink: /publication/YYYY-MM-DD-paper-title
excerpt: "Short abstract or description."
date: YYYY-MM-DD
venue: "Journal or Conference Name"
paperurl: 'http://link-to-paper'
citation: 'Your Name. (YYYY). "Title." Venue.'
---
```

### Talks
Create a new file in `_talks/` named `YYYY-MM-DD-talk-title.md`.
**Front Matter Template:**
```yaml
---
title: "Talk Title"
collection: talks
type: "Talk" # or Tutorial, Keynote
permalink: /talks/YYYY-MM-DD-talk-title
venue: "Event Name"
date: YYYY-MM-DD
location: "City, Country"
---
```

## Configuration Reference

> **Changing how the site looks or reads** — words, projects, colours,
> pictures — is covered in **`docs/10-customizing-the-site.md`**. The reference
> below covers site-wide configuration only.

### 1. Site Identity & SEO (`_config.yml`)
- **Title/Name**: `title`, `name`, `description`.
- **URL**: `url` (e.g., `https://username.github.io`).
- **Author**: `author` block (name, bio, location, email, social links).
  - Update `avatar` path (relative to `images/`).
  - Update `googlescholar`, `github`, `twitter`, `linkedin` URLs.
- **Verification**: `google_site_verification`, `bing_site_verification` in `_config.yml`.
- **Analytics**: `analytics.provider` (e.g., "google-analytics-4") and `analytics.google.tracking_id`.

### 2. Navigation & Menus (`_data/navigation.yml`)
- Controls the top navigation bar.
- Structure:
  ```yaml
  main:
    - title: "Publications"
      url: /publications/
  ```
- To hide a section (e.g., Teaching), comment it out in this file.

### 3. Localization (`_data/ui-text.yml`)
- Defines standard UI strings (e.g., "Page", "Next", "Share on").
- Edit the `en` block for English defaults.
- Change `locale` in `_config.yml` to switch languages (e.g., `locale: "es-ES"`).

### 4. Comments (`_config.yml`)
- Enable by setting `comments.provider` (e.g., "disqus", "facebook", "staticman").
- Configure specific provider settings under the provider key (e.g., `comments.disqus.shortname`).

### 5. Publication Categories (`_config.yml`)
- Defined under `publication_category`.
- Default: `books`, `manuscripts`, `conferences`.
- Modifying these keys changes how publications are grouped.

## Architecture
- **Type**: Jekyll static site using "Academic Pages" theme.
- **Structure**:
  - `_pages/`: Static pages like About, CV.
  - `_includes/`: Reusable HTML components (head, masthead, footer, pic, tile, jobs, agent-lines).
  - `_layouts/`: Page templates (default, home, project, post, about, archive, single).
  - `assets/css/site.css`: All styles. Colours are variables at the top.
  - `assets/js/site/`: Pictures, flying sheets, question box, and page behaviour (ES modules).
  - `agent/`: The AI agent behind the question box (Cloudflare Worker, deployed by hand,
    not part of the Jekyll build). See `agent/README.md` and `docs/11-papers-and-agent.md`.
    After editing `_data/ask.yml`, build and run `node --no-warnings agent/check-answers.mjs _site`.
  - `_sass/`, `assets/css/main.scss`, `assets/js/main.min.js`: Old theme, unused.
  - `markdown_generator/`: Scripts to auto-generate content from CSV/BibTeX.
