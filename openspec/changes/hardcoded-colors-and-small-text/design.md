# Design

## Context

State read on `origin/latest` at `b2c4283` (2026-12-23), after #254 (Button) merged. #253 (stats page) is closed without a merge: the owner keeps `/stats/` as a special non-localized page, so this change never touches it. Contrast ratios are WCAG 2.x relative luminance, computed from the Tailwind 4.1.18 values (`theme.css` of the package, oklch converted to sRGB) and from the hex literals. Tailwind 4 colors differ a little from the v3 hex values used in older notes (for example `blue-400` is `#51A2FF`, not `#60A5FA`, and `slate-400` is `#90A1B9`), so ratios here can differ from numbers quoted elsewhere by about 0.1. Surfaces: white page in light mode, `#0d1117` page in dark mode (`--color-background`), unless a row names another.

### Issue bullets and design items

The issue lists 11 bullets. This document numbers the rows of the contrast table (items 4 to 11) by the bullet they answer. Items 1 to 3 are the hex and 12 px bullets, handled by "Split with palette-logic" and "The 12 px rule".

| Item | Issue bullet | Where handled |
|---|---|---|
| 1 | Hard-coded hex colors | "Split with palette-logic": all owned by `palette-logic` |
| 2 | 12 px text in the debugger | "The 12 px rule" |
| 3 | Plugin filter count, badge text and card pills (same rule) | "The 12 px rule", items 5a and 7 |
| 4 | Placeholders with no color (`ListDevices.tsx`) | Contrast table, item 4 |
| 5 | Low-contrast text (`table.tsx` count, `LogViewer.tsx` line number) | Items 5a and 5b |
| 6 | Clear-button icon | Item 6 |
| 7 | Type badge `text-[0.6875rem]` | Item 7 |
| 8 | Pagefind clear button | Item 8 |
| 9 | `components/ui/Input.tsx` placeholder | Item 9 |
| 10 | Dark mode links (Dashboard card, dim sidebar links) | Items 10a, 10b |
| 11 | Footer link hover `#7CFC00` | Item 11 |

### Counts (commands run from the repository root, on `b2c4283`)

| What | Command | Result |
|---|---|---|
| Hex literals outside `app/globals.css` (counter H of `palette-logic`) | `git grep -I -ohE "#([0-9a-fA-F]{8}\|[0-9a-fA-F]{6}\|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' \| wc -l` | 116 on 70 lines (121 on 72 lines at `8a576dc`: #254 removed the 5 of `Button.tsx`, and the 404 page changed one line) |
| `text-xs` lines | `git grep -nE '\btext-xs\b' -- app components lib` | 44 lines, 37 in the debugger. 42 render text. 2 do not: `Sidebar.tsx:46` is a comment and `Sidebar.tsx:96` is an empty `<p>` that holds only a TODO comment |
| Other sizes under 14 px | `git grep -nE 'text-\[(11px\|0\.6875rem)\]' -- app components lib` | 3 lines: `ConfigPanel.tsx:180`, `FeatureTimeline.tsx:122` (`text-[11px]`), `plugins/modal.tsx:211` (`text-[0.6875rem]`, 11 px) |
| Placeholders without a color | `git grep -n placeholder -- 'app/[lng]/devices/ListDevices.tsx'` | 2 inputs, lines 118 and 119 |

Hex literals per file (outside `globals.css`) and the `palette-logic` step that owns each. The column counts occurrences (`-o`), as counter H does; the rows add up to 116. Lines are fewer (70 lines with `-n`) because a line can hold two values.

| File | Literals | Values | Owner |
|---|---|---|---|
| `app/[lng]/page.tsx` | 12 (6 lines, each `text-[#52525b] dark:text-[#a1a1aa]`: 125, 136, 154, 167, 213, 237) | `#52525b`, `#a1a1aa` | `palette-logic` 6.2, after #215 |
| `components/layout/Footer.tsx` | 5 | `#7CFC00` x4, `#3a3a3a` | `palette-logic` 2.3 |
| `components/layout/LanguageLinks.tsx` | 1 | `#7CFC00` | `palette-logic` 2.3 |
| `components/layout/Sidebar.tsx` | 10 (1 in a commented line) | `#3a3a3a` x6, `#71717a` x2, `#ffffff`, `#2b2b2b` | `palette-logic` 2.4 |
| `components/navigation/NavAccordion.tsx` | 5 (all in one commented line) | `#7CFC00` x4, `#a1a1aa` | `palette-logic` 6.3 |
| `components/ui/Input.tsx` | 7 | `#a1a1aa` x2, `#1f1f23`, `#3a3a3a`, `#ffffff`, `#71717a`, `#00D9FF` | `palette-logic` 7.4, or deleted (Q4) |
| `components/ui/SearchBar.tsx` | 3 | `#1f1f23`, `#3a3a3a`, `#00D9FF` | `palette-logic` 7.4, or deleted (Q4) |
| `components/ui/Breadcrumbs.tsx` | 2 | `#71717a`, `#a1a1aa` | `palette-logic` 7.4 (also named in its file table) |
| `components/ui/PageHeader.tsx` | 2 | `#71717a`, `#a1a1aa` | `palette-logic` 7.4 (also named in its file table) |
| `components/ui/BackToTop.tsx` | 1 | `#71717a` | `palette-logic` 7.4 |
| `components/NotFoundContent.tsx` | 3 | `#52525b`, `#a1a1aa`, `#0d1117` (equals `--color-background`) | `palette-logic` 6.1 (404 page) and 9.1 (H = 0) |
| `components/PressReferenceCard.tsx` | 2 | `#52525b`, `#a1a1aa` | `palette-logic` 6.1 (press card) and 9.1 (H = 0) |
| `components/search/pagefind.css` | 10 | slate and sky values | `palette-logic` 7.1 |
| `lib/plugindb.ts` | 11 | type and certification colors | `palette-logic` 7.2 |
| `app/[lng]/debugger/components/{LogGraph,PercentGraph}.tsx` | 36 (`LogGraph` 28, `PercentGraph` 8) | chart colors | `palette-logic` 7.3 and 8 |
| `app/(nolang)/stats/statsPageDetails.tsx` | 5 | chart colors | `palette-logic` 7.3 (the file stays where it is: #253 is closed) |
| `components/CoffeeWidget.tsx` | 1 | `#FFDD00` | `palette-logic` Q9b |

Every file has an owner. An earlier version of this change said that `Breadcrumbs`, `PageHeader`, `BackToTop`, `NotFoundContent` and `PressReferenceCard` were named by no palette step. That was wrong: the `palette-logic` file table names `Breadcrumbs` and `PageHeader`, step 7.4 removes the remaining hex of `components/ui/*`, step 6.1 covers the 404 and press cards, and step 9.1 requires H = 0.

## Split with palette-logic

`palette-logic` (issue #214, merged as a spec) owns every hex literal: role tokens (task 1), the shell (task 2), `Button` and `CtaSection` (task 4), pages including the home page, the 404 and press cards (task 6), and the remaining hex literals, charts and `ui/*` (task 7). Its question 9a asks whether #235's hex work is closed by it. Default: yes. Editing the same lines here would give two pull requests that conflict, and step 9.1 of `palette-logic` already fails until H is 0.

This change assumes the default (Q1) and edits no hex literal. The split is exactly:

| Owned by this change | Owned by `palette-logic` (reference only) |
|---|---|
| The 12 px rule and its guard (counter X) | All 116 hex literals (table above), palette values, token names, the dark header |
| Contrast of muted text, placeholders and icons with slate classes (items 4, 5, 6, 8, 9) and of the kept 12 px lines | Chart and plugin type colors (7.2, 7.3), badge tints (Q8) |
| The `BackToTop` dark class (3.92:1 on the dark page): a `dark:` class added next to the hex. If 7.4 lands first, this step only checks the result | Replacing the `BackToTop` hex itself (7.4) |
| The check that the 4 "no token" values are covered | Defining `chrome-*`, `heat-*` and role tokens |
| Measurements of items 10 and 11, handed to the owners | Footer hover and sidebar colors (2.3, 2.4), home page (6.2) |

### The four values with no token

The issue says they need tokens first. They do not need new ones. Uses are counted outside `globals.css` on `b2c4283`:

| Value | Uses | Where the replacement comes from |
|---|---|---|
| `#3a3a3a` | 9 (Sidebar 6, Footer 1, Input 1, SearchBar 1) | Borders. `palette-logic` 2.3 and 2.4 give the footer and sidebar a 1 px `chrome-*` border; `Input` and `SearchBar` use the `border` role of task 1.1. Contrast today: 1.26:1 on the light sidebar and 1.22:1 on the dark one, so it cannot stay as a visible border. |
| `#1f1f23` | 2 (Input, SearchBar) | Input fill in dark mode: the `surface` role (task 1.1, default `#131A26`), or the files are deleted (Q4). |
| `#00D9FF` | 2 (Input and SearchBar focus border; the `Button` hover shadow went with #254) | Focus color: the existing `--focus-ring` (#234) or `chrome-400`. |
| `#7CFC00` | 9 (Footer 4, LanguageLinks 1, NavAccordion 4 in a comment; the 2 of `Button` went with #254) | No token. The hover becomes underline plus the foreground color (`palette-logic` 2.3). It is 1.98:1 on the footer `bg-blue-400` (`#51A2FF`), in light and in dark mode, because the footer has no dark color. |

If the owner answers Q1 with "no, #235 keeps the hex work", this change adds those four roles itself, with the names above, in the same `app/globals.css` block as `palette-logic` task 1.1, and `palette-logic` task 7 drops what this change takes. The three specs and `tasks.md` are revised before any code.

## The 12 px rule

Proposed rule (Q2):

- **Body text** is any text a reader needs to understand the page: sentences, field labels, hints, descriptions, table cell text, link text. Minimum 14 px (`text-sm`). This is the typography rule of `unify-visual-system` ("text smaller than 14 px only for badges, counters and code or log cells"), now made testable.
- **Badge or pill**: a short label (one to three words or an icon plus a word) in a bordered or filled shape, no wrapping, shape plus text. Counter: a number. Both may be 12 px (`text-xs`) when their contrast is at least 4.5:1.
- **Code or log cell**: monospace text of a log line, a config key or value. May be 12 px.
- **Chart label**: text drawn inside a chart bar or on a chart axis, in a box of fixed height (Q3). May be 12 px.
- Nothing is under 12 px. 11 px (`text-[11px]`, `text-[0.6875rem]`) becomes `text-xs`.

Classification of the 44 `text-xs` lines (line numbers on `b2c4283`):

| Category | Count | Lines | Target |
|---|---|---|---|
| Body text | 12 | `ConfigPanel.tsx` 120, 181; `FeatureTimeline.tsx` 123; `KpiStrip.tsx` 72, 74; `LogViewer.tsx` 276, 295; `PercentGraph.tsx` 102; `ThermostatSummary.tsx` 59, 87; `Toolbar.tsx` 35, 67 | `text-sm` |
| Badge, pill, counter | 19 | `ConfigPanel.tsx` 20, 21, 101, 168, 169, 170; `DropZone.tsx` 67, 72, 89; `ThermostatSummary.tsx` 57, 74; `Toolbar.tsx` 39, 62; `debugger.tsx` 163; `plugins/card.tsx` 58, 80; `plugins/modal.tsx` 313, 316; `plugins/table.tsx` 376 | stays 12 px |
| Code or log cell | 7 | `ConfigPanel.tsx` 23, 159; `DropZone.tsx` 76; `LogViewer.tsx` 238, 268; `ThermostatSummary.tsx` 88; `Toolbar.tsx` 47 | stays 12 px |
| Chart label | 4 | `FeatureTimeline.tsx` 128, 132, 139, 153 | stays 12 px (Q3) |
| Renders no text | 2 | `Sidebar.tsx` 46 (a comment), 96 (an empty `<p>` with only a TODO comment) | none: not text, so no rule applies; this change does not edit `Sidebar.tsx` |
| Under 12 px (not in the 44) | 3 | `ConfigPanel.tsx` 180 (code cell), `FeatureTimeline.tsx` 122 (code cell), `plugins/modal.tsx` 211 (badge) | `text-xs` (12 px) |

12 + 19 + 7 + 4 + 2 = 44. After step 4 of `tasks.md`, `text-xs` lines (counter X) go from 44 to 35: 12 body lines leave, the 3 under-12 px lines join. Of the 35, 33 are listed uses (30 kept, 3 moved up from 11 px) and 2 are the `Sidebar.tsx` lines that render nothing; the guard lists them as `inert` until whoever edits `Sidebar.tsx` (`palette-logic` 2.4) removes them. Debugger `text-xs` lines go from 37 to 25 (the 12 body lines are all in the debugger), and the 2 `text-[11px]` lines of the debugger become `text-xs`, so 27. `text-[11px]` plus `text-[0.6875rem]` lines go from 3 to 0. The guard re-counts all of this.

Judgement calls, so the owner can overrule (Q2): `LogViewer.tsx` 276 (filter chips with a word label and a 32 px height) is body text, because it carries a sentence-like label; `Toolbar.tsx` 67 (a bordered link-button with a label) is body text for the same reason; `LogViewer.tsx` 268 (the `.*` toggle) is a code cell because its label is the regex symbol; `ThermostatSummary.tsx` 74 (feature pills in a list) is a pill.

Wrapping: moving 12 spans from 12 to 14 px adds about 17% to their width. Only `LogViewer.tsx` 276 (chips in a row, `min-h-8`) and `Toolbar.tsx` 67 are in a row with a fixed height; the check at 390 px of step 4 covers them.

### Contrast of the kept 12 px lines

A kept use must reach 4.5:1 (the rule above). Pairs are read from the nearest `bg-*` class; a row with no `bg-*` uses the card surface (white, `slate-900` in dark). Ratios are for the normal state.

| Lines | Colors (light / dark) | Light | Dark | Verdict |
|---|---|---|---|---|
| `ConfigPanel` 20, 168-169, 101 (blue), `DropZone` 67, `Toolbar` 39, `debugger.tsx` 163 (count set) | `blue-800` on `blue-50` / `blue-200` on `blue-950` | 8.11 | 10.35 | pass |
| `ConfigPanel` 101 (orange) | `orange-900` on `orange-50` / `orange-200` on `orange-950` | 8.88 | 11.55 | pass |
| `ConfigPanel` 21, 168, `DropZone` 72, 89 | `slate-600` on `slate-100` / `slate-300` on `slate-800` | 6.90 | 9.87 | pass |
| `ThermostatSummary` 57, `Toolbar` 62 | `slate-700` on `slate-100` / `slate-300` on `slate-800` | 9.44 | 9.87 | pass |
| `plugins/card.tsx` 80 | `slate-600` on `slate-100` / `slate-300` on `slate-700` | 6.90 | 6.97 | pass |
| `ConfigPanel` 23, 159, `DropZone` 76, `ThermostatSummary` 88 | `slate-800` on `white` or `slate-100` / `slate-200` on `slate-900` or `slate-800` | 14.66 / 13.37 | 14.49 / 11.90 | pass |
| `ConfigPanel` 170, 180, `Toolbar` 47, `FeatureTimeline` 122, 153 | `slate-500` on white / `slate-400` on `slate-900` | 4.77 | 6.79 | pass |
| `ThermostatSummary` 74 | `green-800` on white, `slate-500` on white / `green-300`, `slate-400` on `slate-900` | 7.09, 4.77 | 12.76, 6.79 | pass |
| `FeatureTimeline` 128 (on the hatch) | `slate-600` on `slate-300` stripe / `slate-300` on `slate-700` stripe | 5.10 | 6.97 | pass |
| `FeatureTimeline` 139, segments `off`, `cool`, `idle`, `dry`, `fan`, `preheating`, `bypass`, `trigger`, `PRESET_COLORS` | all at least 4.76:1 (`red-600` white 4.76, `blue-600` white 5.26, `slate-500` white 4.77, preset 300-tints with 950 text 7.98 to 11.21, `amber-300`, `cyan-300` with `slate-900` 12.3) | pass | pass | pass |
| `LogViewer` 238 cells, normal row | `slate-600` 7.56, `slate-900`, `green-700` 4.94, `amber-700` 5.05, `red-700` 6.42, `slate-500` 4.77 on white / `slate-300`, `slate-100`, `green-400`, `amber-400`, `red-400`, `slate-400` on `slate-900` (6.17 to 12.02) | pass | pass | pass |
| `LogViewer` 238 cells, picked row (`blue-100`) | `slate-500` 3.91, `green-700` 4.05, `amber-700` 4.14 (`red-700` 5.26) | **fail** | `slate-400` 5.07 (line number, measured in 5b); the other dark classes are re-checked by the test of step 2.2 | fix in step 3.2 |
| `LogViewer` 268, `.*` toggle off | `slate-500` on `white` 4.77 / `slate-500` on `slate-900` (no `dark:` text class) | 4.77 | **3.74** | fix in step 3.6 |
| `LogViewer` 268, `.*` toggle off, hover | `slate-500` on `slate-100` / `slate-500` on `slate-700` | **4.35** | **2.17** | fix in step 3.6 |
| `LogViewer` 268, toggle on | `white` on `blue-600` / `slate-950` on `blue-500` | 5.26 | 5.36 | pass |
| `debugger.tsx` 163, count not set (`—`) | `slate-500` on `slate-100` / `slate-400` on `slate-800` | **4.35** | 5.58 | fix in step 3.5 |
| `FeatureTimeline` 132 ("no event") | `slate-500` on `slate-100` / `slate-400` on `slate-800` | **4.35** | 5.58 | fix in step 3.5 |
| `FeatureTimeline` 139, segments `heat`, `heating` | `white` on `orange-500` | **2.89** | **2.89** (no `dark:` class) | fix in step 3.7 |
| `FeatureTimeline` 139, segments `auto`, `heat_cool` | `white` on `teal-600` | **3.66** | **3.66** | fix in step 3.7 |
| `plugins/table.tsx` 376 | `slate-400` on white: 2.63 (inactive chip) / `slate-400` on `slate-800` | **2.63** | 5.56 | fix in step 3.1 (item 5a): `slate-500 dark:slate-400` |
| `plugins/modal.tsx` 211, 313, 316 and `plugins/card.tsx` 58 | colors from `typeStyle` and `certStyle` on a 12% tint: 2.19:1 to 4.10:1 for the type badges (item 7) | **fail** | not measured | **exempt** until `palette-logic` 7.2 (its Q8) is done; see the exemption in the `small-text-rule` spec |

Result: 6 lines fail and are fixed in step 3 (`table.tsx` 376, `LogViewer` 238 picked-row cells, `LogViewer` 268, `debugger.tsx` 163, `FeatureTimeline` 132 and 139); 4 lines (`modal.tsx` 211, 313, 316 and `card.tsx` 58) are exempt until `palette-logic` Q8; the rest pass today.

## Contrast fixes (items 4 to 11)

All values: ratio of the current class, then of the proposed class. Pass means 4.5:1 for text, 3:1 for UI graphics.

| Item | File and line | Current | Proposed | Notes |
|---|---|---|---|---|
| 4 | `devices/ListDevices.tsx` 118, 119 placeholders | gray-500 at 50% on slate-50: 1.95:1 light; `#E7EFF9` at 50% on the dark input fill: 2.18:1 | `placeholder:text-slate-500` light: 4.55:1 on slate-50; `dark:placeholder:text-slate-300`: 3.51:1 only | The suggested dark value still fails 4.5:1. The dark input fill is `vtherm-secondary` at 60% over `#800000` (maroon, the cause of the red look in `palette-logic`). `devices-support-first` rewrites this form, so this item is probably moot (Q5). |
| 5a | `plugins/table.tsx` 376 chip count | `text-slate-400` on white: 2.63:1; with `opacity-50` on a zero count: 1.55:1 | `text-slate-500 dark:text-slate-400`: 4.77:1 light; remove `opacity-50`, keep label `slate-700` and count `slate-500` | Dark: slate-400 on slate-800 is 5.56:1, passes; a bare `slate-500` would be 3.07:1 in dark, so the `dark:` class is required. Active chip: slate-300 on slate-900 12.02:1, passes. With `opacity-50` even slate-600 reaches only 2.34:1, so the opacity must go (Q6). |
| 5b | `debugger/components/LogViewer.tsx` 243 line number | light slate-400 on white 2.63:1, on a picked row (`blue-100`) 2.16:1; dark slate-500 on slate-900 3.74:1, on a picked row (`blue-900` at 60%) 2.80:1 | light `slate-600`: 7.56:1 white, 6.22:1 picked; dark `slate-400`: 6.79:1, 5.07:1 picked | The issue names only the light mode. The dark column also fails. `slate-500` in light would give 3.90:1 on a picked row, so it is not enough. The other cells of the same row (lines 16, 246, 247) fail on a picked row too: see "Contrast of the kept 12 px lines". |
| 6 | `plugins/table.tsx` 225 clear icon | `slate-400` on white 2.63:1 | `text-slate-500 dark:text-slate-400`: 4.77:1 light | Dark: slate-400 on slate-800 5.56:1, passes (a bare `slate-500` is 3.07:1). The search icon (211) and the select chevron (410) have the same 2.63:1 and get the same pair: they are decorative (`aria-hidden`), but the pair costs nothing and keeps counter L at 0. |
| 7 | `plugins/modal.tsx` 211 type badge | 11 px | `text-xs` (12 px) | The badge colors on their 12% tint are 2.19:1 to 4.10:1 in light mode (`#306BE5` 4.10, `#E67249` 2.70, `#0EA5E9` 2.45, `#9F7EEA` 2.81). They are owned by `palette-logic` 7.2 (Q8 there). Reported, not changed here. |
| 8 | `components/search/pagefind.css` clear button | `--pagefind-ui-scale: 0.9` gives 14 px x 0.9 = 12.6 px (value from the issue) | `font-size` of the clear button set to 0.875rem (14 px) in the same file | The class is generated by Pagefind at build (`pagefind-ui.css` is not in the repository), so the selector must be read from the built output at implementation time (Q7). |
| 9 | `components/ui/Input.tsx` 28 | `placeholder:text-[#71717a]` on `#1f1f23`: 3.40:1 | none here. `palette-logic` 7.4 owns the file: it deletes it (its Q4) or replaces the hex; `placeholder:text-zinc-400` (6.26:1, the value `SearchBar.tsx` already uses) is the target if it stays | `Input` and `SearchBar` have no importer on `latest`. The placeholder is the hex literal itself, so changing it would edit a hex. This change only checks the result (step 3.3). |
| 10a | home Dashboard link, `app/[lng]/page.tsx` 155 | `text-cyan-700` on the card: 4.07:1 light, 2.60:1 dark (card is `vtherm-tertiary` at 30% over `#0d1117`); hover `cyan-500`: 1.82:1 light | `text-cyan-800 dark:text-cyan-300`: 5.57:1 light, 9.51:1 dark | The block is rewritten by `home-reduce-panels` and recolored by `palette-logic` 6.2 (`link` role). Handled there; this change only states the measurement (Q9). |
| 10a-2 | other `text-cyan-700` links with no `dark:` class: `app/[lng]/page.tsx` 182, 201, 243, 296 | `cyan-700` on the `#0d1117` page: 3.59:1 (fail); 5.28:1 on white (pass). Line 296 sits on a card (`dark:bg-vtherm-dark/40`), so its dark value differs and is re-measured | same classes as 10a | Same owner as 10a: `palette-logic` 6.2 (14 non-slate classes in `page.tsx`). Step 6.1 checks all five links, not only the one the issue names. |
| 10b | dim sidebar links | dark `slate-400` on `sky-950`: 5.28:1; light `slate-300` on the sidebar: 9.65:1 | none | Measured: they pass. The sidebar footer paragraph (`Sidebar.tsx` 96) renders nothing (an empty `<p>` with a TODO comment), so it has no contrast to fix. An earlier version measured `#71717a` there (2.97:1 light, 2.87:1 dark): that text does not exist on the page. |
| 11 | footer link hover `#7CFC00` | 1.98:1 on `bg-blue-400` | underline plus foreground | Owned by `palette-logic` 2.3. |
| other | `ui/BackToTop.tsx` | `text-[#71717a]` on white 4.83:1 (passes); on the dark page 3.92:1 (fails), no `dark:` class | add `dark:text-slate-400` (7.20:1 on `#0d1117`), keep the hex until `palette-logic` 7.4 | Found while measuring; the only edit of a file listed in the hex table. Step 3.8. |
| other | `Breadcrumbs`, `PageHeader`, home paragraphs | `#52525b` 7.73:1 and `#71717a` 4.83:1 on white; `#a1a1aa` 7.38:1 on `#0d1117` | `foreground-muted` role | They pass today. The reason to change them is the hex literal, which `palette-logic` owns. |

## Decisions

- D1. The guard of this change counts, per file, `text-xs` lines by category and fails when a file exceeds its entry; entries carry a reason. The test code lives in `tests/design/visual-system.test.ts` (created by #248, owned by `unify-visual-system`), whose `typography` spec expects a `text-xs` allow-list there. This change adds a `describe` block and the entries to it (categories `badge`, `counter`, `code`, `chart`, `inert`, `pending`); if `unify-visual-system` has already added the block, this change fills the entries and does not create a second test. The contrast table test goes in a new file, `tests/design/contrast.test.ts`, which no other change edits. The palette allow-list stays in `tests/design/palette-allowlist.json` (`palette-logic` 1.4); this change adds no hex guard.
- D2. Contrast fixes use Tailwind `slate` classes now (slate is allowed to stay in `palette-logic`) and move to role tokens later. A fix that waits for the tokens would leave 2.63:1 text for the length of a 9-step palette change.
- D3. Where an element is also rewritten by another change (ListDevices form, home Dashboard block, the `BackToTop` hex), this change does not patch the rewritten part; it records the measurement and checks the result after the other change lands.

## Dark mode, accessibility and i18n

- Every ratio above is given for the mode where it applies; a fix in one mode is checked in the other (5b fails in both).
- `opacity-50` on a control lowers the contrast of all its text; the zero-count chip is still a button, so it is not a disabled control (WCAG exempts disabled controls only). It keeps the full-opacity colors and shows the count 0.
- Moving text from 12 to 14 px must not change the translations: the labels in `public/locales/{en,fr,de}` are longer in French and German by about 20% to 30%; step 4 checks the three languages at 390 px for clipping (`truncate` and `whitespace-nowrap` are present on the timeline and log cells).
- Zoom: sizes stay in `rem` (`text-sm`, `text-xs`), so browser text zoom works. The Pagefind override uses `rem`.
- Status or meaning is never carried by color alone: no change here removes a text label.

## Risks

- Log and timeline cells have fixed row heights (`ROW_HEIGHT`, `h-5`). They stay 12 px by the rule; if the owner overrules Q3 or Q2 for them, row heights change and the virtual list must be re-measured.
- `palette-logic` and `devices-support-first` rewrite `ListDevices.tsx`, `page.tsx` and the `ui/*` hex. This change does not edit those lines before they land (item 4 is applied only if the form is still the current one). The `BackToTop` dark class is the one edit next to a hex literal: whichever pull request lands second rebases on the other.
- The segment colors of `FeatureTimeline.tsx` (step 3.7) and the `LEVEL_STYLES` classes of `LogViewer.tsx` (step 3.2: `green-700`, `amber-700`, replaced by `palette-logic` 5.1 and 8.1) may be recolored by `palette-logic` step 8 (debugger split). If step 8 has landed, steps 3.2 and 3.7 only check the result.
- Contrast numbers come from computed values, not from screenshots. Step 7 re-measures with `getComputedStyle` on staging. The Pagefind class names are unverified (item 8).

## Order of work

1. Owner answers Q1 to Q9.
2. Guard and counters (no visible change). Needs nothing.
3. Contrast fixes with slate classes (items 4 if still present, 5a, 5b, 6, the failing kept 12 px lines, the `BackToTop` dark class). Independent of `palette-logic`.
4. The 12 px rule: 12 body lines to `text-sm`, 3 lines under 12 px to `text-xs`, with the allow-list entries (step 4). Needs nothing: #254 is merged.
5. Pagefind clear button.
6. The `page.tsx` hex and items 10a, 10a-2: not coded here. They land in `palette-logic` 6.2 after #213 and #215 (`home-reduce-panels`, `home-first-viewport`). This change checks the result.
7. Final measurement.

## Open questions

- **Q1.** Is the hex work of #235 closed by `palette-logic` (its question 9a)? Default: yes. Gates: the whole split.
- **Q2.** Accept the 12 px rule and the classification of the 44 lines? Default: yes, with the four judgement calls as written. Gates: step 4.
- **Q3.** Chart labels (4 lines in `FeatureTimeline.tsx`) stay 12 px? Default: yes. Gates: step 4.
- **Q4.** Delete the unused `Input.tsx` and `SearchBar.tsx`? Default: yes, but the deletion belongs to `palette-logic` 7.4 (its Q4), not to this change: this change does not edit or delete them and only checks the placeholder if the files are kept (step 3.3). Gates: nothing here.
- **Q5.** Skip the `ListDevices.tsx` placeholders when `devices-support-first` rewrites the form? Default: yes; apply them only if the form is still the current one when step 3 runs. Gates: step 3, item 4.
- **Q6.** Remove `opacity-50` on a zero-count chip? Default: yes. Gates: step 3, item 5a.
- **Q7.** Override the Pagefind clear button size by CSS (14 px)? Default: yes. Gates: step 5.
- **Q8.** Plugin type badge colors on tint (2.19:1 to 4.10:1): handled by `palette-logic` Q8? Default: yes. Gates: nothing here; recorded, and the badges are exempt from the 4.5:1 rule until then.
- **Q9.** Home Dashboard links (items 10a, 10a-2): handled by `home-reduce-panels` and `palette-logic` 6.2, not patched here? Default: yes. Gates: step 6.
