# 04 — Information Architecture

## Design intent

The reference site is a single scrolling page. This site needs to be
**genuinely multi-page** — every major content type (a blog post, a
project, a publication) needs its own crawlable, shareable, individually
titled/described URL for SEO to work. The homepage borrows the reference's
one-pager *feel* by summarizing/teasing every section with an anchor-jump
footer nav, but each teased section also links out to a full dedicated page.

## Full sitemap

| URL | Purpose | Status vs. today |
|---|---|---|
| `/` | New designed homepage: hero, facts strip, featured work, latest writing, about preview, contact | **Changed.** Today `/` is the full About content (`_pages/about.md`, `permalink: /`). About content moves to `/about/`; `/` becomes a purpose-built landing page. |
| `/about/` | Full bio: story, education, experience, skills | **New page**, carries the prose currently on `/` (`_pages/about.md`) |
| `/blog/` | Writing index — all posts, filterable by tag | **New/renamed.** Replaces `/year-archive/` as the primary nav entry point; `/year-archive/` can stay as a secondary date-based archive (linked from `/blog/`, not top nav) |
| `/posts/YYYY/MM/slug/` | Individual blog posts | **Unchanged** — already the permalink pattern documented in `CLAUDE.md` |
| `/tags/:tag/` | Tag archive | **Unchanged** (`_pages/tag-archive.html`) |
| `/categories/:category/` | Category archive | **Unchanged**, kept as secondary browsing, not primary nav |
| `/portfolio/` | Project/work index | **Restyled**, URL and collection unchanged (`_portfolio`, `_pages/portfolio.html`) |
| `/portfolio/:slug/` | Individual project detail | **Unchanged** structure, restyled template |
| `/publications/` | Publications list | **Restyled**, URL/collection unchanged |
| `/publication/:slug/` | Individual publication | **Unchanged** structure, restyled template |
| `/cv/` | CV/resume page | **Unchanged** URL and generation script (`scripts/update_site_from_resume.py`), restyled template |
| `/contact/` | Dedicated contact page: email, socials, "open to" status, resume link | **New page** — today contact info only lives in the sidebar author profile |
| `/talks/`, `/teaching/` | Talks / teaching history | **Unchanged, stay hidden from nav** (already commented out in `_data/navigation.yml`) — revisit only if Sadhin starts giving talks/teaching again |
| `/404/` | Not found page | **Restyled only** |
| `/sitemap.xml`, `/robots.txt` | Machine-readable sitemap/robots | **Unchanged generation**, reviewed in [07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md) |

## Top navigation (header)

Replaces `_data/navigation.yml`'s current `main:` list
(`Publications, Portfolio, Blog Posts, CV`):

```yaml
main:
  - title: "Work"
    url: /portfolio/
  - title: "Writing"
    url: /blog/
  - title: "Publications"
    url: /publications/
  - title: "CV"
    url: /cv/
  - title: "Contact"
    url: /contact/
```

`About` is intentionally *not* a top-nav item — it's reachable from the
homepage's About-preview section and from the footer, same way the
reference treats it as the first "chapter" of the one-pager rather than a
separate nav destination. `Publications` stays in nav since it's a real,
differentiating credential for an AI engineer audience (recruiters,
research collaborators).

## Footer navigation

Every page gets a consistent footer with:
- Numbered quick links (mirrors the reference's footer nav idea, but points
  to real pages, not just anchors, on every page except the homepage):
  `01 Work · 02 Writing · 03 Publications · 04 Contact`
- Social/profile icons (GitHub, Scholar, LinkedIn/Twitter if set,
  ORCID) — reuses `_includes/social-share.html`/author data already in
  `_config.yml`'s `author:` block, just restyled.
- Copyright + "Built with Jekyll" line (optional, small, monospace).

## Homepage (`/`) section-by-section spec

The homepage is the one place that keeps the reference's single-page
rhythm, via in-page anchors that double as the "numbered footer nav":

1. **`#hero`** — Eyebrow label (role, monospace, e.g. `AI ENGINEER — RAG ·
   LLM AGENTS · MLOPS`), giant serif name, one/two-line pull-quote sentence
   (Sadhin's own, not the reference's wording), primary CTAs ("Read the
   blog", "See the work").
2. **`#now`** — Facts strip: `NOW` (current role), `FOCUS` (technical focus
   areas), `OPEN TO` (collaboration/role interest) — sourced from the same
   data already in `_config.yml`'s `author.bio`/`employer` fields plus new
   explicit fields (see [05-content-migration-plan.md](05-content-migration-plan.md)).
3. **`#work`** — 3–4 featured projects pulled from `_portfolio`
   (`featured: true` front-matter flag, new), card grid, "View all work →
   `/portfolio/`".
4. **`#writing`** — 3 latest posts from `_posts`, "Read more →
   `/blog/`".
5. **`#about`** — Condensed 2–3 sentence bio, "Full story →
   `/about/`".
6. **`#contact`** — Email (mailto), socials, resume/CV link, "open to"
   status repeated as a clear CTA button.

Footer on the homepage becomes `01 Now · 02 Work · 03 Writing · 04 About ·
05 Contact` anchor jumps instead of page links, matching the reference's
in-page numbered nav exactly where it makes sense (a single scroll page)
while every other page uses the page-link version above.

## Page-by-page content requirements (for SEO + content teams, see doc 07)

Every page/post needs, at minimum:
- Unique `title` (≤60 chars) and `excerpt`/`description` (≤155 chars) in
  front matter — several existing pages already do this well
  (`_pages/about.md`, `_pages/portfolio.html`); this becomes a hard
  requirement for every new page/post going forward.
- A single `<h1>` matching page intent (handled by layout, not per-page).
- At least one internal link to a related page (e.g. a post linking to the
  relevant `/portfolio/:slug/` it discusses) — supports both SEO and the
  "learning in public" narrative goal.

## Open decisions to confirm with Sadhin before/during implementation

- Whether `/contact/` is a full page or the homepage `#contact` section
  *is* the only "contact page" (i.e., `/contact/` redirects to `/#contact`).
  Default recommendation: keep it a real page (simple template, but gives a
  clean, nav-linkable, indexable URL and a place for a contact form later
  if wanted) — cheap to build, avoids the redirect-from-anchor SEO smell.
- Whether `/blog/` fully replaces `/year-archive/` in `robots.txt`'s
  disallow list or both stay crawlable — see
  [07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md).
