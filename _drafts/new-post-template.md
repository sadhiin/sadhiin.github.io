---
title: "Post Title Here"
date: 2026-01-01
permalink: /posts/2026/01/post-title-here/
excerpt: "One or two sentences, 155 characters or fewer. This becomes the meta description and the card preview on /blog/ — write it by hand."
category: "Learning Log"
author: Shanjidul Islam Sadhin
sitemap: true
tags:
  - tag-one
  - tag-two
# header:
#   teaser: /images/posts/post-title-here/cover.png
---

Copy this file to `_posts/YYYY-MM-DD-your-slug.md` and edit. Do not publish
this file itself — it lives in `_drafts/`, which Jekyll only builds when you
pass `--drafts`, so it never reaches the live site.

<!-- ---------------------------------------------------------------------
Front matter notes (full version: docs/06-blogging-workflow.md, checklist
in CLAUDE.md):

  title      required. 60 characters or fewer, unique across the site.
  date       required. Must match the YYYY-MM-DD in the filename.
  permalink  required. /posts/YYYY/MM/slug/ — matches filename slug.
  excerpt    required. Hand-written, 155 chars or fewer. If you omit it,
             Jekyll auto-truncates your first paragraph into the meta
             description, which is almost never what you want.
  category   required. Exactly one of: Learning Log, Deep Dive,
             Project Notes, Field Notes. Renders as a chip on /blog/ and
             in the post header. Adding a fifth value is a taxonomy
             decision, not a per-post one.
  tags       required, at least one. Free-form; reuse existing tags where
             they fit rather than minting near-duplicates.
  header.teaser  optional. Cards render fine without it — commented out
             above so an empty value can't produce a broken image.

Preview locally with drafts included:
  bundle exec jekyll serve -l -H localhost --drafts
--------------------------------------------------------------------- -->

## First section

Body copy starts here.

Link to something else on the site — a related post, a project, a
publication — at least once where it makes sense:
[Corrective RAG]({{ site.baseurl }}/posts/2025/12/corrective-rag/).

Images need alt text — shown as syntax rather than a real image so this
template does not render a broken one during `--drafts` previews:

```markdown
![Describe the image for someone who cannot see it](/images/posts/example.png)
```
