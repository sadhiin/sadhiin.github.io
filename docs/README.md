# Portfolio Redesign — Planning Docs

Planning set for moving `sadhiin.github.io` from its current Academic Pages
look-and-feel to a redesigned, multi-page personal portfolio + blog, while
keeping the current site safe in an archive branch. Docs 01–08 are the
**stable plan** (no site code, reference material); implementation has since
started on the branches/PRs tracked live in
**[09-migration-tracker.md](09-migration-tracker.md) — check that file
first for current status.**

| # | Doc | Covers |
|---|-----|--------|
| 1 | [01-overview-and-decisions.md](01-overview-and-decisions.md) | Why, what's changing, what isn't, key decisions already made |
| 2 | [02-branch-and-workflow-strategy.md](02-branch-and-workflow-strategy.md) | Archiving the current site, branch/PR flow for the rebuild |
| 3 | [03-design-system.md](03-design-system.md) | Design language *inspired by* `resources/` reference, translated into Sadhin's own tokens |
| 4 | [04-information-architecture.md](04-information-architecture.md) | Full sitemap, navigation, page-by-page content spec |
| 5 | [05-content-migration-plan.md](05-content-migration-plan.md) | Mapping existing collections/pages/scripts onto the new IA |
| 6 | [06-blogging-workflow.md](06-blogging-workflow.md) | How new posts/learning notes get authored going forward |
| 7 | [07-seo-and-search-console-plan.md](07-seo-and-search-console-plan.md) | On-page SEO, structured data, sitemap/robots, GSC + Bing setup |
| 8 | [08-implementation-roadmap.md](08-implementation-roadmap.md) | Phased checklist tying all of the above together |
| 9 | [09-migration-tracker.md](09-migration-tracker.md) | **Live status**: what's decided, done, and left — update as work lands |

## Ground rules used throughout this plan

- **Stack stays Jekyll.** No framework migration. Rebuild the theme layer
  (`_sass`, `_layouts`, `_includes`) on top of the existing Jekyll +
  `github-pages` gem setup already deployed at `sadhiin.github.io`.
- **Current site is archived, not deleted.** It is preserved on a branch and
  remains buildable/inspectable forever; production traffic moves to the new
  design only when it's ready.
- **Inspiration, not a copy.** `resources/image.png` and
  `resources/url.tx` (`ahammadnafiz.github.io/portfolio`) are used as a mood
  reference for layout rhythm, type pairing, and information density —
  [03-design-system.md](03-design-system.md) defines Sadhin's own distinct
  palette, type choices, and content so the result is not a re-skin of that
  site.
