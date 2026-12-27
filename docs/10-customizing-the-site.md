# 10 — Customizing the Site

How to change each part of the site. Docs 01–09 record how the previous
"editorial" theme came about; this one describes what is live now.

Change words first. Nearly everything a visitor reads sits in YAML or Markdown,
so you rarely need to touch HTML or CSS.

```bash
export PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH"   # the build needs Ruby 3.1
bundle exec jekyll serve -l -H localhost             # http://localhost:4000
```

Restart the server after editing `_config.yml`; everything else reloads itself.
There is no CSS or JavaScript build step.

## Where the words are

| What | File |
|---|---|
| Homepage headline and intro | `_pages/home.md` |
| Projects | `_portfolio/*.md` |
| Work history (homepage and About) | `_data/experience.yml` |
| Full CV | `_pages/cv.md` |
| About text and study list | `_pages/about.md` |
| The questions under the question box, and the answers written by hand | `_data/ask.yml` |
| The AI agent: switching it on, limits, rules | `agent/README.md` |
| Top menu and footer links | `_data/navigation.yml` |
| Email and profile links | `author:` in `_config.yml` |
| Posts | `_posts/` (rules in `CLAUDE.md`) |

## Projects

`_portfolio/askturing.md` uses every field, so copy from it.

| Field | Does |
|---|---|
| `title`, `excerpt` | Browser tab, search results and link previews |
| `name`, `one_liner` | The card |
| `summary` | The line under the page title, and the answer when someone asks about it by name |
| `order` | Position on `/portfolio/`, and which project comes next |
| `kind` | `llm`, `vis` or `app`: the filter it belongs to |
| `home` | `lead` for the three big ones on the homepage, `tile` for the small row, or leave it out |
| `art` | Which picture to draw. Leave it out for a plain pile of sheets |
| `role`, `when`, `tech_stack`, `repo`, `writeup` | The facts beside the text |
| `note`, `results` | Homepage only, for a `lead` project |
| `steps` | Buttons under the big picture. `until` is where in the animation (0 to 1) each one stops |
| `changes` | Before and after bars. The widths are percentages |

The homepage layout expects three `lead` projects.

## Colours and type

All of it is in `assets/css/site.css`. The variables at the top set the colours,
as `light-dark(light, dark)`. The pictures and the sheets read the same
variables, so one change reaches everything. Check that text stays easy to read
in both modes.

Fonts are STIX Two for titles and posts, and Libre Franklin for everything else, served from `assets/fonts/site/`.

## Pictures and motion

| File in `assets/js/site/` | Holds |
|---|---|
| `scenes.js` | One small drawing per project. `p` runs from 0 to 1 through its story |
| `pictures.js` | Plays a drawing, and stops it when it is done or off screen |
| `desk.js` | The flying sheets in the opening |
| `agent.js` | The question box, its steps and the marked line |
| `proof.js` | Checks that a quote and the numbers are on a page. The agent's server uses it too |
| `site.js` | Buttons, filter, contents list, light/dark, page transitions |

Yellow only ever means "here is the proof", so don't use it for decoration.

Motion runs when something is reached or touched, then stops. Visitors who ask
their system for reduced motion get still pictures.

Inline scripts in `_includes/` must use `/* */` comments. The production build
joins lines together, so `//` would switch off everything after it.

## Maths and diagrams

`_includes/footer/custom.html` loads MathJax and Mermaid only on pages that use
them. Their versions are pinned; if you upgrade MathJax, recompute its hash too.

## Left over from the old theme

`_sass/`, `assets/css/main.scss`, `assets/js/main.min.js`, the icon fonts and
several includes are no longer used by any page. `scripts/update_site_from_resume.py`
still writes the old project and CV format, so running it would overwrite the
fields above.
