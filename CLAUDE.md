# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Run Server (Local)**: `bundle exec jekyll serve -l -H localhost` (serves at localhost:4000)
- **Run Server (Docker)**: `docker compose up`
- **Install Ruby Dependencies**: `bundle install`
- **Install Node Dependencies**: `npm install`
- **Build JS Assets**: `npm run build:js` (uses UglifyJS)
- **Watch JS Assets**: `npm run watch:js`
- **Generate Content**: Scripts in `markdown_generator/` convert TSV/BibTeX to markdown
- **CV Updates**: Scripts in `scripts/` handle CV/resume processing

## Architecture

- **Type**: Jekyll static site using "Academic Pages" theme.
- **Content**:
  - `_posts/`: Blog posts.
  - `_publications/`: Publication pages.
  - `_talks/`: Talk/presentation pages.
  - `_pages/`: Static pages (about, cv, etc.).
  - `_portfolio/`: Portfolio items.
  - `_teaching/`: Teaching materials.
- **Layouts & Includes**: `_layouts/` define page structures, `_includes/` are reusable components.
- **Styling**: `_sass/` contains SCSS files.
- **Configuration**: `_config.yml` (main config), `_data/` (navigation, social info, etc.).
- **Assets**: `assets/` stores images, JS, CSS.
- **Generators**: Python scripts/notebooks in `markdown_generator/` create content files from structured data.
