AUTOCOMPLETE WITH OPINIONS: EVERYTHING LEFT FOR YOU TO DO
Last updated 28 Dec 2026. This file is not part of the website (it is never published).

Project folder: C:\Users\vishalverma6\Downloads\website
To rebuild the site after any change:   python build.py
To preview locally:                     python build.py --serve   (then open http://localhost:4173)


=====================================================================
A. BEFORE YOU CAN DEPLOY (the site will look broken without these)
=====================================================================

1. ADD THE TWO PDFs
   Put both files directly in the project folder, next to build.py:
       SCC.pdf
       Resources-and-AI-Reflection-Form.pdf
   (The second name was my guess. If yours is named differently, edit the
   "documents" list in content/site.json to match.)
   Until the files are there, both download buttons on the Reference Page
   lead to a 404 page. The build prints a warning for each missing file.

2. SET THE GITHUB LINK
   In content/site.json, change "repo" from
       https://github.com/TODO-replace/autocomplete-with-opinions
   to your real repository URL. It feeds the "Open source on GitHub" link in
   every page footer. Chapter 0 and the AI-use statement also tell readers to
   report errors through that link. You can also delete the "repoNote" line;
   it is no longer shown anywhere.

3. PICK A HOST AND PUBLISH  (the site is already static: no server needed)
   Running "python build.py" turns the project into the "dist" folder, which is
   plain HTML, CSS and JavaScript. Any static host can serve it. Python is only
   needed on YOUR computer (or in the host's build step), never on the server.

   OPTION A: GitHub Pages, publishes automatically (recommended)
     a. Create a repository on GitHub and push this whole project folder to it
        (the PDFs from step 1 must be inside it; "dist" is ignored on purpose).
     b. In the repository: Settings > Pages > "Source" = "GitHub Actions".
     c. Every push to the "main" branch now builds and publishes the site. The
        file .github/workflows/deploy.yml does this. It sets the site address
        by itself, so you do NOT need to edit "baseUrl" or "base":
          https://USERNAME.github.io/REPO/        (normal repository)
          https://USERNAME.github.io/             (repository named USERNAME.github.io)
     d. Watch progress under the repository's "Actions" tab.

   OPTION B: Cloudflare Pages or Netlify (connect the same GitHub repository)
     Build command:     python build.py
     Output directory:  dist
     They serve from the root of your domain, so leave "base" empty. If the
     build step cannot find Python, choose Python 3.12 in the host's settings.
     Then set "baseUrl" in content/site.json to your final address (this turns
     on canonical links and the sitemap).

   OPTION C: no automation
     Run:  python build.py   and upload the CONTENTS of "dist" to any static host.
     For a host that serves the site from a sub-folder, build with:
         python build.py --base my-repo --site-url https://example.github.io/my-repo
     (Type "my-repo" WITHOUT a leading slash: Git Bash on Windows rewrites a
     leading slash into a drive path. The build refuses that and tells you.)

   Good to know
     - Do steps 1 and 2 first: the build copies the PDFs and bakes in the links.
     - Double-clicking dist/index.html will NOT look right (pages use addresses
       that start with "/"). To preview, run:  python build.py --serve
     - No host can promise to be free forever, but the output is plain files, so
       moving later takes minutes. Keep the project in git and you can always
       rebuild and publish it somewhere else.

4. (Folded into step 3.)

4.5. REPLACE THE DUMB VIBECODED FAVICON
=====================================================================
B. BEFORE ANYONE RELIES ON IT
=====================================================================

5. CHECK THE FACTS, THEN UPDATE THE REVIEW LINE
   The Sources page ends with:  "Last human review of facts: not yet recorded."
   Someone needs to go through the chapters against their sources. Then change
   that line in content/pages/ai-use-policy.md (the last line of the file).
   The site should not claim a review that has not happened.

6. LOOK AT SEVEN CITATIONS BY HAND
   The sites below blocked my research agents, so each citation is missing
   details or was only partly confirmed. Open each page, then fix the matching
   entry in the file listed (content/sources/). Delete the line
   "status": "metadata-unverified" once an entry is complete.
     - Bjork & Bjork chapter, "Making Things Hard on Yourself..."   (06.json)
         date, publisher, and editors came from search snippets only
     - Nature Human Behaviour "Volumes" page                        (07.json)
     - NobelPrize.org, Marie Curie facts                            (07.json)
     - JURIST, the $1.5 billion Anthropic settlement                (08.json)
         no author or date
     - APA Style blog, "Citing generative AI in APA Style: Part 1"  (09.json)
     - Chicago Manual of Style Q&A (faq0422)                        (09.json)
     - Common App "Fraud Policy"                                    (09.json)
         MOST IMPORTANT: Chapter 9's claim about Common App's AI rule is not
         yet confirmed against the real page. Read the actual policy and fix
         the sentence in content/chapters/09-playing-fair.md if needed.

7. CONFIRM THE ATKINSON HYPERLEGIBLE LICENSE
   The license agreement sits behind a link my agent could not open:
       https://brailleinstitute.box.com/s/rin3vzegmcy7sil28yfqslz2r5etv5nl
   Open it and make sure the terms allow how the site uses the font (it is an
   optional reading font in Settings). If not, remove it from Settings.


=====================================================================
C. DECISIONS FOR YOU
=====================================================================

8. THE "riverside" BYLINE
   The chapters tell first-person stories (for example, the Chapter 0 origin
   story) that are invented. The AI-use statement now says the narrator's
   stories are written storytelling, not real events. Make sure you are
   comfortable with that under your name. The byline text is "persona" in
   content/site.json.

9. CHAPTER TEXT THAT HAS GONE STALE
   Several pages changed after the chapters were written (full list in
   FINAL-REPORT.md): the hallucination case count (2,479 now vs 2,306 in
   Chapter 7), the Claude model dates and context windows in Chapter 3, the
   NIST framework page, the NYT v. OpenAI tracker, and the Anthropic
   settlement figures in Chapter 8. The "as of November 2026" labels are still
   honest, so you can either update the text or leave it as a dated snapshot.

10. THE LABS
   You plan to rebuild them. They still work, on their own pages with a
   "Back to the chapter" button. Their layout and instructions are unchanged.

11. THE TEAM ID
   It is set to 12345-6. Change it in content/site.json ("teamId") when you
   have the real one.


=====================================================================
D. OPTIONAL
=====================================================================

12. A SHARE-PREVIEW IMAGE
   Add a 1200 x 630 PNG at assets/og.png. The site uses it automatically for
   link previews once "baseUrl" is set (step 3). I could not generate one here.

13. NOTHING TO DO FOR THESE (already done)
   - Favicon: assets/favicon.svg, favicon.ico, apple-touch-icon.png (redraw
     with:  python tools/make_icons.py)
   - Reference Page with MLA citations, built from content/sources/*.json
   - Search (Ctrl+K), settings panel, accessibility options
   - No outside images are used, so there are no image credits. If you ever add
     one (even a CC0 or free-to-reuse image), add it as an entry in a file in
     content/sources/ and it will appear on the Reference Page.


=====================================================================
WHERE THINGS LIVE
=====================================================================
content/site.json          title, byline, team ID, GitHub link, site address, PDFs
content/chapters/*.md      the chapter text
content/sources/*.json     every source (feeds the Reference Page)
content/pages/             For Teachers page and the AI-use statement
assets/labs/               the lab scripts
README.md                  how to run, add a chapter, how XP works
FINAL-REPORT.md            what was verified, what needs refreshing, known gaps
docs/AUTHORING.md          writing rules; docs/CITATIONS.md the citation fields
