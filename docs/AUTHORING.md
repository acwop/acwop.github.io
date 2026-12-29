# AUTHORING.md: how to write a chapter and its labs

Read this fully, then read `DESIGN.md`, `README.md`, and `content/chapters/00-intro.md` (the one finished chapter: copy its voice and its directive usage). `content/site.json` holds the planned outline for every chapter; your chapter's `outline` is the section list you must follow.

## What this site is

*Autocomplete With Opinions*: a free, long-form, interactive learning site that teaches grades 9-12 how AI works, how to use it well, and how to use it honestly. Reference model for structure and tone: cpu.land (chapters, a contents sidebar, a narrow reading column, a funny, honest narrator, labeled tangents, recaps). Copy the structure, never its words, art, code, or colors. Audience: curious, smart, mixed experience, no calculus, no required code.

Narrator: the byline reads "riverside"; chapters are written in first person. Today is **2026-11-17**. The current "as of" month is **November 2026**.

## Files you own and files you must not touch

You own ONLY the files listed in your assignment, typically for chapter `NN` with slug `S`:

- `content/chapters/NN-S.md` (the chapter)
- `content/sources/NN.json` (sources, schema below)
- `content/glossary/chNN.json` (new glossary terms you introduce, schema below)
- `content/figures/<name>.svg` (your illustrations; prefix the file name with `chNN-`)
- `assets/labs/lab-X-Y.js` and optional `assets/labs/lab-X-Y.css` (one pair per lab)

**Do not edit** `build.py`, `assets/app.js`, `assets/site.css`, `assets/components.css`, `assets/trophy.js`, `DESIGN.md`, `content/site.json`, or any other agent's files. If you believe one of those needs a change, do not make it: describe the exact change in your final report. Other agents are writing other chapters at the same time, in the same folder.

## Chapter file format

```
---
title: What Even Is AI?
description: One sentence for search and sharing.
---

Intro prose goes here, before the first ## heading. It becomes the "Intro" section.

## Next section title
...
## Recap
- 5 to 7 bullet sentences, plain language.

## Checkpoint
:::checkpoint
Q: ...
```

Rules:

- Do NOT write an H1, the "Part of..." strip, the stats line, "Before you start", sources list, or the padded bottom. The template adds all of those.
- Every `##` heading is a section (10 XP each, shown in the sidebar). Use the planned titles from `site.json` `outline` for your chapter, in the same order, with the exact wording (curly quotes are fine and expected). Items marked `sub` become `###` headings under their section. Sections whose title starts with "Aside:" are ordinary `##` sections (not callouts).
- End with `## Recap` and then `## Checkpoint` (Ch. 10 has no checkpoint; follow its assignment).
- Prose only counts toward the word target. Labs, checkpoint, and tables do not.
- Straight quotes in the source are converted to curly quotes by the build. Do not use em dashes; use commas, colons, periods, or parentheses.

### Directives and syntax

```
:::aside Title            collapsed tangent (history, jargon, fun facts). Counts for the Side Quester badge.
:::aside+ Title           an always-open ASIDE (use sparingly, e.g. a skip-ahead note)
:::headsup Title          anything that can mislead a student or get them in trouble
:::tryit Title            a 30-second action in a real tool with a suggested prompt
:::                       (each directive is closed by a line containing only :::)
:::figure file-name | alt text goes here
Caption text on following lines.
:::
[[term]]  or  [[term|shown text]]     glossary term (first use per chapter gets a dotted-underline popover)
{{xp_section}} {{xp_lab}} {{xp_q1}} {{xp_q2}} {{xp_chapter}} {{xp_capstone}} {{pass}} {{questions}}   XP variables
```

Also available: `**bold**`, `*italic*`, `` `code` ``, `[text](/other-chapter/)` internal links (root-relative; the build adds the base path), bullet lists with `- `, numbered lists with `1. `, tables with `|`, and fenced code blocks with an optional label: three backticks then `python file.py`.

**Callout types are only ASIDE, HEADS UP, and TRY IT.** Do not invent others.

**Checkpoint** (exactly 5 questions, 4 options each, vary which position is correct):

```
:::checkpoint
Q: Question text?
- wrong option
* correct option
- wrong option
- wrong option
Why: Short explanation shown after every answer (and after a wrong one). Teach, do not scold.

Q: Next question...
:::
```

A checkpoint completes once every question has been attempted, so wrong answers still teach (the Why text). Questions must test understanding, not trivia, and must follow the chapter's checkpoint spec in your assignment.

**Lab** (inside the section it belongs to; this is the sidebar nesting from `site.json`):

```
:::lab 1.1 | Rules vs Learning
Goal: One sentence stating what the student is trying to do.
Noscript: One or two sentences saying what the lab would have shown with JavaScript on.
Explain: The "what did that show?" explanation. It is revealed after the lab is completed.
Can span several paragraphs and bullets.
:::
```

The build writes the lab to its own page (`/<chapter-slug>/lab-X-Y/`) and leaves a short link block with the goal in the chapter. The lab page wraps this in the lab frame (tag line `LAB 1.1 · Name · +25 XP`, goal, `.lab-ui`, result line, explanation) and lazy-loads `assets/labs/lab-1-1.js` when it nears the viewport.

### Sources: `content/sources/NN.json`

```json
[
  { "title": "Exact title of the page or paper", "url": "https://...", "accessed": "November 2026",
    "used": "the specific claim in this chapter that it supports" }
]
```

Every fact that is not common knowledge needs an entry. Only list sources you actually opened.

### Glossary: `content/glossary/chNN.json`

```json
[ { "term": "overfitting", "def": "One plain-English sentence.", "example": "One concrete example." } ]
```

Every `[[term]]` you use must be defined somewhere. Before adding a term, check `content/glossary/*.json` for an existing one (another agent may add the same term at the same time; that is fine, the first definition wins). Define roughly 5-10 terms per chapter that your chapter introduces. Do not define terms you do not use. Terms are lower-case in `[[ ]]` matching.

## Voice (cpu.land's register, in your own words)

Do:
- First person, curious, a little chaotic, never condescending. The narrator is also learning and says so.
- Admit confusion and wonkiness ("this part confused me for an embarrassing amount of time").
- ALL-CAPS exclamations sparingly, for real surprises.
- Tangents go in labeled ASIDE callouts so the main line stays clear.
- "I checked" moments that show where a fact came from.
- Each chapter gets a running gag and one recurring one-line refrain after cool facts. Invent your own and keep them different from other chapters'. Do not reuse lines from `00-intro.md` or from the examples below.
- Be funny at the expense of the technology, the hype, and the narrator, never the students.
- An analogy for every abstract idea, then say where the analogy breaks.
- Blunt about uncertainty: "scientists disagree," "this is changing fast," "I could not verify this."

Don't:
- Moralize, scold, lecture. Students are capable people deciding for themselves.
- Hype or doom. No "AI will take all the jobs," no "AI will solve everything."
- Corporate or edtech voice ("leverage," "unlock your potential," "empower," "journey").
- Emoji as decoration.
- Joke about self-harm, eating disorders, or bullying.

Calibration lines (do not reuse verbatim): "Congratulations, you now know more about tokenization than most people arguing about it online." / "The model is not lying to you. Lying requires knowing the truth. It is doing something weirder."

Read three random paragraphs aloud before you finish. If any sound like an edtech brochure, rewrite them.

## Content integrity rules (non-negotiable)

1. **Accuracy first.** Every non-common-knowledge claim gets a source in `content/sources/NN.json`. Anything that can go stale (tool names and features, free-tier limits, age requirements in terms of service, citation formats, energy and water figures, court cases, policies, standards, statistics) must be verified with web search/fetch NOW, labeled "as of November 2026" in the text, and sourced. If you cannot verify a number, do not use it: write "estimates vary widely" and link what you found. Never state time-sensitive facts from memory.
2. **Do not name winners.** Describe tool categories and what to look for. Where products are needed as examples, name several, label "examples as of November 2026," never rank or recommend one.
3. **Contested topics** (copyright, AI and jobs, safety, regulation, whether models "understand"): present the strongest version of each main position fairly, say plainly what is unresolved, do not push a conclusion.
4. **Age-appropriate.** No explicit content, no detailed harm instructions, no jailbreak or filter-evasion content, no tips for evading AI detectors or academic dishonesty.
5. **No copyrighted text reproduced.** No lyrics, poems, long quotes. At most a short phrase per source, with attribution. Prefer paraphrase.
6. **Privacy.** No real student data. All example names, schools, emails, and messages are fictional and plainly so.
7. **No unverified claims about named people or companies.** Describe documented events neutrally with sources.
8. **Health and safety.** Emotional-reliance content (Ch. 8) follows its spec; 988 (US) and "talk to a trusted adult"; no detailed self-harm content anywhere.
9. **Real content only.** No Lorem ipsum, no placeholders, no generic microcopy, no "TODO".
10. **Do not state that facts were checked by a human.** The site's AI-use disclosure is handled elsewhere. You report what you verified and how, in your final report.

How to research: use WebSearch (mode "standard" first, "extended" for hard-to-find or recent facts) and fetch pages to read primary sources (the actual standard, court docket summary, paper, terms-of-service page, official style guide). Prefer primary and official sources. Record the access month in sources.

## Illustrations

Original, hand-drawn-feeling inline SVG, one consistent style: copy the structure of `content/figures/mystery-box.svg` (stroke `currentColor` 2.2, round caps and joins, one `feTurbulence` + `feDisplacementMap` wobble filter with a unique filter id per file, accent via `var(--accent)`, muted via `var(--muted)`, text via `font-family="var(--mono)"`). Colors must come from CSS variables so dark mode works. Use `<title id="fig-NAME-t">__ALT__</title>` exactly as in the example (the build replaces `__ALT__` with the alt text you give in the directive). Each figure has real alt text and a real caption that explains something. No stock photos, no AI-generated images, no real people's likenesses, no logos of AI products. Aim for one to three illustrations per chapter, each earning its place (a diagram that teaches).

## Labs: how to build them

File `assets/labs/lab-X-Y.js` (for lab `X.Y`), vanilla JS, no libraries, no network calls, no external fonts. Pattern:

```js
AWO.registerLab('1.1', function (ui, api) {
  // ui: the empty .lab-ui element, yours to fill (build DOM with createElement; avoid innerHTML with unescaped text)
  // api.result(text)    set the live-region result line (aria-live polite). Use it to announce outcomes.
  // api.complete(info)  call EXACTLY when the lab's goal state is reached. Awards the lab XP once, reveals the explanation. info is any small JSON.
  // api.flag(name)      set a named flag (for badges that need a stricter condition). Call BEFORE api.complete.
  // api.done()          true if already completed on a previous visit
  // api.get(k) / api.set(k, v)   small JSON persisted in the browser for this lab (not XP-related), e.g. a form draft
  // api.reveal()        show the explanation without completing
  // api.reducedMotion   true if the user prefers reduced motion (skip animations)
});
```

Requirements for every lab:

- **Goal-state XP only.** `api.complete()` runs only when the goal described in the spec is genuinely reached, never on a mere click or on load. If `api.done()` is already true, still let the student replay; completing again is a no-op.
- **Deterministic, canned data.** No randomness that changes correctness. If you use randomness for flavor (a sampled word), seed it or make correctness independent of it.
- **Keyboard only works.** Everything operable with Tab, Shift+Tab, Enter, Space, arrow keys where natural. Visible focus is provided by the global style; do not remove outlines. Use real `<button>`, `<input>`, `<select>`, `<fieldset>`/`<legend>`. If you draw on an SVG/canvas, provide a keyboard path to every action (for example, add points with number inputs and a button as well as by clicking).
- **Announce results** through `api.result()` (a live region). Never rely on color alone: pair color with text, shape, or pattern.
- **44px minimum tap targets** for buttons, inputs, and select controls (`.btn` already satisfies this). Respect `api.reducedMotion`.
- **Visual language (DESIGN.md):** no cards, no drop shadows, no rounded corners, no gradients. Use the CSS variables `--paper --tint --ink --muted --accent --ok --rule --hair --mono --sans`. Mono uppercase micro labels via the existing `.lab-label` class; controls use `.btn`; rows use `.lab-row`. If you need extra CSS, put it in `assets/labs/lab-X-Y.css` (loaded automatically if it exists) and scope every selector under `.lab[data-lab="X.Y"]`.
- **Honest framing.** Toy models are labeled as toys, and simplified vocabularies/data as simplified, inside the lab, and the Explain text says where the toy stops being true.
- **Robust.** Handle empty input, very long input, rapid clicking. Never throw. No `eval`, no `document.write`.
- **Not blocking.** If something fails, the chapter still reads. Keep each lab file focused (aim under about 600 lines).

## Testing your work (you share the machine with other agents)

- Build into your OWN output folder, never `dist/`: `python build.py --out dist-<yourname>` (from the project root `C:\Users\vishalverma6\Downloads\website`). Read the WARN lines: fix any that concern your files (missing glossary terms, missing lab files, checkpoint errors).
- Serve it on your OWN port (given in your assignment) in the background: `python -m http.server <port> --directory dist-<yourname>`. Do not use `preview_start` (it would collide with the shared preview server).
- To check pages in the Browser pane, create YOUR OWN tab with `tabs_create` and pass its `tabId` to every browser call; never navigate, reload, or close other tabs. The pane may be hidden (animation frames and timers throttle when hidden); prefer `javascript_tool` DOM checks and `get_page_text`/`read_page` over screenshots, and take at most a few screenshots. Use `javascript_tool` to drive labs and assert goal-state behavior and that XP is awarded (state is `localStorage['awo:v1']`; `AWO.state()` gives it). Clear it between tests with `localStorage.clear()`.
- Verify for each lab: it mounts; keyboard path works; the result line updates; completion fires only at the goal state; explanation appears; no console errors (`read_console_messages`).
- Verify the chapter: sections match the planned outline, no console errors, sidebar renders every section, the checkpoint works.
- When done, stop your http server and delete your `dist-<yourname>` folder. Reset any viewport emulation you set.

## Final report (your last message)

Keep it short and concrete: files written; word count of prose (build prints it, or compute it); what you verified online (each time-sensitive fact with its source and "as of"); anything you could NOT verify and how the text handles it; every "as of" claim that will need periodic refresh; labs tested and how; changes you want made to files you do not own; open issues. Do not claim a human fact-checked anything.
