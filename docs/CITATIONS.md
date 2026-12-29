# CITATIONS.md: adding MLA metadata to every source

The site has a Reference Page that lists every source in MLA 9th edition style. Each source lives in a JSON file under `content/sources/`. The build turns structured fields into the MLA string, so your job is to supply **accurate structured metadata**, never a hand-written citation.

## The rule that matters most

**Never guess or invent metadata.** Every author, date, title, container, and publisher you write must come from the page itself (byline, citation meta tags such as `citation_author` / `citation_publication_date`, JSON-LD, the visible "published" or "last updated" line) or from an authoritative record (Crossref for DOIs, arXiv for preprints, the court's own page for case documents). If a field cannot be determined, leave it out. MLA handles missing authors and dates gracefully (an entry just starts with the title, or has no date). A blank is correct; a plausible guess is a defect.

## Entry schema

Existing fields (keep them): `title`, `url`, `accessed`, `used`. Add or correct these:

```json
{
  "title": "Attention Is All You Need",
  "url": "https://arxiv.org/abs/1706.03762",
  "accessed": "28 Dec. 2026",
  "used": "(unchanged, keep as is)",
  "kind": "preprint",
  "authors": ["Vaswani, Ashish", "Shazeer, Noam", "Parmar, Niki"],
  "org": "",
  "container": "arXiv",
  "publisher": "",
  "date": "12 June 2017",
  "vol": "", "no": "", "pages": "",
  "doi": "",
  "note": ""
}
```

- `title`: the real title of the cited page, paper, or document, exactly as it appears there (title case as the source writes it). If the old title was a loose description, replace it with the true title.
- `kind`: one of `web` (a page on a website), `article` (journal or magazine or news article), `preprint`, `report` (a report, white paper, or standard), `book`, `legal` (a court order, statute, or legal document), `dataset`, `software`, `video`.
- `authors`: personal authors in order, each as `"Last, First Middle"` (keep initials the source uses). Include **all** authors; the build shortens to "et al." itself. Empty list if there is no personal author.
- `org`: a corporate or organizational author (for example `"OpenAI"`, `"Federal Trade Commission"`, `"World Wide Web Consortium"`) when the page credits an organization and no person, or when the document is the organization's own policy or terms. Leave `authors` empty in that case. Never fill both unless the page truly credits both.
- `container`: the larger work the item sits in: the website's name for a web page (for example `"The Hapgood Blog"`), the journal, the book, the newspaper. For a page whose website name equals the organization author, the container is still the site name; the build avoids repeating a publisher that equals the author or container.
- `publisher`: only when different from the container and from the author/org (for example a university hosting a PDF, an ACM press). Otherwise leave blank.
- `date`: publication date in MLA form: `"12 June 2017"`, `"Aug. 2025"`, or `"2019"`. MLA month abbreviations: Jan., Feb., Mar., Apr., Aug., Sept., Oct., Nov., Dec.; May, June, July stay in full (the build also normalizes this). If the page shows only an "updated", "effective", or "last reviewed" date, use that date and put `"note": "updated"` (or `"effective"`) so the build can label it. If no date is shown anywhere, leave `date` empty.
- `vol`, `no`, `pages`: for journal articles (pages like `"1-38"` or `"610-23"` or an article number prefixed like `"Article 12"` as the source gives it).
- `doi`: the bare DOI (`10.1145/3571730`) when the item has one; the build prints it as a `https://doi.org/` link.
- `accessed`: set to `"28 Dec. 2026"` **only if you actually opened the page successfully today** while doing this task. If you could not open it, keep the existing value and put `"status": "metadata-unverified"` on the entry.
- `url`: keep unless the page has permanently moved; if you verify a redirect or a better canonical or official URL, update it and mention it in your report.
- Keep the entry's position in the file and do not delete entries, even duplicates of another chapter's source (a different agent handles the other files).

## How to look things up

- Fetch the page (the web fetch tool or the browser) and read the byline and date. Look for `<meta name="citation_...">`, `<meta property="article:published_time">`, `og:site_name`, and JSON-LD if the visible page is thin.
- Papers: open the DOI on `https://api.crossref.org/works/<DOI>` (PowerShell `Invoke-RestMethod`) for authors, container, volume, issue, pages, and year. arXiv: the abs page lists authors and the submission date; for arXiv items use `kind: "preprint"`, `container: "arXiv"`, and put the arXiv identifier in `note` as `arXiv:1706.03762`.
- Terms of service, privacy pages, help-center articles: the company is the `org`; use the effective or updated date if shown.
- Court documents: `kind: "legal"`; `title` is the case caption and document name (for example `"Mata v. Avianca, Inc., Opinion and Order on Sanctions"`), `container` is the court, `date` is the filing date, and put the docket number in `note`.
- Pages that block fetching (403) or load only with JavaScript: try the browser, try the page's official PDF, or try a search-result snippet for the byline and date. If you still cannot confirm a field, leave it blank and set `"status": "metadata-unverified"`.

## Working rules

- Edit only the JSON files assigned to you. Keep valid JSON (`python -c "import json,sys;json.load(open(sys.argv[1],encoding='utf-8'))" <file>` to check). Use UTF-8 and keep curly quotes in titles if the source uses them.
- Do not run `python build.py` into `dist/`. If you want to check how entries render, build with `--out dist-<yourname>` (read the output, then delete that folder).
- Work through every entry. Do not skip entries because they look "obvious." The page's metadata must come from the page.
- Do not edit `used` notes except to fix an obvious typo.
- Do not mention or cite any AI assistant or model as a source of anything.

## Report (your final message)

Short and concrete: how many entries you completed with fully verified metadata; the entries you changed the URL or title of (old and new); entries where a field was left blank because the page does not show it (list which field); entries you could not open (`metadata-unverified`) and why; anything that looked wrong (a source that does not seem to support what the `used` note claims, a dead link, a retracted paper).
