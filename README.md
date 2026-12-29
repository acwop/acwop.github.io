# Autocomplete With Opinions

A free, long-form interactive guide to AI for grades 9 to 12. Static output, no accounts, no tracking. Design rules live in [DESIGN.md](DESIGN.md).

## Run it

Needs Python 3 only (standard library, no installs).

```bash
python build.py            # builds dist/
python build.py --serve    # builds, then serves http://localhost:4173
```

Other flags: `--out DIR` builds somewhere other than `dist/` (use this when several people or agents build at once) and `--serve` serves the result on port 4173.

To write or review chapters and labs, read [docs/AUTHORING.md](docs/AUTHORING.md) (directive syntax, the lab API, voice and integrity rules). [FINAL-REPORT.md](FINAL-REPORT.md) lists what was verified, what needs periodic refresh, and known gaps.

Deploy the contents of `dist/` to any static host. If it will live under a sub-path (for example GitHub Pages project sites), set `base` in `content/site.json` (for example `"/repo-name"`). Set `baseUrl` to the full site URL to enable canonical links and `sitemap.xml`.

## Layout

```
content/site.json        chapter map, planned outlines, XP values, levels, parts
content/glossary/*.json  glossary terms (first use per chapter gets a popover)
content/sources/NN.json  sources per chapter, shown on the Sources page
content/pages/*.md       For Teachers page and the AI-use policy text
assets/labs/             one script (and optional stylesheet) per lab
content/chapters/*.md    one Markdown file per chapter (frontmatter + body)
content/figures/*.svg    inline illustrations
assets/                  site.css, components.css (merged into site.css at build), app.js (progress, labs), ui.js (search, settings, read aloud), trophy.js, self-hosted fonts
build.py                 the generator
```

## Add a chapter

1. Chapters 1 to 10 already exist in `content/site.json` with a planned `outline`. They render as outline pages until a file exists.
2. Create `content/chapters/NN-slug.md` (for example `01-what-is-ai.md`). Frontmatter keys: `title`, `description`, `endJoke`. Put sources in `content/sources/NN.json` and new glossary terms in `content/glossary/chNN.json`.
3. Write the body. Each `##` heading is a section (10 XP, tracked in the sidebar). Text before the first `##` is the **Intro** section. `###` makes a nested sidebar entry. End with `## Recap` and `## Checkpoint`.
4. Run `python build.py`. XP, reading time, sidebar, and the top-bar underlines are all computed from the file.

### Body syntax

- Callouts: `:::aside Title`, `:::headsup Title`, `:::tryit Title`, closed by `:::`
- Figure: `:::figure file-name | alt text` followed by the caption lines
- Glossary term: `[[term]]` or `[[term|shown text]]` (the term must exist in `glossary.json`)
- Variables: `{{xp_section}}`, `{{xp_lab}}`, `{{xp_q1}}`, `{{xp_q2}}`, `{{xp_chapter}}`, `{{xp_capstone}}`, `{{questions}}`
- Checkpoint (inside `:::checkpoint`): `Q:` question, `- ` wrong option, `* ` correct option, `Why:` explanation. Blank line between questions.
- Lab: `:::lab 1.1 | Lab Name | 25` (XP optional). Each lab needs `assets/labs/lab-X-Y.js`; see docs/AUTHORING.md for the lab API.

## How XP is computed

Values live in `content/site.json` under `xp`:

- Section read: 10 · Lab: 25 · Checkpoint question: 10 first try, 5 on a retry · Chapter bonus: 50 · Capstone: 300. A checkpoint is complete once every question has been attempted (right or wrong); a correct first try earns 10, a correct retry earns 5.
- A chapter's available XP = sections x 10 + lab XP + questions x 10 + 50. The site maximum is the sum over all chapters, computed at build time. For unwritten chapters it uses the planned outline.
- Level thresholds are percentages of the site maximum (`levels`).
- Progress is stored in `localStorage` under `awo:v1`. XP is derived from that state on every render, so changing a value in `site.json` re-scores everyone consistently. Chapter-complete bonuses are sticky once earned.

## Search, settings, and accessibility

- **Search** (Ctrl+K, Cmd+K, or `/`): `build.py` writes `assets/search-index.json` with every block of text on the chapters, glossary, Sources and teachers pages, tagged with its section anchor. It loads on first use.
- **Settings** (gear in the top bar): theme (auto, light, dark, high contrast), text size, line, letter and width spacing, reading font (default, Atkinson Hyperlegible, OpenDyslexic), animations off, accent color (default herbal green, presets, or any custom color, auto-adjusted for contrast), and read aloud using the browser's own voices. Choices are stored under `awo:prefs`, separate from progress.

## Reference Page

The **Reference Page** tab (`/reference/`) holds the team ID, two PDF download buttons, and a Works Cited list of every source in MLA 9th edition style.

- **Team ID:** set `"teamId"` in `content/site.json`. While it is empty the page shows a blank dashed line.
- **PDFs:** put `SCC.pdf` and `Resources-and-AI-Reflection-Form.pdf` in the project root, next to `build.py`, then run `python build.py`. The build copies them to `/documents/` and the buttons link there. File names and button labels live under `"documents"` in `content/site.json`. The build warns if a file is missing.
- **Sources:** the list is built automatically from every file in `content/sources/` (chapters, `pages.json`, and `extra.json` for typefaces, standards, and design inspiration), deduplicated by URL. Each entry stores structured fields (authors, org, container, publisher, date, and so on); the build writes the MLA string. See [docs/CITATIONS.md](docs/CITATIONS.md) for the schema. Add any new source, including any image you ever add (CC0 images too), as an entry in one of those files.

## Labs on their own pages

A `:::lab` directive no longer renders the interactive inside the chapter. It renders a compact block with the goal and an "Open the lab" button, and the build writes the lab itself to `/<chapter-slug>/lab-X-Y/` (for example `/how-machines-learn/lab-2-1/`). Lab scripts are unchanged: `assets/labs/lab-X-Y.js` registers itself with `AWO.registerLab` and receives the same `ui` and `api`. When a reader opens a lab, the chapter's scroll position is saved for the session, and the lab page's "Back to the chapter" button returns to it (falling back to the lab's anchor if the reader arrived from somewhere else).

## Deploying (it is a static site)

`python build.py` writes plain files to `dist/`; no server code runs in production. Upload `dist/` anywhere, or push the project to GitHub and let `.github/workflows/deploy.yml` build and publish to GitHub Pages (Settings > Pages > Source: GitHub Actions). For other hosts set the build command to `python build.py` and the output directory to `dist`. Flags: `--base my-repo` (serve from a sub-folder; no leading slash on Windows Git Bash) and `--site-url https://...` (enables canonical links and `sitemap.xml`). Both can also be set in `content/site.json`.
