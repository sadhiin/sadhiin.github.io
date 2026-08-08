# sadhiin.github.io

Personal site of **Shanjidul Islam Sadhin** — Applied AI Engineer, Dhaka,
Bangladesh. Portfolio, writing, publications and CV, live at
**<https://sadhiin.github.io>**.

Built with Jekyll and deployed by GitHub Pages straight from `main`.

## Sections

| Path | What |
|---|---|
| `/` | Homepage — hero, status strip, featured work, recent writing |
| `/portfolio/` | Project grid, with tech-stack chips and featured projects first |
| `/blog/` | Writing index, browsable by category and tag |
| `/publications/` | Publications, grouped by category |
| `/cv/` | CV, generated from a résumé source (see below) |
| `/about/`, `/contact/` | About and contact |

## Running locally

**Ruby 3.1 is required.** The `github-pages` gem pins Jekyll 3.9 / Liquid
4.0.3, and Liquid 4.0.3 calls `Object#tainted?`, which Ruby removed in 3.2 —
so 3.2+ fails with `undefined method 'tainted?'`. macOS system Ruby 2.6 is too
old to resolve the `Gemfile` at all.

```bash
brew install ruby@3.1                              # keg-only, won't shadow system Ruby
export PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH"

bundle install
bundle exec jekyll serve -l -H localhost           # http://localhost:4000
```

Add `--drafts` to preview anything in `_drafts/`.

On Linux you may first need `sudo apt install ruby-dev ruby-bundler nodejs
build-essential`. If `bundle install` hits a permission error, install gems
locally with `bundle config set --local path 'vendor/bundle'` and retry.

### Docker

```bash
docker compose up          # also serves at localhost:4000
```

VS Code users can instead use the bundled Dev Container
(**F1 → Dev Containers: Reopen in Container**), which serves the site
automatically.

### JavaScript

Site JS is concatenated and minified into `assets/js/main.min.js`:

```bash
npm install
npm run build:js
```

Commit the regenerated bundle — GitHub Pages does not run this step.

## Writing a post

Posts live in `_posts/` as one collection, differentiated by `category` and
`tags` rather than by folder. Copy `_drafts/new-post-template.md`, write, then
move it to `_posts/YYYY-MM-DD-slug.md`.

`excerpt` and `category` are required — `excerpt` becomes the meta description
and the card preview, and `category` must be one of the four in the taxonomy
(`Learning Log`, `Deep Dive`, `Project Notes`, `Field Notes`).

The full contract, authoring flow and pre-publish checklist are in
[`CLAUDE.md`](CLAUDE.md) and [`docs/06-blogging-workflow.md`](docs/06-blogging-workflow.md).

## Design & migration docs

[`docs/`](docs/) holds the plan behind the site's current design — decisions,
design system, information architecture, SEO plan, and a migration tracker
recording what landed in each phase. These files are excluded from the build
and are not published.

Start at [`docs/README.md`](docs/README.md); the moving part is
[`docs/09-migration-tracker.md`](docs/09-migration-tracker.md).

## Regenerating content from a résumé

`scripts/update_site_from_resume.py` rewrites `_pages/cv.md`, `_portfolio/`,
`_publications/` and `_talks/` from a résumé source. It preserves each page's
existing front matter and round-trips the fields the templates read
(`featured`, `tech_stack`, `category`), so running it does not undo design
work. `markdown_generator/` holds the older TSV/BibTeX generators.

## Credits

Originally built from the [Academic Pages](https://github.com/academicpages/academicpages.github.io)
template, forked (then detached) by [Stuart Geiger](https://github.com/staeiou)
from the [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/)
Jekyll theme, © 2016 Michael Rose, MIT licensed — see [LICENSE.md](LICENSE.md).
The current design, layouts, includes and content are this repository's own.
