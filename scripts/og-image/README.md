# Default social preview image

`images/og-default.png` is the 1200×630 image every page falls back to for
`og:image` / `twitter:image` when it has no `header.image` of its own — which
is nearly every page. It's wired up by `og_image:` in `_config.yml` and
rendered by `_includes/seo.html`.

It is a **generated file**. `og-default.html` in this directory is the source.
Editing the PNG by hand means the next regeneration silently reverts your
change; edit the HTML instead.

The design is the editorial design system's tokens
(`docs/03-design-system.md`) with nothing invented: warm paper `#F7F4EE`,
ink `#1A1810`, muted `#5B5748`, rust accent `#B24F1C`, hairline `#DEDACC`,
and the three self-hosted typefaces (Fraunces display, Inter body, IBM Plex
Mono labels).

## Regenerating

`FONTDIR` is a placeholder so the source file isn't tied to one checkout path.
From the repo root:

```sh
REPO="$(pwd)"
sed "s|FONTDIR|file://$REPO/assets/fonts/editorial|g" \
  scripts/og-image/og-default.html > /tmp/og-render.html

"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=1 \
  --screenshot="$REPO/images/og-default.png" \
  --window-size=1200,630 \
  "file:///tmp/og-render.html"
```

Any headless Chromium works; the `--force-device-scale-factor=1` matters,
otherwise you get a 2400×1260 file and Twitter/X rejects the aspect handling.

Verify the result is exactly 1200×630 before committing:

```sh
sips -g pixelWidth -g pixelHeight images/og-default.png
```

## If the copy changes

The tagline here restates `author.bio` from `_config.yml` in the site's own
voice. If the bio or the homepage hero copy is rewritten, rewrite this too —
it's the first thing anyone sees when the site is shared, and a stale tagline
here is more visible than a stale one on the page itself.
