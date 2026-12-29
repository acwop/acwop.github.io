# Final report: Autocomplete With Opinions

Status as of 17 November 2026. The site builds with `python build.py` and deploys as static files from `dist/`.

## What exists

- 11 chapters (Ch. 0 to 10), 25 labs plus the capstone, 50 checkpoint questions, 88 glossary terms, 17 badges, 8 levels, the Trophy Case, Glossary, Sources, For Teachers, 404, Ctrl+K site search, and a settings panel (theme, text size, spacing, fonts including OpenDyslexic, animations, accent color, read aloud).
- Maximum XP is computed at build time: **3,010** (sections x 10, labs x 25, capstone 300, questions x 10, chapter bonus 50 x 11). The spec's per-chapter XP figures did not add up under its own rules, so they were not used.
- Page weight (gzipped HTML + shared CSS and JS): 25 to 41 KB per chapter, far under the 400 KB budget. Labs are lazy-loaded (6 to 17 KB per chapter). Fonts are self-hosted (about 100 KB).
- No analytics, cookies, or third-party requests. Progress and lab drafts live in one `localStorage` record (`awo:v1`).

## Checked in this build

- Banned content scan over all content and assets: no Lorem ipsum, no "Feature one", no Inter or Roboto, no purple or indigo, no em dashes, no emoji, no box-shadow, no radius except the 50% progress glyph. The only gradients are the functional bar-edge fade and the progress-glyph fill.
- No broken internal links or in-page anchors across 16 pages, no duplicate element IDs, and no horizontal overflow at 390, 768 or 1024 px on any page.
- Every chapter has the opening furniture, the planned sidebar sections, recap, checkpoint (not Ch. 10, by design), sources block, padded bottom, and prev/next links.
- All 25 labs mount without console errors. Each author agent drove its own labs in a browser and confirmed XP is awarded only at the goal state.
- A simulated full playthrough reaches exactly 3,010 of 3,010 XP, level 8, and all 17 badges. The certificate appears at 100%, and the typed name is not stored. Export, import, and the two-step reset work.
- Contrast: palette ratios computed in DESIGN.md (light and dark). Lab 3.1's token tints were computed by its author, not viewed in dark mode.

## Known gaps (not done or not verified)

1. **Length.** The build counts about 38,700 words (this includes tables, prompt blocks, and lab explanations); by the authors' own prose counts the chapters are roughly 40 to 80 percent over their targets. The spec asked for about 20,000 to 22,000. Heaviest overshoots: Ch. 8, Ch. 5, Ch. 3, Ch. 7. Nothing was cut blind. The authors named easy cuts in their reports. Decision (17 Nov 2026): the editor chose to keep the current length.
2. **Open Graph image.** There is none yet (no image tooling here); `og:image` is emitted only if `assets/og.png` exists and `baseUrl` is set. The one-pager, print edition and PDF were removed at the owner's request.
3. **Deploy URL.** `baseUrl` in `content/site.json` is empty, so canonical links and `sitemap.xml` are skipped. The GitHub URL in `content/site.json` is still a placeholder (`TODO-replace`), and the footer's "Open source on GitHub" link and the "report an error" text depend on it.
4. **Human review.** Nothing here was checked by a human. The Sources page says: "Last human review of facts: not yet recorded." Someone must review the facts against the sources and then update that line.
5. **Weakly verified items** (read through search excerpts or abstracts only): Chicago note format and parts of the APA guidance (Ch. 9); the Common App AI policy wording (Ch. 9, weakest); Obermeyer et al. figures via secondary pages; the Mistral energy figures via a third-party summary; several learning-science studies read as abstracts (Ch. 6); Gemini, Copilot and other terms read through a summarizing fetch tool, so age facts are paraphrases and students are told to read the current terms.
6. **Not tested:** keyboard-only passes on every lab (controls are native elements, but not all were tabbed through); screen readers; real print preview of labs that open a print sheet; reduced-motion code paths; layout and figure polish at readable size (the preview pane was too small for useful screenshots); the site with JavaScript disabled (it is static HTML with noscript fallbacks, but this was not exercised).
7. **Badge rules to consider tightening.** Citation Needed (Lab 7.2) can be earned by flagging every reference, because the spec allows false alarms; the UI says so openly. Lateral Thinker (Lab 7.3) can be earned on a replay.
8. **Teachers page.** It maps chapters to the 2026 CSTA standards (the 2017 codes are not mapped; teachers are told to ask their state for a crosswalk), AI4K12's five big ideas, and ISTE indicator titles. The mapping is the editors' own alignment and labeled unendorsed. Re-skim it against the final chapter text.
9. **Fabricated references in Lab 7.2** were searched and found to match no real work, but that was done by search at one point in time.

## "As of November 2026" items to refresh periodically

By chapter. Each is labeled in the text and cited in `content/sources/NN.json`.

- **Ch. 1:** OECD AI-system definition; "no agreed definition of AGI"; Lab 1.2 typical-design statements (Roomba, chess engines, maps ETA); everyday examples (Face ID, Translate, Stockfish, Roomba).
- **Ch. 3:** context window sizes and the 555K-word figure; model cutoff dates; Anthropic publishing its system prompts; Google's note on Gemini 3.6 Flash and later ignoring custom temperature; "engineers have not eliminated hallucination."
- **Ch. 4:** every product-name example; the age and consent table (5 rows verified, Meta AI, xAI and Perplexity not verified); NotebookLM renamed Gemini Notebook; GitHub student Copilot eligibility; OpenAI terms effective date; Khanmigo and Grammarly descriptions.
- **Ch. 5:** vendor prompting-guide pages.
- **Ch. 6:** the study-technique table; the Bastani et al. figures.
- **Ch. 7:** the Charlotin hallucination-case count (2,306, updated 16 Nov 2026); that the FTC and FBI pages still give the quoted advice; Walters and Wilder figures (older models); Lab 7.2 statements that fabricated DOIs do not resolve and the journal volume/year facts.
- **Ch. 8:** privacy and training settings for four services plus Google and OpenAI education accounts; copyright case status (Bartz v. Anthropic settlement, NYT v. OpenAI, Kadrey v. Meta, Thomson Reuters v. ROSS, Copyright Office Part 3); energy and water figures (Google, OpenAI, Epoch, Mistral, Li et al., IEA); 988 details; the Common Sense Media position; NIST AI RMF revision status.
- **Ch. 9:** MLA (2025 revision), APA (Sept 2026 guide), and Chicago guidance; detector vendor statements (Turnitin 2023); university and Common App AI policy wording; the CDT survey figure.
- **Ch. 10:** each no-code tool's current terms, ages, and free tiers; Orange version; the Stanford "canaries" gap figure; the International AI Safety Report conclusions; keep-learning course details.
- **For Teachers:** CSTA 2026 standards and state adoption; ISTE version (4.02, 2024); AI4K12 draft status; TeachAI toolkit; FTC COPPA FAQ; FBI family-code-word PSA; 988; and the privacy claims (no analytics, no third-party requests, no cookies), which must be rechecked whenever any lab or page changes and depend on the final host's logging.

## Not verified at all (the text says so, or avoids the claim)

AI-winter dates; training-set sizes of current models; per-query energy figures that are reliable (contested); prices of any tool; Teachable Machine's own FAQ and privacy notice; Machine Learning for Kids' cost; the Lobe tool (dropped); Mobley v. Workday and the Nature dialect-bias paper (left out); everyday energy comparisons (only one side could be sourced, so none are made).

## Spec departures worth knowing

- Python static generator instead of Astro/MDX (no Node on the build machine). Content is still separate Markdown with frontmatter.
- ASIDE callouts are collapsed by default so "open every ASIDE" is a real action; the one skip-ahead note on the home page is an always-open `aside+`.
- Ch. 0's H1 is the site title with a `Chapter 0: Intro` eyebrow.
- Ch. 10 has no checkpoint (the spec's sidebar for it omits one).
- The AI-use disclosure on the Sources page states that AI drafted, researched, and coded the site.

## Changes after owner review (17 Nov 2026)

- Top bar decluttered (no Part labels, calmer type). Per-chapter directory list and all "Edit on GitHub" links removed; the only GitHub link is in the footer.
- Checkpoints no longer show a score or pass text. A checkpoint completes when every question has been attempted; correct first try earns 10 XP, a correct retry earns 5. The "It's Not Magic" badge now means completing the Chapter 1 checkpoint.
- Per-chapter sources block replaced by a "Sources" button in the footer that opens that chapter's list.
- One-pager, print edition and PDF removed.
- Accent is herbal green by default (never orange). Settings panel: theme (auto, light, dark, high contrast), text size, line/letter/width spacing, reading font (Atkinson Hyperlegible, OpenDyslexic), animations off, accent presets plus custom color (contrast-adjusted), and read aloud via the browser's built-in voices.
- Ctrl+K (or `/`) search across all chapters, the glossary, Sources and the teachers page. The index is about 570 KB raw and loads only on first use.
- Not tested: read aloud with a real screen reader or on every browser (the site's own player uses the Web Speech API); OpenDyslexic and Hyperlegible look at readable size; keyboard-only passes through the settings panel.
- The settings copy says plainly that the site should work with screen readers but has not been tested with all of them.

## Further changes after owner review (17 Nov 2026, second pass)

- Sources is now a plain footer link like Glossary and Trophy Case (it still opens the current chapter's list). The padded blank area at the bottom of chapters and its joke lines are removed.
- Byline reads "Written by riverside", with no "narrator the editors invented" note and no "free, no account" line (that is stated elsewhere). Body text that called the narrator "Wren" was reworded. **Please note:** the first-person stories in the chapters (for example the Chapter 0 origin story) are invented storytelling. The AI-use statement on the Sources page now says so plainly instead of calling the narrator a fictional persona. Keep that in mind if the byline name is a real person.
- Space added between "Check answer" and the result (the earlier rule was being overridden by the general paragraph style).
- Scrollbars (page, sidebar, dialogs, code, tables) are flat, square and theme-aware in Chrome, Edge and Safari; Firefox gets a thin themed scrollbar through its own properties.
- Accent color is presets only (six). The custom color picker is gone, and any earlier custom choice saved in a browser is dropped.

## Reference Page and citations (28 Dec 2026)

- New **Reference Page** tab: Team ID tag, two PDF download buttons, and a Works Cited list in MLA 9 (169 sources after merging duplicates across chapters, plus typefaces, standards, and cpu.land). Entries are generated from structured fields in `content/sources/*.json`, so formatting is uniform. Set `teamId` in `content/site.json`. Put `SCC.pdf` and `Resources-and-AI-Reflection-Form.pdf` in the project root.
- Authors, dates, containers, and publishers were looked up page by page (page bylines and meta tags, Crossref for DOIs, arXiv records). Where a page shows no author or date the field is blank and MLA lets the entry start with its title. 58 of 183 records have no date; 20 have no author or organization.
- No images are used from outside sources (all SVG, drawn for this project), so there are no image credits. Fonts, the WCAG standard, MDN, and cpu.land are cited.
- Claude is deliberately not cited on this page, per the owner (it belongs in the AI reflection form). The Sources page still carries the AI-use statement.

**Entries not fully verified** (listed as found, flagged `metadata-unverified` in the data; please open them by hand and complete or confirm): Bjork and Bjork chapter (date, publisher, and editors came from search snippets; Macmillan lists a 2015 second edition); Nature Human Behaviour "Volumes" (503); NobelPrize.org Marie Curie facts (403); JURIST on the $1.5 billion Anthropic settlement (403, title from a search listing, no author or date); APA blog "Citing generative AI in APA Style: Part 1" (blocked, title from a search listing); Chicago Manual of Style Q&A faq0422 (redirects to a login page); Common App Fraud Policy (only headings readable, so the AI clause quoted in Chapter 9 is still unconfirmed against the official page). The eight DOI journal articles in Chapter 6 were cited from Crossref records rather than the publisher pages, and keep an access date of Nov. 2026.

**Corrections found along the way:** the Chapter 9 source for Liang et al. pointed at the wrong arXiv paper (2304.03271, "Making AI Less Thirsty"); it is now 2304.02819. Two URLs that now redirect (Oxford Internet Institute, Common Sense Media) were updated.

**Chapter text that is now behind its sources** (the "as of November 2026" labels are still honest, but a reader checking today will see differences): the Charlotin hallucination database now shows 2,479 cases (the chapter says 2,306); Anthropic's models page now lists newer models with Oct 2026 cutoffs and 1M-token windows (Chapter 3 says Jun 2026 and 200K to 1M); the NYT v. OpenAI tracker was last reviewed 20 Dec 2026; the NIST page now reads "SI Risk Management Framework" and announces a draft 2.0 dated 9 Dec 2026 with no specific AI RMF 1.0 release day on the page. Chapter 9's Common App claim and the Chapter 8 JURIST figures (480,000+ works per one report, 20 or 21 July 2026) should be re-checked when someone reviews the chapters.

## Declutter pass (28 Dec 2026)

- Team ID is set to 12345-6 and shown as plain text.
- Top bar and Chapter Contents dim to 62% until hovered or focused; the contents sidebar is pinned to the far right of the window with the article centered, has no scrollbar at any tested height (650, 768, 900 px), shows only section titles (subsections appear under the section being read), and marks read sections with a small dot instead of bullets.
- Labs moved to their own pages with a Back button that restores the reader's scroll position. All 25 lab pages mount without errors. Because lab text left the chapters, chapter prose counts (and reading minutes) now exclude lab explanations; the site total dropped from about 287 to 268 minutes.
- The owner plans to rebuild the labs. Their current UX (button layout, instructions) is unchanged and still has the problems the owner described.

## Layout pass after studying cpu.land's source (28 Dec 2026)

- Article is now exactly centered in the area left of the sidebar (checked at 1100, 1366, 1600, 1920 px, within 2px). Footer moved into the article column.
- Top bar hides on scroll down and returns on scroll up; the bar's fade is graded by distance from the current chapter.
- cpu.land's repo (Astro, MIT-licensed code, no separate content license found) was added to the Reference Page as a design reference. Nothing from it was copied.

## Static hosting (28 Dec 2026)

The output was already fully static: `dist/` is HTML, CSS, JS, fonts, and JSON, with no server-side code, no forms, and no third-party requests (the only network call is loading `search-index.json`, a static file). Verified by building with a sub-folder base and serving it with a plain file server: styles, fonts, search, lab pages, the back button, the 404 page, and the favicon all work. Added `--base` and `--site-url` build flags, `.nojekyll`, `.gitignore`, and a GitHub Actions workflow that builds and publishes to GitHub Pages and sets the address automatically. Not tested: the workflow itself running on GitHub (it needs a repository and the Pages setting).
