To rebuild the site after any change:   python build.py
To preview locally:                     python build.py --serve   (then open http://localhost:4173)

1. ADD THE TWO PDFs
2. SET THE GITHUB LINK
3. REPLACE THE DUMB FAVICON
8. THE "riverside" BYLINE
9. CHAPTER TEXT THAT HAS GONE STALE
   Several pages changed after the chapters were written (full list in
   FINAL-REPORT.md): the hallucination case count (2,479 now vs 2,306 in
   Chapter 7), the Claude model dates and context windows in Chapter 3, the
   NIST framework page, the NYT v. OpenAI tracker, and the Anthropic
   settlement figures in Chapter 8. The "as of November 2026" labels are still
   honest, so you can either update the text or leave it as a dated snapshot.
10. THE LABS
11. THE TEAM ID

WHERE THINGS LIVE
content/site.json          title, byline, team ID, GitHub link, site address, PDFs
content/chapters/*.md      the chapter text
content/sources/*.json     every source (feeds the Reference Page)
content/pages/             For Teachers page and the AI-use statement
assets/labs/               the lab scripts
README.md                  how to run, add a chapter, how XP works
FINAL-REPORT.md            what was verified, what needs refreshing, known gaps
docs/AUTHORING.md          writing rules; docs/CITATIONS.md the citation fields
