---
title: "Style Guide (internal — not published)"
layout: single
author_profile: false
sitemap: false
---

Internal-only page for eyeballing the editorial design tokens from
`docs/03-design-system.md` locally (`bundle exec jekyll serve -l -H localhost --drafts`).
Not linked from anywhere, `sitemap: false`, and lives in `_drafts/` so it
never ships to production. Delete once Phase 2 layouts make it redundant.

<div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: var(--space-2); margin: var(--space-4) 0;">
  <div style="background: var(--bg); border: 1px solid var(--line); padding: var(--space-2); color: var(--ink); font-family: var(--font-mono); font-size: var(--text-label);">--bg</div>
  <div style="background: var(--bg-raised); border: 1px solid var(--line); padding: var(--space-2); color: var(--ink); font-family: var(--font-mono); font-size: var(--text-label);">--bg-raised</div>
  <div style="background: var(--ink); padding: var(--space-2); color: var(--bg); font-family: var(--font-mono); font-size: var(--text-label);">--ink</div>
  <div style="background: var(--ink-muted); padding: var(--space-2); color: var(--bg); font-family: var(--font-mono); font-size: var(--text-label);">--ink-muted</div>
  <div style="background: var(--accent); padding: var(--space-2); color: var(--bg); font-family: var(--font-mono); font-size: var(--text-label);">--accent</div>
  <div style="background: var(--accent-2); padding: var(--space-2); color: var(--bg); font-family: var(--font-mono); font-size: var(--text-label);">--accent-2</div>
</div>

<p style="font-family: var(--font-display); font-size: var(--text-display); line-height: 1;">Fraunces display</p>
<p style="font-family: var(--font-display); font-size: var(--text-h1);">Fraunces H1</p>
<p style="font-family: var(--font-body); font-size: var(--text-body);">Inter body copy — the quick brown fox jumps over the lazy dog. 0123456789.</p>
<p style="font-family: var(--font-mono); font-size: var(--text-label); letter-spacing: var(--text-label-tracking); text-transform: uppercase;">IBM Plex Mono — eyebrow label</p>

<hr style="border: none; border-top: 1px solid var(--line); margin: var(--space-4) 0;">

<p>Toggle dark mode with the existing theme switcher and confirm every
swatch/text sample above updates — colors come from
<code>_sass/theme/_editorial_light.scss</code> /
<code>_editorial_dark.scss</code>, everything else (spacing, type scale,
fonts) from <code>_sass/include/_tokens.scss</code> and
<code>_sass/include/_fonts.scss</code>.</p>
