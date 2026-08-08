---
title: "Home layout preview (internal — not published)"
layout: home
permalink: /home-preview/
sitemap: false
hero_eyebrow: "AI ENGINEER — RAG · LLM AGENTS · MLOPS"
hero_tagline: "Placeholder tagline for layout testing — real copy is written in Phase 3."
hero_actions:
  - title: "Read the blog"
    url: /year-archive/
  - title: "See the work"
    url: /portfolio/
facts:
  - label: "NOW"
    value: "Placeholder — current role goes here"
  - label: "FOCUS"
    value: "Placeholder — technical focus areas go here"
  - label: "OPEN TO"
    value: "Placeholder — collaboration/role interest goes here"
about_preview: "Placeholder about preview. Two to three sentences of condensed bio, written in Phase 3."
open_to: "Placeholder availability line."
featured_portfolio: 4
featured_posts: 3
about_url: /
writing_url: /year-archive/
---

Preview harness for `_layouts/home.html`, added in Phase 2 so the new layout
can be rendered and checked before Phase 3 creates the real `_pages/home.md`
and flips `/` over to it.

Lives in `_drafts/` and is marked `sitemap: false`, so it only exists when the
site is served with `--drafts` and never ships to production:

```
bundle exec jekyll serve -l -H localhost --drafts
```

Then open <http://localhost:4000/home-preview/>.

All copy above is deliberately placeholder text — writing the real homepage
copy is Phase 3's job (see `docs/05-content-migration-plan.md`). The
`#work` section stays empty until `featured: true` is added to portfolio
entries in Phase 4, which is expected: the layout skips sections whose data
is missing rather than rendering an empty shell.

Delete this file once `_pages/home.md` exists.
