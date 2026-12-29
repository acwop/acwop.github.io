#!/usr/bin/env python3
"""Static site generator for Autocomplete With Opinions.

Dependency-free (stdlib only). Reads content/site.json, content/glossary.json,
content/chapters/*.md and content/figures/*.svg, and writes a deployable static
site to dist/.

    python build.py            # build into dist/
    python build.py --serve    # build, then serve dist/ on http://localhost:4173

See README.md for how to add chapters and labs and how XP is computed.
"""
import html
import json
import math
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content"


def _out_dir():
    if "--out" in sys.argv:
        return ROOT / sys.argv[sys.argv.index("--out") + 1]
    return ROOT / "dist"


DIST = _out_dir()
SITE = json.loads((CONTENT / "site.json").read_text(encoding="utf-8"))


def _load_glossary():
    """Merge content/glossary/*.json (core.json first). Entries: {"term","def","example"}. First definition wins."""
    merged = {}
    files = sorted((CONTENT / "glossary").glob("*.json"), key=lambda p: (p.stem != "core", p.stem))
    for f in files:
        data = json.loads(f.read_text(encoding="utf-8"))
        entries = data.values() if isinstance(data, dict) else data
        for e in entries:
            key = e["term"].strip().lower()
            if key in merged:
                print(f"WARN: glossary term '{key}' defined twice (keeping {merged[key]['_src']}, ignoring {f.name})")
                continue
            e = dict(e)
            e["_src"] = f.name
            merged[key] = e
    return merged


GLOSS = _load_glossary()
GLOSS_USE = {}  # term -> set of chapter numbers that use it
def _arg(name):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else None


if _arg("--base") is not None:  # e.g. --base my-repo for a site served from a sub-folder
    _b = _arg("--base").strip()
    if re.match(r"^[A-Za-z]:[\\/]", _b):  # Git Bash on Windows rewrites a leading "/" into a drive path
        sys.exit("--base looks like a Windows path (" + _b + "). Git Bash rewrote your leading slash. Pass it without one, e.g. --base my-repo")
    SITE["base"] = ("/" + _b.strip("/")) if _b.strip("/") else ""
if _arg("--site-url") is not None:  # e.g. --site-url https://me.github.io/my-repo (enables canonical links + sitemap)
    SITE["baseUrl"] = _arg("--site-url")
BASE = SITE["base"].rstrip("/")
XP = SITE["xp"]
WARNINGS = []


def warn(msg):
    WARNINGS.append(msg)
    print("WARN:", msg)


# ------------------------------------------------------------------ helpers

def slugify(s):
    s = re.sub(r"<[^>]+>", "", s).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:64].strip("-") or "section"


def esc(s):
    return html.escape(s, quote=True)


def url(path):
    """Root-relative URL honoring the configured base path."""
    return f"{BASE}/{path}".replace("//", "/") if BASE else "/" + path.lstrip("/")


def chapter_href(c):
    return url("" if c["slug"] == "" else c["slug"] + "/")


def words_in(h):
    h = re.sub(r"<svg.*?</svg>", " ", h, flags=re.S)
    h = re.sub(r"<[^>]+>", " ", h)
    return len(re.findall(r"[A-Za-z0-9'\u2019]+", html.unescape(h)))


def smart(text):
    text = re.sub(r'(^|[\s(\[\u2014])"', "\\1\u201c", text)
    text = text.replace('"', "\u201d")
    text = re.sub(r"(^|[\s(\[])'", "\\1\u2018", text)
    text = text.replace("'", "\u2019")
    return text


def subst(text):
    vars_ = {
        "xp_section": XP["section"], "xp_lab": XP["lab"], "xp_q1": XP["q1"], "xp_q2": XP["q2"],
        "xp_chapter": XP["chapter"], "xp_capstone": XP["capstone"], "pass": XP["pass"],
        "questions": XP["questions"], "persona": SITE["persona"],
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda m: str(vars_.get(m.group(1), m.group(0))), text)


class Ctx:
    """Per-chapter rendering context (first-use glossary terms)."""

    def __init__(self):
        self.used = set()
        self.n = 0
        self.aside_n = 0


def inline(text, ctx):
    codes = []

    def keep(m):
        codes.append(m.group(1))
        return f"\x00{len(codes) - 1}\x00"

    text = re.sub(r"`([^`]+)`", keep, text)
    text = smart(text)
    text = html.escape(text, quote=False)

    def link(m):
        label, href = m.group(1), m.group(2)
        if href.startswith("/") and not href.startswith("//"):
            href = url(href.lstrip("/"))
        ext = ' rel="noopener"' if href.startswith("http") else ""
        return f'<a href="{href}"{ext}>{label}</a>'

    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)

    def gloss(m):
        term, _, shown = m.group(1).partition("|")
        key = term.strip().lower()
        shown = shown.strip() or term.strip()
        g = GLOSS.get(key)
        if not g:
            warn(f"glossary term not defined: {key}")
            return shown
        GLOSS_USE.setdefault(key, set()).add(ctx.n)
        if key in ctx.used:
            return shown
        ctx.used.add(key)
        pid = f"g-{slugify(key)}"
        return (
            f'<span class="term-wrap"><button type="button" class="term" aria-expanded="false" aria-controls="{pid}">{shown}</button>'
            f'<span class="pop" id="{pid}" role="note" hidden>{esc(g["def"])} '
            f'<a href="{url("glossary/#" + slugify(key))}">Full glossary entry</a></span></span>'
        )

    text = re.sub(r"\[\[([^\]]+)\]\]", gloss, text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*([^*\n]+)\*(?![\w*])", r"<em>\1</em>", text)
    return re.sub(r"\x00(\d+)\x00", lambda m: f"<code>{html.escape(codes[int(m.group(1))], quote=False)}</code>", text)


# ------------------------------------------------------------------ markdown

def parse_frontmatter(raw):
    if raw.startswith("---"):
        _, fm, body = raw.split("---", 2)
        meta = {}
        for line in fm.strip().splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        return meta, body.lstrip("\n")
    return {}, raw


def render_blocks(lines, ctx, chapter=None):
    """Render markdown-ish lines to HTML. Returns a list of ('h2'|'h3'|'html'|'lab'|'checkpoint', payload)."""
    out, i = [], 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        m = re.match(r"^:::(\w+\+?)\s*(.*)$", line)
        if m:
            name, args = m.group(1), m.group(2).strip()
            body, i = [], i + 1
            while i < len(lines) and lines[i].strip() != ":::":
                body.append(lines[i])
                i += 1
            i += 1
            out.extend(directive(name, args, body, ctx, chapter))
            continue
        if line.startswith("## "):
            out.append(("h2", line[3:].strip()))
            i += 1
        elif line.startswith("### "):
            out.append(("h3", line[4:].strip()))
            i += 1
        elif line.startswith("```"):
            label = line[3:].strip()
            code, i = [], i + 1
            while i < len(lines) and not lines[i].startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1
            cap = f'<figcaption class="code-label">{esc(label)}</figcaption>' if label else ""
            out.append(("html", f'<figure class="code">{cap}<pre><code>{esc(chr(10).join(code))}</code></pre></figure>'))
        elif re.match(r"^[-*] ", line):
            items = []
            while i < len(lines) and re.match(r"^[-*] ", lines[i]):
                items.append(inline(lines[i][2:], ctx))
                i += 1
            out.append(("html", "<ul>" + "".join(f"<li>{x}</li>" for x in items) + "</ul>"))
        elif re.match(r"^\d+\. ", line):
            items = []
            while i < len(lines) and re.match(r"^\d+\. ", lines[i]):
                items.append(inline(re.sub(r"^\d+\. ", "", lines[i]), ctx))
                i += 1
            out.append(("html", '<ol class="prose">' + "".join(f"<li>{x}</li>" for x in items) + "</ol>"))
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            head, body_rows = rows[0], [r for r in rows[2:]]
            t = "<div class=\"tablewrap\"><table><thead><tr>" + "".join(f"<th scope=\"col\">{inline(c, ctx)}</th>" for c in head) + "</tr></thead><tbody>"
            for r in body_rows:
                t += "<tr>" + "".join(f"<td>{inline(c, ctx)}</td>" for c in r) + "</tr>"
            out.append(("html", t + "</tbody></table></div>"))
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r"^(##|:::|```|[-*] |\d+\. |\|)", lines[i]):
                para.append(lines[i].strip())
                i += 1
            out.append(("html", f"<p>{inline(' '.join(para), ctx)}</p>"))
    return out


def blocks_html(blocks):
    return "".join(p for k, p in blocks if k == "html")


def directive(name, args, body, ctx, chapter):
    body_text = subst("\n".join(body))
    if name in ("aside", "aside+", "headsup", "tryit"):
        base_name = name.rstrip("+")
        tag = {"aside": "ASIDE", "headsup": "HEADS UP", "tryit": "TRY IT"}[base_name]
        inner = blocks_html(render_blocks(body_text.split("\n"), ctx))
        title = f'<span class="callout-title">{inline(subst(args), ctx)}</span>' if args else ""
        if name == "aside":
            # collapsed by default; opening every one in a chapter earns the Side Quester badge
            idx = ctx.aside_n
            ctx.aside_n += 1
            return [("html", f'<details class="callout aside" data-aside="{idx}"><summary><span class="callout-tag">ASIDE</span>{title}</summary>{inner}</details>')]
        return [("html", f'<div class="callout {base_name}" role="note"><span class="callout-tag">{tag}</span>{title}{inner}</div>')]
    if name == "joke":
        return [("html", f'<button type="button" class="joke" data-joke="1">{inline(body_text.strip(), ctx)}</button>')]
    if name == "slim":
        return [("html", f'<p class="slim">{inline(body_text.strip(), ctx)}</p>')]
    if name == "furniture":
        return [("html", "<!--FURNITURE-->")]
    if name == "figure":
        fig, _, alt = args.partition("|")
        svg_path = CONTENT / "figures" / (fig.strip() + ".svg")
        svg = svg_path.read_text(encoding="utf-8").replace("__ALT__", esc(subst(alt.strip())))
        cap = inline(body_text.strip(), ctx)
        return [("html", f'<figure class="fig">{svg}<figcaption>{cap}</figcaption></figure>')]
    if name == "checkpoint":
        return [("checkpoint", parse_checkpoint(body_text, ctx))]
    if name == "lab":
        lab_id, _, rest = args.partition("|")
        lab_name, _, lab_xp = rest.partition("|")
        xp = int(lab_xp.strip()) if lab_xp.strip() else XP["lab"]
        lid = lab_id.strip()
        slug = lid.replace(".", "-")
        # body keys: Goal:, Noscript:, Explain: (Explain runs to the end and may span paragraphs)
        parts, key = {"Goal": [], "Noscript": [], "Explain": []}, None
        for ln in body_text.split("\n"):
            km = re.match(r"^(Goal|Noscript|Explain):\s*(.*)$", ln)
            if km:
                key = km.group(1)
                parts[key].append(km.group(2))
            elif key:
                parts[key].append(ln)
        lctx = Ctx()  # lab text gets its own glossary context so chapter first-use popovers are unaffected
        lctx.n = ctx.n
        goal = inline(" ".join(x.strip() for x in parts["Goal"] if x.strip()), lctx)
        nos = inline(" ".join(x.strip() for x in parts["Noscript"] if x.strip()), lctx)
        explain = blocks_html(render_blocks(parts["Explain"], lctx))
        js = (ROOT / "assets" / "labs" / f"lab-{slug}.js").exists()
        css = (ROOT / "assets" / "labs" / f"lab-{slug}.css").exists()
        if not js:
            warn(f"lab {lid}: assets/labs/lab-{slug}.js missing")
        attrs = f' data-js="{url("assets/labs/lab-" + slug + ".js")}"' if js else ""
        attrs += f' data-css="{url("assets/labs/lab-" + slug + ".css")}"' if css else ""
        ui = '<noscript><p class="check-nojs">' + (nos or "This lab needs JavaScript to run.") + "</p></noscript>"
        if not js:
            ui += '<p class="check-nojs">This lab is not built yet.</p>'
        tag = f'LAB {lid} \u00b7 {esc(lab_name.strip())} \u00b7 +{xp} XP'
        frame = (
            f'<div class="lab" id="lab-{slug}" data-lab="{lid}" data-xp="{xp}"{attrs}>'
            f'<p class="lab-tag">{tag}</p>'
            f'<p class="lab-goal"><b>Goal.</b> {goal}</p><div class="lab-ui">{ui}</div>'
            f'<p class="lab-result" role="status" aria-live="polite"></p>'
            f'<div class="lab-explain" hidden><p class="lab-explain-h">What did that show?</p>{explain}</div></div>'
        )
        lab_url = url(f"{chapter['slug']}/lab-{slug}/") if chapter else ""
        link = (
            f'<div class="lab-link" id="lab-{slug}"><p class="lab-tag">{tag}</p>'
            f'<p class="lab-goal"><b>Goal.</b> {goal}</p>'
            f'<p class="lab-link-row"><a class="btn" href="{lab_url}" data-lab-open>Open the lab</a>'
            f'<span class="lab-status" data-lab-status="{lid}" aria-live="polite"></span></p></div>'
        )
        return [("lab", {"id": lid, "name": lab_name.strip(), "xp": xp, "html": link, "frame": frame, "slug": slug, "goal_html": goal})]
    warn(f"unknown directive :::{name}")
    return []


def parse_checkpoint(text, ctx):
    questions = []
    for block in re.split(r"\n\s*\n", text.strip()):
        q = {"opts": [], "correct": None, "why": ""}
        for ln in block.strip().splitlines():
            if ln.startswith("Q:"):
                q["q"] = ln[2:].strip()
            elif ln.startswith("* "):
                q["correct"] = len(q["opts"])
                q["opts"].append(ln[2:].strip())
            elif ln.startswith("- "):
                q["opts"].append(ln[2:].strip())
            elif ln.startswith("Why:"):
                q["why"] = ln[4:].strip()
        if "q" in q:
            if q["correct"] is None:
                warn(f"checkpoint question has no correct answer: {q['q']}")
            questions.append(q)
    return questions


def checkpoint_html(n, questions, ctx):
    total_xp = len(questions) * XP["q1"]
    h = (
        f'<div class="check" data-ch="{n}"><p class="check-tag">CHECKPOINT \u00b7 up to {total_xp} XP</p>'
    )
    for i, q in enumerate(questions):
        why = html.unescape(re.sub(r"<[^>]+>", "", inline(q["why"], ctx)))
        h += f'<fieldset class="q" data-i="{i}" data-correct="{q["correct"]}" data-why="{esc(why)}"><legend>{i + 1}. {inline(q["q"], ctx)}</legend>'
        for j, o in enumerate(q["opts"]):
            h += f'<label class="opt"><input type="radio" name="c{n}q{i}" value="{j}"><span>{inline(o, ctx)}</span></label>'
        h += '<button type="button" class="btn">Check answer</button><p class="q-result" role="status" aria-live="polite"></p></fieldset>'
    h += (
        '<p class="check-sum sr" role="status" aria-live="polite"></p>'
        '<noscript><p class="check-nojs">The checkpoint needs JavaScript to check answers and save XP. The chapter reads fine without it.</p></noscript></div>'
    )
    return h


# ------------------------------------------------------------------ chapter model

def build_chapter_model(c):
    """Fill c with sections, labs, counts. Written chapters derive from markdown; others from the planned outline."""
    n = c["n"]
    md_path = CONTENT / "chapters" / c["file"] if c.get("file") else None
    if not md_path:
        md_path = CONTENT / "chapters" / f"{n:02d}-{c['slug']}.md"
    c["written"] = md_path.exists()
    c.setdefault("checkpoint", True)
    c["sections"], c["labs"], c["sidebar"] = [], [], []
    ctx = Ctx()
    ctx.n = n
    c["ctx"] = ctx

    if c["written"]:
        meta, body = parse_frontmatter(md_path.read_text(encoding="utf-8"))
        c["meta"] = meta
        blocks = render_blocks(body.split("\n"), ctx, c)
        secs = [{"id": "intro", "title": "Intro", "kind": "sec", "subs": [], "labs": [], "html": []}]
        for kind, payload in blocks:
            if kind == "h2":
                sid = slugify(payload)
                if sid in [s["id"] for s in secs]:
                    sid += "-2"
                secs.append({"id": sid, "title": payload, "kind": "check" if payload.lower() == "checkpoint" else "sec", "subs": [], "labs": [], "html": []})
            elif kind == "h3":
                s = secs[-1]
                hid = slugify(payload)
                s["subs"].append({"id": hid, "title": payload})
                s["html"].append(f'<h3 id="{hid}">{inline(payload, ctx)}</h3>')
            elif kind == "html":
                secs[-1]["html"].append(payload)
            elif kind == "lab":
                secs[-1]["labs"].append(payload)
                secs[-1]["html"].append(payload["html"])
            elif kind == "checkpoint":
                c["questions"] = payload
                secs[-1]["html"].append(checkpoint_html(n, payload, ctx))
        c["body_sections"] = secs
        words_total = 0
        for s in secs:
            s["words"] = words_in("".join(s["html"]))
            if s["kind"] == "sec":
                words_total += s["words"]
                c["sections"].append(s["id"])
            for lab in s["labs"]:
                c["labs"].append({"id": lab["id"], "xp": lab["xp"], "name": lab["name"]})
                c.setdefault("lab_pages", []).append(lab)
        c["prose_words"] = words_total
        c["q"] = len(c.get("questions", []))
        c["cp"] = c["q"] > 0
    else:
        c["meta"] = {}
        secs = []
        for item in c.get("outline", []):
            if isinstance(item, str):
                item = {"t": item}
            sid = slugify(item["t"])
            s = {"id": sid, "title": item["t"], "kind": "sec", "subs": [{"id": slugify(x), "title": x} for x in item.get("sub", [])], "labs": []}
            for lab in item.get("labs", []):
                s["labs"].append({"id": lab[0], "name": lab[1], "xp": lab[2] if len(lab) > 2 else XP["lab"]})
            secs.append(s)
            c["sections"].append(sid)
            for lab in s["labs"]:
                c["labs"].append(dict(lab))
        secs.append({"id": "recap", "title": "Recap", "kind": "sec", "subs": [], "labs": []})
        c["sections"].append("recap")
        c["body_sections"] = secs
        c["prose_words"] = c["words"]
        c["q"] = XP["questions"] if c["checkpoint"] else 0
        c["cp"] = c["q"] > 0

    c["min_read"] = max(1, round(c["prose_words"] / SITE["readingWpm"]))
    c["xp"] = (
        len(c["sections"]) * XP["section"]
        + sum(l["xp"] for l in c["labs"])
        + c["q"] * XP["q1"]
        + XP["chapter"]
    )
    c["minutes"] = c["min_read"] + len(c["labs"]) * SITE["minutesPerLab"] + (SITE["minutesPerCheckpoint"] if c["cp"] else 0)
    secmap = {s["id"]: s for s in c["body_sections"]}
    c["sec_titles"] = [secmap[i]["title"] for i in c["sections"]]
    total_w = max(1, sum(secmap[i].get("words", 0) for i in c["sections"]))
    c["sec_min"] = [max(1, round(secmap[i].get("words", c["prose_words"] / max(1, len(c["sections"]))) / SITE["readingWpm"])) for i in c["sections"]]
    c["asides"] = ctx.aside_n
    recap = secmap.get("recap")
    c["recap"] = re.findall(r"<li>(.*?)</li>", "".join(recap["html"]), flags=re.S) if c["written"] and recap else []
    sp = CONTENT / "sources" / f"{n:02d}.json"
    c["source_list"] = json.loads(sp.read_text(encoding="utf-8")) if sp.exists() else []


# ------------------------------------------------------------------ templates

PREFS_SCRIPT = r'''<script>(function(){try{var p=JSON.parse(localStorage.getItem('awo:prefs')||'{}'),r=document.documentElement,st=r.style;if(p.theme&&p.theme!=='auto')r.setAttribute('data-theme',p.theme);if(p.font&&p.font!=='default')r.setAttribute('data-font',p.font);if(p.motion==='off')r.setAttribute('data-motion','off');if(p.size)st.setProperty('--fs',p.size);if(p.lh)st.setProperty('--lhm',p.lh);if(p.ls)st.setProperty('--ls',p.ls+'em');if(p.width)st.setProperty('--measure',p.width+'rem');if(p.acc&&p.theme!=='hc'){var d=p.theme==='dark'||(p.theme!=='light'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches),a=d?p.acc.d:p.acc.l;if(a){st.setProperty('--accent',a[0]);st.setProperty('--accent-fill',a[1]);}}}catch(e){}})();</script>'''


def head(title, desc, canonical_path=None):
    can = ""
    if SITE["baseUrl"] and (ROOT / "assets" / "og.png").exists():
        can += f'<meta property="og:image" content="{SITE["baseUrl"].rstrip("/")}/assets/og.png"><meta name="twitter:card" content="summary_large_image">'
    if SITE["baseUrl"] and canonical_path is not None:
        can = f'<link rel="canonical" href="{SITE["baseUrl"].rstrip("/")}/{canonical_path}">'
        can += f'<meta property="og:url" content="{SITE["baseUrl"].rstrip("/")}/{canonical_path}">'
    preload = "".join(
        f'<link rel="preload" as="font" type="font/woff2" crossorigin href="{url("assets/fonts/" + f)}">'
        for f in ("ibm-plex-sans-latin-400-normal.woff2", "ibm-plex-sans-latin-600-normal.woff2", "ibm-plex-mono-latin-400-normal.woff2")
    )
    return (
        f'<!doctype html><html lang="{SITE["lang"]}"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark">'
        f"<title>{esc(title)}</title><meta name=\"description\" content=\"{esc(desc)}\">{can}"
        f'<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:type" content="article">'
        f'{preload}<link rel="icon" href="{url("assets/favicon.svg")}" type="image/svg+xml"><link rel="icon" href="{url("favicon.ico")}" sizes="48x48">'
        f'<link rel="apple-touch-icon" href="{url("assets/apple-touch-icon.png")}"><link rel="stylesheet" href="{url("assets/site.css")}">'
        + PREFS_SCRIPT + "</head>"
    )


SEARCH_ICON = '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/></svg>'
GEAR_ICON = '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>'


def bar_html(cur, ref_active=False):
    items = []
    for c in CHAPTERS:
        gap = " gap" if c["n"] in (1, 4, 7, 10) else ""
        cur_attr = ' aria-current="page"' if c["n"] == cur else ""
        dist = abs(c["n"] - cur) if cur >= 0 else 99
        fade = "1" if dist == 0 else ("0.8" if dist == 1 else "0.62")
        items.append(
            f'<li class="ch{gap}" data-n="{c["n"]}" data-done="0" style="--o:{fade}"><a href="{chapter_href(c)}"{cur_attr}>'
            f'<span class="chn">Ch. {c["n"]}</span><span class="chname">{esc(c["bar"])}</span>'
            f'<span class="chbar" aria-hidden="true"><i></i></span></a></li>'
        )
    ref_attr = ' aria-current="page"' if ref_active else ""
    items.append(
        f'<li class="ch ref"><a href="{url("reference/")}"{ref_attr}>'
        '<span class="chn">Reference</span><span class="chname">Page</span></a></li>'
    )
    return (
        '<header class="bar"><nav class="bar-nav" aria-label="Chapters and reference page"><ol class="bar-list">' + "".join(items) + "</ol></nav>"
        '<div class="bar-tools">'
        '<button type="button" class="bar-btn" id="search-btn" aria-haspopup="dialog" aria-label="Search the site (Ctrl+K)" title="Search (Ctrl+K)">SEARCH_ICON<span class="bar-btn-t">Search</span><kbd>Ctrl K</kbd></button>'
        '<button type="button" class="bar-btn" id="settings-btn" aria-haspopup="dialog" aria-label="Reading and accessibility settings" title="Settings">GEAR_ICON</button>'
        f'<a class="xp" href="{url("progress/")}" title="Bot-Curious" aria-label="Level 1, 0 XP. Open the Trophy Case.">'
        '<span class="xp-line"><span class="xp-lv">LV 1</span><span class="xp-n">0 XP</span></span>'
        '<span class="xp-bar" aria-hidden="true"><i></i></span></a></div></header>'
    ).replace("SEARCH_ICON", SEARCH_ICON).replace("GEAR_ICON", GEAR_ICON)


def all_chapters_html(cur):
    parts = {p["n"]: p["title"] for p in SITE["parts"]}
    h, last = ['<nav class="allchap" aria-label="All chapters"><p class="alllbl">All Chapters</p><ol>'], None
    for c in CHAPTERS:
        if c["part"] != last:
            if c["part"]:
                h.append(f'<li class="pd">Part {c["part"]}: {esc(parts[c["part"]])}</li>')
            elif last is not None:
                h.append('<li class="pd blank" aria-hidden="true">&nbsp;</li>')
            last = c["part"]
        ca = ' aria-current="page"' if c["n"] == cur else ""
        h.append(
            f'<li data-n="{c["n"]}" data-done="0"><a href="{chapter_href(c)}"{ca}><span class="n">{c["n"]}.</span>'
            f'<span class="t">{esc(c["title"])}</span><span class="tick"></span></a></li>'
        )
    h.append("</ol></nav>")
    return "".join(h)


def furniture_html(c, home):
    h = ""
    if not home:
        tag = SITE["tagline"][0].lower() + SITE["tagline"][1:]
        h += f'<p class="partof">Part of <em>{esc(SITE["title"])}</em>: {esc(tag)}</p>'
    lab_n = len(c["labs"])
    labs = "no labs" if lab_n == 0 else (f"{lab_n} lab" + ("s" if lab_n != 1 else ""))
    if c["n"] == 10:
        labs = "1 capstone"
    cp = " \u00b7 1 checkpoint" if c["cp"] else ""
    h += f'<p class="stats">~{c["min_read"]} min read \u00b7 {labs}{cp} \u00b7 {c["xp"]} XP available</p>'
    h += f'<p class="before"><b>Before you start</b><span>After this chapter you will be able to {esc(c["after"])}</span></p>'
    return h


def sidebar_html(c):
    prev = CHAPTERS[c["n"] - 1] if c["n"] > 0 else None
    nxt = CHAPTERS[c["n"] + 1] if c["n"] < len(CHAPTERS) - 1 else None
    li = []
    for s in c["body_sections"]:
        if s["kind"] == "check":
            continue
        if c["written"]:
            link = (
                f'<a href="#{s["id"]}" title="{esc(s["title"])}"><span class="tt">{esc(s["title"])}</span>'
                f'<span class="glyph" data-gsec="{s["id"]}" data-state="none"><span class="sr">not read</span></span></a>'
            )
        else:
            link = f'<span class="toc-i">{esc(s["title"])}</span>'
        kids = []
        for sb in s["subs"]:
            kids.append(f'<li><a href="#{sb["id"]}"><span class="tt">{esc(sb["title"])}</span></a></li>' if c["written"] else f'<li><span class="toc-i">{esc(sb["title"])}</span></li>')
        sub = "<ol>" + "".join(kids) + "</ol>" if kids else ""
        li.append(f"<li>{link}{sub}</li>")
    if c["cp"]:
        if c["written"]:
            li.append('<li><a href="#checkpoint"><span class="tt">Checkpoint</span><span class="glyph" data-gcheck="1" data-state="none"><span class="sr">not complete</span></span></a></li>')
        else:
            li.append('<li><span class="toc-i">Checkpoint</span></li>')

    def pn(ch, cls, label):
        if not ch:
            return ""
        arrow = f"\u00ab {label}" if cls == "prev" else f"{label} \u00bb"
        return f'<a class="{cls}" rel="{cls}" href="{chapter_href(ch)}"><span class="pn-l">{arrow}</span><span class="pn-t">{esc(ch["title"])}</span></a>'

    return (
        '<aside class="side" id="contents" aria-label="Chapter contents"><div class="side-inner">'
        '<nav aria-label="Chapter contents"><p class="side-title">Chapter Contents</p>'
        f'<ol class="toc">{"".join(li)}</ol></nav>'
        + (f'<div class="side-actions"><button type="button" class="markread">Mark section read</button></div>' if c["written"] else "")
        + f'<nav class="side-pn" aria-label="Previous and next chapter">{pn(prev, "prev", "Previous chapter")}{pn(nxt, "next", "Next chapter")}</nav>'
        "</div></aside>"
    )


def footer_html(c=None):
    src_url = url("sources/") + (f"#ch{c['n']}" if c is not None and c["source_list"] else "")
    return (
        '<footer class="foot">'
        f'<p>Free to read. <a href="{SITE["repo"]}" rel="noopener">Open source on GitHub</a>.</p>'
        f'<p><a href="{url("glossary/")}">Glossary</a> &middot; <a href="{url("for-teachers/")}">For teachers and parents</a> &middot; '
        f'<a href="{src_url}">Sources</a> &middot; <a href="{url("reference/")}">Reference Page</a> &middot; <a href="{url("progress/")}">Trophy Case</a></p></footer>'
    )


def manifest_json(cur):
    total = sum(c["xp"] for c in CHAPTERS)
    levels = [[name, round(total * pct / 100)] for name, pct in SITE["levels"]]
    data = {
        "base": BASE, "cur": cur, "max": total, "levels": levels, "pass": XP["pass"],
        "xp": {"section": XP["section"], "lab": XP["lab"], "q1": XP["q1"], "q2": XP["q2"], "chapter": XP["chapter"], "capstone": XP["capstone"]},
        "badges": SITE["badges"],
        "minPerLab": SITE["minutesPerLab"],
        "chapters": [
            {
                "n": c["n"], "title": c["title"], "bar": c["bar"], "url": chapter_href(c), "sections": c["sections"], "st": c["sec_titles"], "sm": c["sec_min"],
                "labs": [{"id": l["id"], "xp": l["xp"], "name": l["name"]} for l in c["labs"]],
                "q": c["q"], "cp": c["cp"], "xp": c["xp"], "written": c["written"], "asides": c["asides"],
            }
            for c in CHAPTERS
        ],
    }
    return json.dumps(data, separators=(",", ":")).replace("</", "<\\/")


def shell(c_or_none, cur, title, desc, canonical, main_html, side_html="", single=False, ref_active=False):
    toc_btn = '<button type="button" class="btn toc-btn" aria-expanded="false" aria-controls="contents">Contents</button>' if side_html else ""
    cls = "page single" if single or not side_html else "page"
    return (
        head(title, desc, canonical) + "<body>"
        '<a class="skip" href="#main">Skip to the content</a>'
        + bar_html(cur, ref_active)
        + f'<div class="{cls}"><main id="main" class="art">{main_html}{footer_html(c_or_none)}</main>{side_html}</div>'
        + toc_btn
        + f'<script type="application/json" id="awo-manifest">{manifest_json(cur)}</script>'
        f'<script src="{url("assets/app.js")}" defer></script><script src="{url("assets/ui.js")}" defer></script></body></html>'
    )


def source_li(s):
    acc = f" (accessed {esc(s['accessed'])})" if s.get("accessed") else ""
    link = f'<a href="{esc(s["url"])}" rel="noopener">{esc(s["title"])}</a>' if s.get("url") else esc(s["title"])
    used = f" <span class=\"src-used\">Used for: {esc(s['used'])}.</span>" if s.get("used") else ""
    return f"<li>{link}{acc}.{used}</li>"


def chapter_page(c):
    n = c["n"]
    home = n == 0
    parts = {p["n"]: p["title"] for p in SITE["parts"]}
    nxt = CHAPTERS[n + 1] if n < len(CHAPTERS) - 1 else None
    prev = CHAPTERS[n - 1] if n > 0 else None

    if home:
        total_min = sum(x["minutes"] for x in CHAPTERS)
        opener = (
            f'<header class="opener"><p class="eyebrow">Chapter 0: Intro</p><h1>{esc(SITE["title"])}</h1>'
            f'<p class="subtitle">{esc(SITE["tagline"])}</p>'
            f'<p class="byline"><span>Written by {SITE["persona"]}</span> \u00b7 <span>Updated {SITE["updated"]}</span> \u00b7 '
            f'<span>~{total_min} min total</span></p></header>'
        )
        title = f'{SITE["title"]}: how AI actually works'
        desc = c["meta"].get("description", SITE["tagline"])
        canon = ""
    else:
        eyebrow = f'<p class="eyebrow">Part {c["part"]}: {esc(parts[c["part"]])}</p>' if c["part"] else '<p class="eyebrow">Finale</p>'
        opener = f'<header class="opener">{eyebrow}<h1>Chapter {n}: {esc(c["title"])}</h1></header>'
        title = f'Chapter {n}: {c["title"]} | {SITE["title"]}'
        desc = c["summary"]
        canon = c["slug"] + "/"

    secs_html = []
    furniture = furniture_html(c, home)
    if c["written"]:
        for s in c["body_sections"]:
            inner = "".join(s["html"])
            if s["kind"] == "check":
                secs_html.append(f'<section id="checkpoint"><h2>Checkpoint</h2>{inner}</section>')
                continue
            if "<!--FURNITURE-->" in inner:
                inner = inner.replace("<!--FURNITURE-->", furniture)
                furniture = None
            hcls = ' class="sr"' if (home and s["id"] == "intro") else ""
            lead = ""
            if s["id"] == "intro" and not home and furniture:
                lead = furniture
                furniture = None
            secs_html.append(
                f'<section id="{s["id"]}" data-sec="{s["id"]}" data-title="{esc(s["title"])}" data-words="{s["words"]}">'
                f'{lead}<h2{hcls}>{inline(s["title"], c["ctx"])}</h2>{inner}<span class="sec-end" aria-hidden="true"></span></section>'
            )
        main = opener + "".join(secs_html)
        nxt_attr = f' data-next-href="{chapter_href(nxt)}" data-next-title="{esc(nxt["title"])}"' if nxt else ""
        main += f'<section class="complete" aria-live="polite" hidden{nxt_attr}></section>'
    else:
        items = []
        for s in c["body_sections"]:
            t = esc(s["title"])
            extra = "".join(f'<span class="plab"> \u00b7 Lab {l["id"]}: {esc(l["name"])}</span>' for l in s["labs"])
            items.append(f"<li>{t}{extra}</li>")
        planned = (
            '<section class="planned"><p class="eyebrow">Status: outline only</p>'
            f'<p>This chapter is planned but not written yet. Here is what it will cover: {esc(c["summary"])}</p>'
            f'<h2>Planned sections</h2><ol>{"".join(items)}</ol>'
            f'<p class="plab">Planned length: about {c["words"]} words, {len(c["labs"])} lab(s), 1 checkpoint. XP shown above counts the planned structure.</p></section>'
        )
        main = opener + furniture + planned
    # shared closing furniture
    pn_end = ""
    if prev or nxt:
        pn_end = (
            '<nav class="pn pn-end" aria-label="Previous and next chapter">'
            + (f'<a class="prev" rel="prev" href="{chapter_href(prev)}"><span class="pn-l">\u00ab Previous chapter</span><span class="pn-t">{esc(prev["title"])}</span></a>' if prev else "")
            + (f'<a class="next" rel="next" href="{chapter_href(nxt)}"><span class="pn-l">Next chapter \u00bb</span><span class="pn-t">{esc(nxt["title"])}</span></a>' if nxt else "")
            + "</nav>"
        )
    main += pn_end
    return shell(c, n, title, desc, canon, f'<article data-ch="{n}">{main}</article>', sidebar_html(c))


def glossary_page():
    p = SITE["pages"]["glossary"]
    items = []
    for key in sorted(GLOSS):
        g = GLOSS[key]
        uses = sorted(n for n in (GLOSS_USE.get(key, set()) | set(g.get("chapters", []))) if 0 <= n < len(CHAPTERS))
        links = ", ".join(f'<a href="{chapter_href(CHAPTERS[n])}">Ch. {n}</a>' for n in uses)
        items.append(
            f'<div class="gl" id="{slugify(key)}" data-term="{esc(key)}"><dt>{esc(g["term"])}</dt>'
            f'<dd>{esc(g["def"])}</dd><dd class="gl-ex"><b>Example.</b> {esc(g.get("example", ""))}</dd>'
            + (f'<dd class="gl-ch"><b>Used in.</b> {links}</dd>' if links else "")
            + "</div>"
        )
    main = (
        f'<header class="opener"><p class="eyebrow">{esc(SITE["title"])}</p><h1>Glossary</h1>'
        f'<p class="subtitle">{len(GLOSS)} terms in plain English.</p></header>'
        '<p><label for="gl-q" class="gl-label">Filter terms</label><input id="gl-q" type="search" class="gl-input" autocomplete="off" placeholder="type to filter"></p>'
        f'<p class="gl-count" role="status" aria-live="polite"></p><dl class="gl-list">{"".join(items)}</dl>'
        '<script>(function(){var q=document.getElementById("gl-q"),n=document.querySelector(".gl-count"),it=[].slice.call(document.querySelectorAll(".gl"));'
        'function f(){var v=q.value.trim().toLowerCase(),c=0;it.forEach(function(e){var m=!v||e.textContent.toLowerCase().indexOf(v)>-1;e.hidden=!m;if(m)c++});n.textContent=v?c+" of "+it.length+" terms match.":"";}'
        'q.addEventListener("input",f);})();</script>'
    )
    return shell(None, -1, f'Glossary | {SITE["title"]}', p["blurb"], p["path"], main, single=True)


def sources_page():
    p = SITE["pages"]["sources"]
    body = ""
    for c in CHAPTERS:
        if c["source_list"]:
            body += f'<h2 id="ch{c["n"]}">Chapter {c["n"]}: {esc(c["title"])}</h2><ul>' + "".join(source_li(s) for s in c["source_list"]) + "</ul>"
    pj = CONTENT / "sources" / "pages.json"
    if pj.exists():
        body += '<h2 id="pages">For teachers and parents page</h2><ul>' + "".join(source_li(x) for x in json.loads(pj.read_text(encoding="utf-8"))) + "</ul>"
    if not body:
        body = "<p>Sources appear here as chapters are written, each with an access date.</p>"
    policy = (CONTENT / "pages" / "ai-use-policy.md")
    pol = ""
    if policy.exists():
        _, pbody = parse_frontmatter(policy.read_text(encoding="utf-8"))
        pol = blocks_html(render_blocks(pbody.split("\n"), Ctx()))
    main = (
        f'<header class="opener"><p class="eyebrow">{esc(SITE["title"])}</p><h1>Sources</h1>'
        '<p class="subtitle">Every claim that is not common knowledge, with where it came from and when it was checked.</p></header>'
        + (f'<h2 id="how-this-was-made">How this site was made</h2>{pol}' if pol else "")
        + body
    )
    return shell(None, -1, f'Sources | {SITE["title"]}', p["blurb"], p["path"], main, single=True)


def md_page(key, file):
    p = SITE["pages"][key]
    meta, body = parse_frontmatter((CONTENT / "pages" / file).read_text(encoding="utf-8"))
    ctx = Ctx()
    ctx.n = -1
    blocks = render_blocks(body.split("\n"), ctx)
    out = ""
    for kind, payload in blocks:
        if kind == "h2":
            out += f'<h2 id="{slugify(payload)}">{inline(payload, ctx)}</h2>'
        elif kind == "h3":
            out += f'<h3 id="{slugify(payload)}">{inline(payload, ctx)}</h3>'
        elif kind == "html":
            out += payload
    main = f'<header class="opener"><p class="eyebrow">{esc(SITE["title"])}</p><h1>{esc(p["title"])}</h1><p class="subtitle">{esc(meta.get("subtitle", ""))}</p></header>{out}'
    return shell(None, -1, f'{p["title"]} | {SITE["title"]}', meta.get("description", p["blurb"]), p["path"], main, single=True)


# ------------------------------------------------------------------ MLA 9 reference page

DOWNLOAD_ICON = (
    '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" '
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>'
)


def _flip(name):
    """'Last, First' -> 'First Last' (organizations and single names pass through)."""
    if "," in name:
        last, first = [x.strip() for x in name.split(",", 1)]
        return f"{first} {last}".strip()
    return name


_MONTHS = {"January": "Jan.", "February": "Feb.", "March": "Mar.", "April": "Apr.", "August": "Aug.", "September": "Sept.", "October": "Oct.", "November": "Nov.", "December": "Dec."}


def mla_dates(text):
    """MLA abbreviates month names longer than four letters (Jan., Feb., Aug., Sept., Oct., Nov., Dec.)."""
    return re.sub(r"\b(" + "|".join(_MONTHS) + r")\b", lambda m: _MONTHS[m.group(1)], text or "")


_SMALL = set("""a an the and but or nor for so yet as at by in of on to up via with from into onto over per vs about above across after against
along among around before behind below beneath beside between beyond during except inside near off outside past since through throughout
toward under until upon within without""".split())


def mla_title(t):
    """MLA title capitalization (only lower-case words are touched, so AI, MLA, arXiv, iPhone stay as written),
    and nested double quotes become single quotes."""
    toks = re.split(r"(\s+)", t)
    words = [i for i, x in enumerate(toks) if x.strip()]
    for n, i in enumerate(words):
        w = toks[i]
        m = re.match(r"^([\W_]*)([A-Za-z][A-Za-z'\u2019\-]*)(.*)$", w)
        if not m:
            continue
        pre, core, post = m.groups()
        if any(c.isupper() for c in core) or "." in post.rstrip(".,;:!?)\u201d\"'\u2019"):
            continue
        first, last = n == 0, n == len(words) - 1
        prev = toks[words[n - 1]] if n else ""
        forced = first or last or prev.endswith((":", "?", "!", "\u2014", "\u2013"))
        parts = core.split("-")
        for k, part in enumerate(parts):
            if part and part[0].islower() and (forced and k == 0 or part.lower() not in _SMALL or k == 0 and False):
                parts[k] = part[0].upper() + part[1:]
            elif part and part[0].islower() and part.lower() not in _SMALL:
                parts[k] = part[0].upper() + part[1:]
        toks[i] = pre + "-".join(parts) + post
    out = "".join(toks)
    out = re.sub(r'(^|[\s(\[])[\u201c"]', "\\1\u2018", out)
    return out.replace("\u201d", "\u2019").replace('"', "\u2019")


def mla_author(e):
    a = [x for x in e.get("authors", []) if x]
    if a:
        if len(a) == 1:
            return a[0]
        if len(a) == 2:
            return f"{a[0]}, and {_flip(a[1])}"
        return f"{a[0]}, et al"
    return (e.get("org") or "").strip()


def _end(text):
    """Close a piece of text with a period unless it already ends in terminal punctuation."""
    t = text.rstrip()
    return t if t[-1:] in ".?!" else t + "."


def _same(a, b):
    return bool(a) and bool(b) and re.sub(r"\W+", "", a).lower() == re.sub(r"\W+", "", b).lower()


def mla_entry(e, prev_author=""):
    """Return (html, author_key). Follows MLA 9: Author. Title. Container, Publisher, Date, Location. Accessed."""
    author = mla_author(e)
    akey = ("|".join(x for x in e.get("authors", []) if x)) or (e.get("org") or "").strip()
    kind = e.get("kind", "web")
    title = (e.get("title") or "").strip() if kind == "software" else mla_title((e.get("title") or "").strip())
    container = (e.get("container") or "").strip()
    publisher = (e.get("publisher") or "").strip()
    org = (e.get("org") or "").strip()
    if _same(publisher, container) or _same(publisher, author) or _same(publisher, org):
        publisher = ""
    date = mla_dates((e.get("date") or "").strip())
    if date and e.get("note") in ("updated", "effective"):
        date = f"{e['note']} {date}"
    parts = []
    # author
    shown = author
    if author and akey == prev_author:
        shown = "---"
    head = f"{esc(shown)}. " if shown else ""
    if shown and shown.endswith("."):
        head = f"{esc(shown)} "
    # title
    standalone = (kind in ("book", "report") and not container) or kind == "software"
    if standalone:
        t_html = f"<i>{esc(_end(title)[:-1])}</i>. "
    else:
        t_html = f"\u201c{esc(_end(title))}\u201d "
    # container group
    if container:
        parts.append(f"<i>{esc(container)}</i>")
    if kind == "article":
        if e.get("vol"):
            parts.append(f"vol. {esc(e['vol'])}")
        if e.get("no"):
            parts.append(f"no. {esc(e['no'])}")
    if publisher:
        parts.append(esc(publisher))
    if date:
        parts.append(esc(date))
    if kind == "article" and e.get("pages"):
        pg = str(e["pages"])
        parts.append(esc(pg if pg.lower().startswith(("article", "e")) else (f"pp. {pg}" if "-" in pg or "\u2013" in pg else f"p. {pg}")))
    note = e.get("note", "")
    if note and note not in ("updated", "effective"):
        parts.append(esc(note))
    loc = ""
    if e.get("doi"):
        d = e["doi"].strip()
        loc = f'<a href="https://doi.org/{esc(d)}" rel="noopener">doi.org/{esc(d)}</a>'
    elif e.get("url"):
        u = e["url"].strip()
        loc = f'<a href="{esc(u)}" rel="noopener">{esc(re.sub(r"^https?://", "", u).rstrip("/"))}</a>'
    if loc:
        parts.append(loc)
    body = ", ".join(parts)
    if body:
        body += "."
    acc = f" Accessed {esc(mla_dates(e['accessed']))}." if e.get("accessed") else ""
    return f"{head}{t_html}{body}{acc}".strip(), akey


def _sort_key(e):
    a = mla_author(e)
    first = (e.get("authors") or [""])[0] if e.get("authors") else (e.get("org") or "")
    k = first if first else re.sub(r"^(a|an|the)\s+", "", (e.get("title") or "").strip(), flags=re.I)
    return (re.sub(r"[^a-z0-9 ]", "", k.lower()), (e.get("title") or "").lower())


def collect_references():
    """Every source on the site (chapter files, the teachers page, and site-wide references), deduplicated by URL."""
    merged, order = {}, []
    files = sorted((CONTENT / "sources").glob("*.json"))
    for f in files:
        stem = f.stem
        label = f"Ch. {int(stem)}" if stem.isdigit() else ("For Teachers page" if stem == "pages" else "Site design and tools")
        for e in json.loads(f.read_text(encoding="utf-8")):
            key = re.sub(r"(#.*$)|(/$)", "", (e.get("url") or e.get("title", "")).strip().lower())
            if key in merged:
                m = merged[key]
                if label not in m["_where"]:
                    m["_where"].append(label)
                if sum(1 for v in e.values() if v) > sum(1 for k, v in m.items() if v and not k.startswith("_")):
                    w = m["_where"]
                    m = dict(e)
                    m["_where"] = w
                    merged[key] = m
            else:
                m = dict(e)
                m["_where"] = [label]
                merged[key] = m
                order.append(key)
    return [merged[k] for k in order]


def _where_sort(label):
    m = re.match(r"Ch\. (\d+)", label)
    return (0, int(m.group(1))) if m else (1, label)


def reference_page():
    p = SITE["pages"]["reference"]
    refs = sorted(collect_references(), key=_sort_key)
    items, prev = [], ""
    for e in refs:
        h, a = mla_entry(e, prev)
        prev = a
        where = ", ".join(sorted(e["_where"], key=_where_sort))
        items.append(f'<li class="mla">{h}<span class="mla-where">Used in: {esc(where)}.</span></li>')
    docs = []
    for d_ in SITE["documents"]:
        f = d_["file"]
        docs.append(
            f'<a class="btn doc-btn" href="{url("documents/" + f)}" download="{esc(f)}" type="application/pdf">'
            f'{DOWNLOAD_ICON}<span>{esc(d_["label"])}</span></a>'
        )
        if not (ROOT / f).exists():
            warn(f"document not found: {f} (put it in the project root, next to build.py, then rebuild)")
    team = esc(SITE.get("teamId", "").strip())
    main = (
        f'<header class="opener"><p class="eyebrow">{esc(SITE["title"])}</p><h1>Reference Page</h1>'
        '<p class="subtitle">Team details, project documents, and every source used on this site, cited in MLA style.</p></header>'
        '<section aria-labelledby="team-l" class="ref-team"><p class="ref-lbl" id="team-l">Team ID</p>'
        f'<p class="team-id">{team}</p></section>'
        '<section id="documents"><h2>Documents</h2><div class="doc-row">' + "".join(docs) + "</div></section>"
        '<section id="works-cited"><h2>Works Cited</h2>'
        f'<p class="ref-note">{len(refs)} sources, alphabetized, in MLA 9th edition style. Each entry ends with the date it was opened, '
        "and the line after it shows which chapters rely on it. Typefaces, standards, and the site that inspired the layout are included.</p>"
        '<p class="ref-note"><b>Images and media.</b> Every illustration, icon, and badge on this site is original artwork drawn as SVG for this project. '
        "No stock, CC0, Creative Commons, or other third-party images are used, so there are no image credits. "
        "Any image added later must be cited here, including free-to-reuse ones.</p>"
        f'<ul class="works">{"".join(items)}</ul></section>'
    )
    return shell(None, -1, f'Reference Page | {SITE["title"]}', p["blurb"], p["path"], main, single=True, ref_active=True)


def progress_page():
    p = SITE["pages"]["progress"]
    main = (
        f'<header class="opener"><p class="eyebrow">{esc(SITE["title"])}</p><h1>Trophy Case</h1>'
        '<p class="subtitle">Everything on this page is computed from your browser. Nothing leaves this device.</p></header>'
        '<div id="trophy"><p class="check-nojs">The Trophy Case needs JavaScript, because your progress lives in your browser. The chapters read fine without it.</p></div>'
    )
    html_ = shell(None, -1, f'Trophy Case | {SITE["title"]}', p["blurb"], p["path"], main, single=True)
    return html_.replace("</body>", f'<script src="{url("assets/trophy.js")}" defer></script></body>')


BACK_ICON = (
    '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" '
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
)


def lab_page(c, lab):
    n = c["n"]
    back = (
        f'<p class="lab-back"><a class="btn back-btn" href="{chapter_href(c)}#lab-{lab["slug"]}" data-back>'
        f'{BACK_ICON}<span>Back to the chapter</span></a></p>'
    )
    main = (
        f'<header class="opener"><p class="eyebrow">Chapter {n}: {esc(c["title"])}</p>'
        f'<h1>Lab {esc(lab["id"])}: {esc(lab["name"])}</h1></header>'
        + back + lab["frame"] + back
    )
    goal = re.sub(r"<[^>]+>", "", html.unescape(lab["goal_html"]))
    page = shell(c, n, f'Lab {lab["id"]}: {lab["name"]} | {SITE["title"]}', goal[:200], f'{c["slug"]}/lab-{lab["slug"]}/', main, single=True)
    return page


def simple_page(key):
    if key == "reference":
        return reference_page()
    if key == "progress":
        return progress_page()
    if key == "glossary":
        return glossary_page()
    if key == "sources":
        return sources_page()
    if key == "for-teachers" and (CONTENT / "pages" / "for-teachers.md").exists():
        return md_page(key, "for-teachers.md")
    p = SITE["pages"][key]
    main = (
        f'<header class="opener"><p class="eyebrow">{esc(SITE["title"])}</p><h1>{esc(p["title"])}</h1></header>'
        '<section class="planned"><p class="eyebrow">Status: not built yet</p>'
        f'<p>{esc(p["blurb"])}</p>'
        "<p>This page ships in a later phase of the build. It is listed here so every link on the site goes somewhere honest.</p></section>"
        + all_chapters_html(-1)
    )
    return shell(None, -1, f'{p["title"]} | {SITE["title"]}', p["blurb"], p["path"], main, single=True)


def page_404():
    main = (
        '<header class="opener"><p class="eyebrow">Error 404</p><h1>That page does not exist.</h1>'
        '<p class="subtitle">A chatbot would have invented something plausible. A web server just admits it.</p></header>'
        "<p>You followed a link to somewhere that is not here. The chapters are all still where they were, listed below.</p>"
        + all_chapters_html(-1)
    )
    return shell(None, -1, f'Page not found | {SITE["title"]}', "This page does not exist. The chapters are listed on it.", None, main, single=True)


# ------------------------------------------------------------------ build

SEARCH = []  # filled while pages are written; saved as assets/search-index.json

_BLOCK = re.compile(
    r'(?P<sec><section id="(?P<sid>[^"]+)")|(?P<h3><h3 id="(?P<h3id>[^"]+)")|(?P<lab><div class="(?:lab|gl)" id="(?P<labid>[^"]+)")'
    r'|<(?P<tag>h2|h3|p|li|summary|legend|figcaption|td|th|dd|dt|label)\b(?P<attrs>[^>]*)>(?P<body>.*?)</(?P=tag)>',
    re.S,
)


def _plain(h):
    h = re.sub(r'<span class="pop".*?</a></span></span>', "", h, flags=re.S)
    h = re.sub(r"<svg.*?</svg>|<script.*?</script>|<noscript>.*?</noscript>", " ", h, flags=re.S)
    h = re.sub(r"<[^>]+>", " ", h)
    return re.sub(r"\s+", " ", html.unescape(h)).strip()


def index_html(label, page_url, fragment):
    """Add one entry per text block in `fragment`, tagged with the nearest section anchor."""
    anchor, sec_title = "", ""
    for m in _BLOCK.finditer(fragment):
        if m.group("sec"):
            anchor = m.group("sid")
        elif m.group("h3"):
            anchor = m.group("h3id")
        elif m.group("lab"):
            anchor = m.group("labid")
        else:
            tag, attrs = m.group("tag"), m.group("attrs")
            if 'class="stats"' in attrs or 'class="check-sum' in attrs:
                continue
            text = _plain(m.group("body"))
            if len(text) < 3:
                continue
            if tag == "h2":
                sec_title = text
            hid = re.search(r'id="([^"]+)"', attrs)
            if hid and tag in ("h2", "h3"):
                anchor = hid.group(1)
            SEARCH.append({"c": label, "s": sec_title, "u": page_url + ("#" + anchor if anchor else ""), "t": text, "h": 1 if tag in ("h2", "h3", "dt") else 0})


def save_search_index():
    seen, out = set(), []
    for e in SEARCH:
        k = (e["u"], e["t"])
        if k in seen:
            continue
        seen.add(k)
        out.append(e)
    write(DIST / "assets" / "search-index.json", json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    return len(out)


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")


def main():
    global CHAPTERS
    CHAPTERS = SITE["chapters"]
    for c in CHAPTERS:
        build_chapter_model(c)

    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    shutil.copytree(ROOT / "assets", DIST / "assets")
    for d_ in SITE.get("documents", []):  # project documents dropped in the project root are published under /documents/
        src = ROOT / d_["file"]
        if src.exists():
            (DIST / "documents").mkdir(exist_ok=True)
            shutil.copy2(src, DIST / "documents" / d_["file"])
    if (ROOT / "assets" / "favicon.ico").exists():  # browsers also ask for /favicon.ico on their own
        shutil.copy2(ROOT / "assets" / "favicon.ico", DIST / "favicon.ico")
    comp = DIST / "assets" / "components.css"
    if comp.exists():  # merge into one stylesheet: one request, one cache entry
        with open(DIST / "assets" / "site.css", "a", encoding="utf-8", newline="\n") as f:
            f.write("\n" + comp.read_text(encoding="utf-8"))
        comp.unlink()

    for c in CHAPTERS:
        out = DIST / "index.html" if c["slug"] == "" else DIST / c["slug"] / "index.html"
        page = chapter_page(c)
        write(out, page)
        art = re.search(r"<article.*</article>", page, re.S)
        index_html("Intro" if c["n"] == 0 else f"Chapter {c['n']}: {c['title']}", chapter_href(c), art.group(0) if art else "")
    for c in CHAPTERS:
        for lab in c.get("lab_pages", []):
            page = lab_page(c, lab)
            write(DIST / c["slug"] / f"lab-{lab['slug']}" / "index.html", page)
            mm = re.search(r"<main.*?</main>", page, re.S)
            index_html(f"Lab {lab['id']}: {lab['name']}", url(f"{c['slug']}/lab-{lab['slug']}/"), mm.group(0) if mm else "")
    for key, p in SITE["pages"].items():
        page = simple_page(key)
        write(DIST / p["path"] / "index.html", page)
        if key in ("glossary", "sources", "for-teachers", "reference"):
            mm = re.search(r"<main.*?</main>", page, re.S)
            index_html(p["title"], url(p["path"]), mm.group(0) if mm else "")
    n_idx = save_search_index()
    write(DIST / "404.html", page_404())
    write(DIST / "robots.txt", "User-agent: *\nAllow: /\n")
    write(DIST / ".nojekyll", "")  # tells GitHub Pages to serve the files exactly as built
    if SITE["baseUrl"]:
        base = SITE["baseUrl"].rstrip("/")
        paths = [("" if c["slug"] == "" else c["slug"] + "/") for c in CHAPTERS] + [f'{c["slug"]}/lab-{l["slug"]}/' for c in CHAPTERS for l in c.get("lab_pages", [])] + [p["path"] for p in SITE["pages"].values()]
        write(DIST / "sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{base}/{p}</loc></url>" for p in paths) + "</urlset>")
    else:
        warn("site.json baseUrl is empty: canonical links and sitemap.xml are skipped until a deploy URL is set.")

    total_xp = sum(c["xp"] for c in CHAPTERS)
    total_min = sum(c["minutes"] for c in CHAPTERS)
    written = [c["n"] for c in CHAPTERS if c["written"]]
    print(f"Search index: {n_idx} entries")
    print(f"Built {len(CHAPTERS)} chapters ({len(written)} written: {written}), max XP {total_xp}, ~{total_min} min total -> {DIST}")

    if "--serve" in sys.argv:
        import functools
        import http.server
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(DIST))
        print("Serving on http://localhost:4173")
        http.server.ThreadingHTTPServer(("", 4173), handler).serve_forever()


if __name__ == "__main__":
    main()
