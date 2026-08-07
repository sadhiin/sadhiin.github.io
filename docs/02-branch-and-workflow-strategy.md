# 02 — Branch & Workflow Strategy

## Goal

Guarantee the current, working Academic Pages site can never be lost or
accidentally broken while the redesign is in progress, and that
`sadhiin.github.io` (served from `main`) never goes down or half-broken
mid-rebuild.

## Step 1 — Cut the archive branch (one-time, do first)

```bash
git checkout main
git pull origin main
git checkout -b archive/academic-pages-2026-08
git push -u origin archive/academic-pages-2026-08

# optional but recommended: an immutable tag as a second anchor point
git tag v1-academic-pages
git push origin v1-academic-pages
```

- Branch name encodes the month it was frozen (`archive/academic-pages-2026-08`)
  so future archive branches (if the site is redesigned again someday) don't
  collide.
- Add one commit on that branch only: a short `ARCHIVE.md` at repo root
  noting "this branch is a frozen snapshot of the Academic Pages site as
  deployed through 2026-08, kept for reference; active development is on
  `main`." This is the one intentional divergence from `main` — everything
  else on the branch stays untouched.
- Do **not** configure GitHub Pages to build from this branch. It exists for
  `git checkout`/history purposes only, not as a second live site. (If Sadhin
  later wants the old site browsable at e.g. `sadhiin.github.io/academic-cv/`,
  that's a separate, explicit decision — not part of this plan.)
- This branch is also the fallback: if anything goes wrong during the
  redesign, `main` can be hard-reset to this point without losing the
  academic-pages version of the site.

## Step 2 — Redesign work happens on short-lived feature branches off `main`

`main` keeps deploying the *current* live site via GitHub's built-in Jekyll
Pages build throughout the rebuild — it should never be broken. All redesign
work therefore happens on feature branches, merged back to `main` through
normal PRs, following the phases in
[08-implementation-roadmap.md](08-implementation-roadmap.md):

```
main ──●──●──●───────────────────────●──●──●──►  (always deploys live site)
        \                             ▲  ▲  ▲
         archive/academic-pages-2026-08   merge  merge  merge
                                       │  │  │
        redesign/design-system ───────┘  │  │
        redesign/information-architecture┘  │
        redesign/seo-and-launch ────────────┘
```

Suggested branch sequence (each is its own PR, reviewed/previewed before
merge — see `bundle exec jekyll serve -l -H localhost` per
`CLAUDE.md`):

1. `redesign/design-system` — new SCSS tokens/theme, no content changes
   (phase 1 of roadmap). Safe to merge early since nothing links to it yet
   until layouts opt in.
2. `redesign/layouts-and-includes` — new `_layouts`/`_includes` built on the
   new tokens, feature-flagged or applied page-by-page so `main` is never in
   a half-styled state for long.
3. `redesign/information-architecture` — navigation, homepage, About,
   Contact content rewrite (phase 3).
4. `redesign/content-migration` — restyled Publications/Portfolio/CV/Talks
   templates (phase 4).
5. `redesign/blogging-workflow` — post template, front-matter conventions,
   first new post published under the new design (phase 5).
6. `redesign/seo-and-launch` — meta tags, structured data, OG images,
   sitemap/robots review, final QA (phases 6–7).

Small sites can also collapse steps 1–4 into fewer, larger PRs if
back-and-forth review overhead isn't worth it — the important invariant is
just "PR into `main`, don't commit design-system-breaking half-states
directly to `main`," not the exact branch count.

## Step 3 — Cutover

No special "cutover" step is needed beyond merging the last PR — because all
work landed incrementally on `main`, the *last* merge simply completes the
transition. GitHub Pages picks it up automatically on the next push (Pages
build triggers on push to the branch configured in **Settings → Pages**,
currently `main`).

Post-cutover housekeeping:

- Update `CLAUDE.md` if any commands/paths changed (they shouldn't, since
  the stack is unchanged — Jekyll/Ruby/Node commands stay identical).
- Update `README.md` screenshots/description if it shows the old design.
- Decide the fate of unrelated stale branches already in the repo
  (`c-rag-blog-update`, `dev`, `docs/migration-idea`, `fixing-seo-issue`,
  `index-issue`, `new-about`, `rewrite-projects`) — either merge anything
  still wanted into the redesign branches above, or delete them once
  confirmed obsolete. Not part of this plan's required work, just flagged
  so they don't get lost or confused with the new `redesign/*` branches.

## Rollback plan

If a merged redesign PR breaks the live site: `git revert` the merge commit
on `main` (preferred, keeps history) or, in an emergency, hard-reset `main`
to the last known-good commit and force-push (only with explicit user
confirmation, per this repo's git safety rules). The archive branch/tag from
Step 1 is the ultimate fallback if `main` history itself gets tangled.
