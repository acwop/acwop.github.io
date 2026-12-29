# DESIGN.md: Autocomplete With Opinions

This file is law for every visual decision. If something here conflicts with a convenience, convenience loses.

## 1. Direction: "Technical manual"

A well-made Unix man page crossed with a field notebook. It should look like a tool someone uses, not a mood board.

- Chrome (labels, XP, stats, code, nav numerals) is **monospace, uppercase or small**.
- Reading text is a **humanist sans**, large, with generous leading.
- **One signal accent** (vermilion) plus one functional green that only ever means "done."
- Hierarchy is made of **type size, weight, case and space**. Rules replace boxes.
- Why this direction: the site teaches how a machine works, and a manual is the honest costume for that. It also keeps the reader's attention on the text, which is the product.

Not allowed: blending in a second direction, display serifs, italic display type, cream-and-fade "editorial mood," glass, gradients, shadows, rounded cards.

## 2. Fonts

| Role | Family | Weights | Fallback (fallback only, never primary) |
|---|---|---|---|
| Text and headings | IBM Plex Sans | 400, 400 italic, 600 | `"Segoe UI", "Helvetica Neue", Arial, sans-serif` |
| Chrome, code, stats, labels | IBM Plex Mono | 400, 600 | `ui-monospace, "Cascadia Mono", Consolas, monospace` |

Self-hosted woff2 (latin subset) in `assets/fonts/`, served from the same origin. No third-party font requests. Only two weights per family; no other weights, no synthetic bold.

Not using: Inter, Roboto, Arial/system stack as primary, any serif, any display face.

## 3. Type scale

Base unit 1rem = 16px. Body is large because this is a reading site.

| Token | Size | Line height | Weight | Use |
|---|---|---|---|---|
| `--t-body` | 1.1875rem (19px), 1.25rem (20px) at ≥1280px | 1.75 | 400 | Article text |
| `--t-h1` | clamp(2rem, 4vw + 1rem, 2.75rem) | 1.12 | 600 | Page title, left-aligned, letter-spacing -0.01em |
| `--t-h2` | 1.75rem | 1.25 | 600 | Section heading; 4.5rem space above |
| `--t-h3` | 1.3125rem | 1.35 | 600 | Subsection; 2.5rem space above |
| `--t-sub` | 1.3125rem | 1.5 | 400 | Subtitle under H1, muted color |
| `--t-mono` | 0.8125rem (13px) | 1.5 | 400 | Mono labels, byline, stats, XP chip, code |
| `--t-micro` | 0.6875rem (11px) | 1.2 | 600 | Part labels, "Ch. N" in bar, callout tags; uppercase, letter-spacing 0.08em |

Rules: body measure max 42rem (~65 characters at 19-20px). Headings never centered. Uppercase only for mono micro-labels. Emphasis in running text is italic Plex Sans or 600 weight, never both.

## 4. Color tokens

All text colors pass WCAG AA (4.5:1) on `paper` and `tint`, in both modes. Ratios measured with the WCAG relative-luminance formula.

### Light

| Token | Hex | On paper | On tint | Use |
|---|---|---|---|---|
| `--paper` | `#FAFAF7` | n/a | n/a | Page background |
| `--tint` | `#F1F1EC` | n/a | n/a | Callout and code background |
| `--ink` | `#17191B` | 16.86 | 15.56 | Body text, heavy rules |
| `--muted` | `#555A5F` | 6.66 | 6.15 | Secondary text, labels |
| `--accent` | `#2F7A4C` | 5.01 | 4.62 | Links and accent text (herbal green, default; user-adjustable in Settings) |
| `--accent-fill` | `#4F9D6B` | 3.15 | n/a | Progress fills, rules, markers (non-text, needs 3:1) |
| `--ok` | `#1D6B47` | 6.19 | 5.71 | Completed state only |
| `--rule` | `#8C8F8A` | 3.13 | 2.89 | UI boundaries that must be seen (inputs, glyph rings): ≥3:1 non-text |
| `--hair` | `#D8D8D1` | n/a | n/a | Decorative hairlines only (never the only cue) |

### Dark

| Token | Hex | On paper | On tint |
|---|---|---|---|
| `--paper` | `#111312` | n/a | n/a |
| `--tint` | `#1A1D1C` | n/a | n/a |
| `--ink` | `#ECECE6` | 15.73 | 14.32 |
| `--muted` | `#A5AAA6` | 7.91 | 7.20 |
| `--accent` / `--accent-fill` | `#8FD6A3` | 10.94 | 9.96 |
| `--ok` | `#5CC48F` | 8.66 | 7.88 |
| `--rule` | `#6C706D` | 3.71 | 3.38 |
| `--hair` | `#2C302E` | n/a | n/a |

Mode follows `prefers-color-scheme` by default; Settings can force light, dark, or a high-contrast theme (white on black, accent `#9CFFB0`). Custom accent colors are nudged lighter or darker until text meets 4.5:1 and fills meet 3:1. Color is never the only signal: states also change shape (glyph fill amount), text, or weight.

## 5. Spacing scale (4px base)

`--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 24 · `--s-6` 32 · `--s-7` 48 · `--s-8` 72 · `--s-9` 112.

Paragraph spacing 1.25em. Space above H2: `--s-8`. Space above H3: `--s-7`. Callouts and labs: `--s-6` above and below.

## 6. Rules (two styles only)

1. **Hairline:** 1px `--hair`. Between table rows, list items, footer.
2. **Heavy:** 3px `--ink`. Top of every lab frame, under the chapter opener, over the checkpoint.

Callout rule: 3px left rule, color by type (see components), on a `--tint` background. No border radius anywhere except the 50% of progress glyphs. No box-shadow anywhere.

## 7. Layout grid and breakpoints

- Top bar: sticky, 64px tall, full width, `--paper` background, 1px hairline underneath.
- Page grid at ≥1100px: `[gutter] minmax(0, 42rem) 3rem 18rem [gutter]` centered; article column and sidebar sit side by side. Whole group centered with min 24px gutters.
- 900-1099px: sidebar becomes the Contents sheet; article centered, 42rem max.
- <900px: chapter bar scrolls horizontally (never wraps, never hamburger); part labels hidden. Side gutters 16px.
- Minimum tap target 44x44px for every interactive element.
- Breakpoints: 1280 (body 20px), 1100 (sidebar ↔ sheet), 900 (bar behavior), 600 (XP chip compacts).

## 8. Components

**Top chapter bar.** 11 items, each two lines: mono micro "Ch. N" above, 14px Plex Sans 600 short name below. Current item: `aria-current="page"`, a 3px `--ink` marker bar at the very bottom of the item. Above it sits a 2px progress underline that fills left to right (accent while partial, `--ok` when the chapter is complete). The marker is ink, not accent, so it never gets confused with progress. Part labels (micro uppercase muted) sit above the first item of each Part; Ch. 0 and Ch. 10 groups have no label. The row scrolls under a right-edge fade. XP chip sits right, outside the scroll area.

**XP chip.** Mono: `LV 2 Prompt Rookie · 340 XP` with a 3px-tall bar. Plain link to `/progress/`. No animation except a 150ms bar width transition, removed under `prefers-reduced-motion`.

**Chapter Contents sidebar.** Title in mono micro uppercase. Anchors list with one nested level. Each entry has a 10px glyph (see below). Current section: 600 weight and an accent left marker (scroll-spy). Labs and the checkpoint appear with a mono tag (`LAB +25`, `CHECK +50`). At the bottom: previous/next chapter links and a "Mark section read" button.

**State glyph.** 10px ring (2px `--rule`), fill by a conic gradient proportional to progress in that section; 100% becomes solid `--ok` with a check cut-out. Always has visually-hidden text: "not read," "in progress," "read."

**Callout (three types).** Left rule 3px, `--tint` background, mono micro tag (`ASIDE`, `HEADS UP`, `TRY IT`), optional bold title line. Rule colors: ASIDE `--rule`, HEADS UP `--accent`, TRY IT `--ink`. ASIDE is collapsible-free (always open) in v1; opening is tracked through a `<details>` only if long.

**Lab frame.** 3px ink top rule; mono tag line `LAB 2.1 · Overfit Lab · +25 XP`; full column width; one-sentence goal; the interactive; a result line (`aria-live="polite"`); a "what did that show?" reveal. No card, no fill, no shadow.

**Checkpoint.** Heavy top rule; mono tag `CHECKPOINT · up to N XP`. Each question is a fieldset with radio options and a "Check answer" button. The result sits in a live region. Wrong answers show a short explanation and allow retry.

**Badge.** A 56px square glyph drawn from the site's stroke style (2px stroke, no fill, accent used once), name in 600, unlock hint in muted mono. Locked = outline in `--rule`, earned = ink stroke plus accent detail plus date. Hidden badges render as `???`.

**Progress row (dashboard).** One row per chapter, hairline between rows, no boxes: name, a row of section dots, labs `x/y`, checkpoint score, XP earned/available, Continue link.

**Glossary popover.** Term has a dotted underline (1px dotted `--muted`), is a real `button` (`aria-describedby`), opens a one-sentence popover on hover, focus or tap. Esc closes. Contains a "Full entry" link. Popover has a 1px `--ink` border, `--paper` background, no radius, no shadow.

**Code block.** `--tint` background, mono 13px, a file-name label line above in mono micro uppercase. Horizontal scroll, never wraps.

**Illustration.** Inline SVG, `viewBox` driven, stroke `currentColor` 2px, round caps and joins, wobble from one shared `feTurbulence` + `feDisplacementMap` filter (scale 1.6), palette limited to ink, muted, accent and paper. Real `<title>`/alt and a `<figcaption>`. Centered in the column.

**Chapter closing white space.** A ~60vh padded block ending each article, containing a one-line mono joke label near the top. Print: removed.

## 9. Motion rules

- Allowed: 150ms bar-width and color transitions; 120ms popover opacity.
- Never: bounce, confetti, parallax, scroll-jacking, auto-playing anything, sounds, toasts that cover text.
- `@media (prefers-reduced-motion: reduce)`: all transitions 0ms, smooth scroll off.

## 10. Accessibility

WCAG 2.2 AA. Skip link first in tab order. Visible focus: 3px `--accent` outline with 2px offset on everything interactive. Top bar and sidebar are `<nav>` landmarks with labels; `aria-current` on the current chapter and section. Labs announce through live regions. Content is fully readable with JS off.

## 11. Never do this

1. No Inter, Roboto, or a system stack as the primary face.
2. No purple, indigo, violet, or any gradient. The only gradients are the progress glyph conic fill and the bar's edge-fade mask (functional, never decorative).
3. No centered three-card hero. No hero art. No CTA stack.
4. No cards inside cards. No box-shadow. No border-radius (except the 50% glyph).
5. No Lorem ipsum, "Feature one," or generic microcopy.
6. No italic display serif, no cream-and-fade mood.
7. No emoji as decoration.
8. No leaderboards, timers, streak guilt, sounds, confetti.
9. No third-party requests (fonts, analytics, trackers) from any page.
10. Do not use color as the only signal.
11. Do not hide chapters behind a hamburger.

## Revision 2 (after owner review)

These changes supersede anything above that disagrees.

- **Top bar:** simplified to chapter links only. No Part labels, no mono uppercase. "Ch. N" in small muted sans over the chapter name; a small triangle marks the current chapter; a thin progress line appears under a chapter only once it has progress. On the right: Search (Ctrl+K), Settings (gear), and a compact `LV n  XP` chip.
- **Accent:** herbal green by default, changeable in Settings. Orange is retired.
- **Removed:** the per-chapter "All Chapters" list, "Edit on GitHub" links, the one-pager and print editions. The GitHub link lives only in the footer.
- **Per-chapter sources** moved out of the chapter into a single "Sources" button in the footer that opens that chapter's list on the Sources page.
- **Checkpoint:** no score or pass text. It is complete when every question has been attempted.
- **Settings and search:** two modal dialogs built by `assets/ui.js`, styled as rules and flat fills like everything else (no radius, no shadow). Preferences: theme, text size, spacing, width, reading font, animations, accent, read aloud.

## Revision 3 (declutter)

Supersedes anything above that disagrees.

- **Chrome dims until you reach for it.** The chapter links, the bar tools, and the contents sidebar rest at 62% opacity (enough to keep text above 4.5:1, so text colors there are ink, never muted). The current chapter and current section stay at full strength. Hovering or focusing anywhere inside the bar or sidebar brings that whole pane to full strength.
- **Sidebar pinned to the far right** of the window, article centered in the space that remains (three-column grid: spacer, article, sidebar). It never shows a scrollbar: titles are clamped to two lines (one line on short screens), subsections open only under the section you are reading, and there are no lab rows. A small dot at the end of a row marks a section as read; there are no bullets or state rings.
- **Labs live on their own pages** (`/<chapter>/lab-X-Y/`). In the chapter, a lab is a short block: tag line, goal sentence, and an "Open the lab" button with a Completed marker. The lab page has a "Back to the chapter" button at top and bottom that returns the reader to the scroll position they left.
- **Team ID** is plain text under a small label, no box.

## Revision 4 (lessons from cpu.land's source)

Studied the public repository for how cpu.land achieves its calm layout; this site's code is written independently (the repo's code is MIT licensed; no code, text, or art was copied).

- **Article centered in the space beside the sidebar.** Two-column grid: a flexible column holding the centered article, and a fixed 16rem column holding the sidebar at the far right. The footer sits inside the article column so it lines up with the text.
- **Top bar slides away** after 80px of downward scrolling and returns after 80px back up, on focus, or near the top of the page. The sidebar's sticky offset follows it. The page itself still scrolls normally (cpu.land scrolls an inner container; this site keeps normal page scrolling so search, anchors, history, and print behave natively).
- **Distance-based fade in the bar:** the current chapter at full strength, its neighbors at 80%, everything else at 62% (the floor that keeps text above 4.5:1). Hovering or focusing the bar restores full strength.
- Not adopted: serif body text, purple links, the blank 60vh page ending (removed by request), and fading chapters down to 20% (that would fail contrast).
