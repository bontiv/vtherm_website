# Design

## Context

State read on `origin/latest` at `8a576dc` (2026-12-23). Contrast ratios are WCAG 2.x relative luminance, computed from the Tailwind 4.1.18 values in `node_modules/tailwindcss/theme.css` (oklch converted to sRGB) and from the hex literals. Tailwind 4 colors differ a little from the v3 hex values used in older notes (for example `blue-400` is `#51A2FF`, not `#60A5FA`, and `slate-400` is `#90A1B9`), so ratios here can differ from numbers quoted elsewhere by about 0.1. Surfaces: white page in light mode, `#0d1117` page in dark mode (`--color-background`).

### Counts (commands run from the repository root)

| What | Command | Result |
|---|---|---|
| Hex literals outside `app/globals.css` (counter H of `palette-logic`) | `git grep -I -ohE "#([0-9a-fA-F]{8}\|[0-9a-fA-F]{6}\|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' \| wc -l` | 121 on 72 lines (135 with `globals.css`) |
| `text-xs` lines | `git grep -nE '\btext-xs\b' -- app components lib` | 44 lines, 37 in the debugger, 1 is a comment (`Sidebar.tsx:46`), so 43 live |
| Other sizes under 14 px | `git grep -nE 'text-\[(11px\|0\.6875rem)\]' -- app components lib` | 3 lines: `ConfigPanel.tsx:180`, `FeatureTimeline.tsx:122` (`text-[11px]`), `plugins/modal.tsx:211` (`text-[0.6875rem]`, 11 px) |
| Placeholders without a color | `git grep -n placeholder -- 'app/[lng]/devices/ListDevices.tsx'` | 2 inputs, lines 118 and 119 |

Hex literals per file (outside `globals.css`), with the owner after this change:

| File | Literals | Values | Owner |
|---|---|---|---|
| `app/[lng]/page.tsx` | 12 (6 lines, each `text-[#52525b] dark:text-[#a1a1aa]`: 125, 136, 154, 167, 213, 237) | `#52525b`, `#a1a1aa` | `palette-logic` 6.2, after #215 |
| `components/layout/Footer.tsx` | 5 | `#7CFC00` x4, `#3a3a3a` | `palette-logic` 2.3 |
| `components/layout/LanguageLinks.tsx` | 1 | `#7CFC00` | `palette-logic` 2.3 |
| `components/layout/Sidebar.tsx` | 10 (1 in a commented line) | `#3a3a3a` x6, `#71717a` x2, `#ffffff`, `#2b2b2b` | `palette-logic` 2.4 |
| `components/navigation/NavAccordion.tsx` | 5 (all in one commented line) | `#7CFC00` x4, `#a1a1aa` | `palette-logic` 6.3 |
| `components/ui/Button.tsx` | 5 | `#3a3a3a`, `#ffffff`, `#7CFC00` x2, `#00D9FF` | PR #254 removes them; `palette-logic` 4.1 otherwise |
| `components/ui/Input.tsx` | 7 | `#a1a1aa` x2, `#1f1f23`, `#3a3a3a`, `#ffffff`, `#71717a`, `#00D9FF` | `palette-logic` 7.4, or deleted here (Q4) |
| `components/ui/SearchBar.tsx` | 3 | `#1f1f23`, `#3a3a3a`, `#00D9FF` | `palette-logic` 7.4, or deleted here (Q4) |
| `components/search/pagefind.css` | 10 | slate and sky values | `palette-logic` 7.1 |
| `lib/plugindb.ts` | 11 | type and certification colors | `palette-logic` 7.2 |
| `app/[lng]/debugger/components/{LogGraph,PercentGraph}.tsx` | 36 (`LogGraph` 28, `PercentGraph` 8; 7 lines) | chart colors | `palette-logic` 7.3 and 8 |
| `app/(nolang)/stats/statsPageDetails.tsx` | 5 | chart colors | `palette-logic` 7.3 (file moves in #253) |
| `components/CoffeeWidget.tsx` | 1 | `#FFDD00` | `palette-logic` Q9b |
| `components/ui/Breadcrumbs.tsx` | 2 | `#71717a`, `#a1a1aa` | **this change** (step 3): no palette step names it |
| `components/ui/PageHeader.tsx` | 2 | `#71717a`, `#a1a1aa` | **this change** (step 3) |
| `components/ui/BackToTop.tsx` | 1 | `#71717a` | **this change** (step 3) |
| `components/NotFoundContent.tsx` | 3 | `#52525b`, `#a1a1aa`, `#0d1117` (equals `--color-background`) | **this change** (step 3); `palette-logic` 6.1 names the 404 page for non-slate classes only |
| `components/PressReferenceCard.tsx` | 2 | `#52525b`, `#a1a1aa` | **this change** (step 3) |

The column counts occurrences (`-o`), as counter H does; the rows add up to 121. Lines are fewer (72 lines with `-n`) because a line can hold two values.

## Split with palette-logic

`palette-logic` (issue #214, merged as a spec) owns the colors: role tokens (task 1), the shell (task 2), `Button` and `CtaSection` (task 4), pages including the home page (task 6) and the remaining hex literals, charts and `ui/*` (task 7). Its question 9a asks whether #235's hex work is closed by it. Default: yes.

This change assumes the default (Q1) and owns only what `palette-logic` does not:

| Owned by this change | Not owned (reference only) |
|---|---|
| The 12 px rule and its guard | Palette values, token names, dark header |
| Contrast of muted text, placeholders and icons (items 4, 5, 6, 8, 9) | Chart and plugin type colors (7.2, 7.3) |
| The 5 files with hex that no palette step names | Shell, `Button`, `CtaSection`, home page hex |
| The check that the 4 "no token" values are covered | Defining `chrome-*`, `heat-*` and role tokens |
| Item 10 and 11 measurements, handed to the owners | Footer hover and sidebar colors (2.3, 2.4) |

### The four values with no token

The issue says they need tokens first. They do not need new ones:

| Value | Uses (outside `globals.css`) | Where the replacement comes from |
|---|---|---|
| `#3a3a3a` | 10 (Sidebar 6, Footer, Button, Input, SearchBar) | Borders. `palette-logic` 2.3 and 2.4 give the footer and sidebar a 1 px `chrome-*` border; `Input` and `SearchBar` use the `border` role of task 1.1. Contrast today: 1.26:1 on the light sidebar and 1.22:1 on the dark one, so it cannot stay as a visible border. |
| `#1f1f23` | 2 (Input, SearchBar) | Input fill in dark mode: the `surface` role (task 1.1, default `#131A26`), or the files are deleted (Q4). |
| `#00D9FF` | 3 (Button hover shadow, Input and SearchBar focus border) | Focus color: the existing `--focus-ring` (#234) or `chrome-400`; the Button part disappears with #254. |
| `#7CFC00` | 11 (Footer 4, LanguageLinks 1, NavAccordion 4 in a comment, Button 2) | No token. The hover becomes underline plus the foreground color (`palette-logic` 2.3). It is 1.98:1 on the footer `bg-blue-400` (`#51A2FF`), in light and in dark mode, because the footer has no dark color. |

If the owner answers Q1 with "no, #235 keeps the hex work", this change adds those four roles itself, with the names above, in the same `app/globals.css` block as `palette-logic` task 1.1, and `palette-logic` task 7 drops what this change takes.

## The 12 px rule

Proposed rule (Q2):

- **Body text** is any text a reader needs to understand the page: sentences, field labels, hints, descriptions, table cell text, link text. Minimum 14 px (`text-sm`). This is the typography rule of `unify-visual-system` ("text smaller than 14 px only for badges, counters and code or log cells"), now made testable.
- **Badge or pill**: a short label (one to three words or an icon plus a word) in a bordered or filled shape, no wrapping, shape plus text. Counter: a number. Both may be 12 px (`text-xs`) when their contrast is at least 4.5:1.
- **Code or log cell**: monospace text of a log line, a config key or value. May be 12 px.
- **Chart label**: text drawn inside a chart bar or on a chart axis, in a box of fixed height (Q3). May be 12 px.
- Nothing is under 12 px. 11 px (`text-[11px]`, `text-[0.6875rem]`) becomes `text-xs`.

Classification of the 43 live `text-xs` lines (line numbers on `8a576dc`):

| Category | Count | Lines | Target |
|---|---|---|---|
| Body text | 13 | `ConfigPanel.tsx` 120, 181; `FeatureTimeline.tsx` 123; `KpiStrip.tsx` 72, 74; `LogViewer.tsx` 276, 295; `PercentGraph.tsx` 102; `ThermostatSummary.tsx` 59, 87; `Toolbar.tsx` 35, 67; `Sidebar.tsx` 96 | `text-sm` |
| Badge, pill, counter | 19 | `ConfigPanel.tsx` 20, 21, 101, 168, 169, 170; `DropZone.tsx` 70, 75, 92; `ThermostatSummary.tsx` 57, 74; `Toolbar.tsx` 39, 62; `debugger.tsx` 163; `plugins/card.tsx` 58, 80; `plugins/modal.tsx` 313, 316; `plugins/table.tsx` 376 | stays 12 px |
| Code or log cell | 7 | `ConfigPanel.tsx` 23, 159; `DropZone.tsx` 79; `LogViewer.tsx` 238, 268; `ThermostatSummary.tsx` 88; `Toolbar.tsx` 47 | stays 12 px |
| Chart label | 4 | `FeatureTimeline.tsx` 128, 132, 139, 153 | stays 12 px (Q3) |
| Comment | 1 | `Sidebar.tsx` 46 | none (removed with the other Sidebar hex by `palette-logic` 2.4) |
| Under 12 px | 3 | `ConfigPanel.tsx` 180 (code cell), `FeatureTimeline.tsx` 122 (code cell), `plugins/modal.tsx` 211 (badge) | `text-xs` (12 px) |

After the change, `text-xs` lines go from 44 to 34 (30 live kept, the 3 lines that were under 12 px, and the comment), and `text-[11px]` plus `text-[0.6875rem]` lines from 3 to 0. Debugger `text-xs` lines go from 37 to 25 (12 body lines move to `text-sm`; the 13th is `Sidebar.tsx` 96) and the 2 `text-[11px]` lines become `text-xs`, so 27. The guard of step 2 re-counts all of this.

Judgement calls, so the owner can overrule (Q2): `LogViewer.tsx` 276 (filter chips with a word label and a 32 px height) is body text, because it carries a sentence-like label; `Toolbar.tsx` 67 (a bordered link-button with a label) is body text for the same reason; `LogViewer.tsx` 268 (the `.*` toggle) is a code cell because its label is the regex symbol; `ThermostatSummary.tsx` 74 (feature pills in a list) is a pill.

Wrapping: moving 13 spans from 12 to 14 px adds about 17% to their width. Only `LogViewer.tsx` 276 (chips in a row, `min-h-8`) and `Toolbar.tsx` 67 are in a row with a fixed height; the check at 390 px of step 5 covers them.

## Contrast fixes (items 4 to 10)

All values: ratio of the current class, then of the proposed class. Pass means 4.5:1 for text, 3:1 for UI graphics.

| Item | File and line | Current | Proposed | Notes |
|---|---|---|---|---|
| 4 | `devices/ListDevices.tsx` 118, 119 placeholders | gray-500 at 50% on slate-50: 1.95:1 light; `#E7EFF9` at 50% on the dark input fill: 2.18:1 | `placeholder:text-slate-500` light: 4.55:1 on slate-50; `dark:placeholder:text-slate-300`: 3.51:1 only | The suggested dark value still fails 4.5:1. The dark input fill is `vtherm-secondary` at 60% over `#800000` (maroon, the cause of the red look in `palette-logic`). `devices-support-first` rewrites this form, so this item is probably moot (Q5). |
| 5a | `plugins/table.tsx` 376 chip count | `text-slate-400` on white: 2.63:1; with `opacity-50` on a zero count: 1.55:1 | `text-slate-500`: 4.76:1; remove `opacity-50`, keep label `slate-700` and count `slate-500` | Dark: slate-400 on slate-800 is 5.56:1, passes. Active chip: slate-300 on slate-900 12.00:1, passes. With `opacity-50` even slate-600 reaches only 2.34:1, so the opacity must go (Q6). |
| 5b | `debugger/components/LogViewer.tsx` 243 line number | light slate-400 on white 2.63:1, on a picked row (`blue-100`) 2.16:1; dark slate-500 on slate-900 3.74:1, on a picked row (`blue-900` at 60%) 2.80:1 | light `slate-600`: 7.58:1 white, 6.22:1 picked; dark `slate-400`: 6.78:1, 5.07:1 picked | The issue names only the light mode. The dark column also fails. `slate-500` in light would give 3.90:1 on a picked row, so it is not enough. |
| 6 | `plugins/table.tsx` 225 clear icon | `slate-400` on white 2.63:1 | `slate-500`: 4.76:1 | Dark: slate-400 on slate-800 5.56:1, passes. |
| 7 | `plugins/modal.tsx` 211 type badge | 11 px | `text-xs` (12 px) | The badge colors on their 12% tint are 2.19:1 to 4.10:1 in light mode (`#306BE5` 4.10, `#E67249` 2.70, `#0EA5E9` 2.45, `#9F7EEA` 2.81). They are owned by `palette-logic` 7.2 (Q8 there). Reported, not changed here. |
| 8 | `components/search/pagefind.css` clear button | `--pagefind-ui-scale: 0.9` gives 14 px x 0.9 = 12.6 px (value from the issue) | `font-size` of the clear button set to 0.875rem (14 px) in the same file | The class is generated by Pagefind at build (`pagefind-ui.css` is not in the repository), so the selector must be read from the built output at implementation time (Q7). |
| 9 | `components/ui/Input.tsx` 28 | `placeholder:text-[#71717a]` on `#1f1f23`: 3.40:1 | delete the file (Q4), or `placeholder:text-zinc-400`: 6.26:1, the value `SearchBar.tsx` already uses | `Input` and `SearchBar` have no importer on `latest` (`git grep` of both names finds no import). |
| 10a | home Dashboard link, `app/[lng]/page.tsx` 153 | `text-cyan-700` on the card: 4.07:1 light, 2.60:1 dark (card is `vtherm-tertiary` at 30% over `#0d1117`); hover `cyan-500`: 1.82:1 light | `text-cyan-800 dark:text-cyan-300`: 5.57:1 light, 9.51:1 dark | The block is rewritten by `home-reduce-panels` and recolored by `palette-logic` 6.2 (`link` role). Handled there; this change only states the measurement (Q9). |
| 10b | dim sidebar links | dark `slate-400` on `sky-950`: 5.28:1; light `slate-300` on the sidebar: 9.65:1 | none | Measured: they pass. The failing sidebar text is the footer paragraph (`Sidebar.tsx` 96): `#71717a` is 2.97:1 light and 2.87:1 dark. |
| 11 | footer link hover `#7CFC00` | 1.98:1 on `bg-blue-400` | underline plus foreground | Owned by `palette-logic` 2.3. |
| other | `ui/BackToTop.tsx` | `text-[#71717a]` on white 4.83:1 (passes); on the dark page 3.92:1 (fails), no `dark:` class | `text-slate-600 dark:text-slate-400` | Found while measuring; covered by step 3. |
| other | `Breadcrumbs`, `PageHeader`, home paragraphs | `#52525b` 7.73:1 and `#71717a` 4.83:1 on white; `#a1a1aa` 7.38:1 on `#0d1117` | `foreground-muted` role | They pass today. The reason to change them is the hex literal, not contrast. |

## Decisions

- D1. The guard of this change counts, per file, `text-xs` lines by category and fails when a file exceeds its entry; entries carry a reason. It lives in `tests/design/small-text.test.ts`, separate from `visual-system.test.ts` and from the planned `palette.test.ts`, so the three changes do not edit one file.
- D2. Contrast fixes use Tailwind `slate` classes now (slate is allowed to stay in `palette-logic`) and move to role tokens later. A fix that waits for the tokens would leave 2.63:1 text for the length of a 9-step palette change.
- D3. Where an element is also rewritten by another change (ListDevices form, home Dashboard block), this change does not patch it; it records the measurement and checks the result after the other change lands.

## Dark mode, accessibility and i18n

- Every ratio above is given for the mode where it applies; a fix in one mode is checked in the other (5b fails in both).
- `opacity-50` on a control lowers the contrast of all its text; the zero-count chip is still a button, so it is not a disabled control (WCAG exempts disabled controls only). It keeps the full-opacity colors and shows the count 0.
- Moving text from 12 to 14 px must not change the translations: the labels in `public/locales/{en,fr,de}` are longer in French and German by about 20% to 30%; step 5 checks the three languages at 390 px for clipping (`truncate` and `whitespace-nowrap` are present on the timeline and log cells).
- Zoom: sizes stay in `rem` (`text-sm`, `text-xs`), so browser text zoom works. The Pagefind override uses `rem`.
- Status or meaning is never carried by color alone: no change here removes a text label.

## Risks

- Log and timeline cells have fixed row heights (`ROW_HEIGHT`, `h-5`). They stay 12 px by the rule; if the owner overrules Q3 or Q2 for them, row heights change and the virtual list must be re-measured.
- #254 and #253 are open and touch `Button.tsx`, `page.tsx`, `ListDevices.tsx` and `statsPageDetails.tsx`. This change does not edit those files before they merge.
- Contrast numbers come from computed values, not from screenshots. Step 8 re-measures with `getComputedStyle` on staging. The Pagefind class names are unverified (item 8).

## Order of work

1. Owner answers Q1 to Q9.
2. Guard and counters (no visible change). Needs nothing.
3. Contrast fixes with slate classes (items 4 if still present, 5a, 5b, 6, 7, 9). Independent of `palette-logic`.
4. The 5 files with hex that no palette step names. Needs `palette-logic` task 1 for the `foreground-muted` role; otherwise slate classes.
5. 12 px rule, 13 body lines to `text-sm`, 3 lines at 11 px to 12 px. After #254 (it edits `DropZone.tsx` and `ListDevices.tsx`).
6. Pagefind clear button.
7. The `page.tsx` hex and item 10a: not coded here. They land in `palette-logic` 6.2 after #213 and #215 (`home-reduce-panels`, `home-first-viewport`). This change checks the result.
8. Final measurement.

## Open questions

- **Q1.** Is the hex work of #235 closed by `palette-logic` step 7 (its question 9a)? Default: yes. Gates: the whole split; step 4 and the table above.
- **Q2.** Accept the 12 px rule and the classification of the 43 lines? Default: yes, with the four judgement calls as written. Gates: step 5.
- **Q3.** Chart labels (4 lines in `FeatureTimeline.tsx`) stay 12 px? Default: yes. Gates: step 5.
- **Q4.** Delete the unused `Input.tsx` and `SearchBar.tsx`? Default: yes (no importer; deletion removes 10 hex literals and item 9). Gates: step 3 (item 9) and `palette-logic` 7.4.
- **Q5.** Skip the `ListDevices.tsx` placeholders when `devices-support-first` rewrites the form? Default: yes; apply them only if the form is still the current one when step 3 runs. Gates: step 3, item 4.
- **Q6.** Remove `opacity-50` on a zero-count chip? Default: yes. Gates: step 3, item 5a.
- **Q7.** Override the Pagefind clear button size by CSS (14 px)? Default: yes. Gates: step 6.
- **Q8.** Plugin type badge colors on tint (2.19:1 to 4.10:1): handled by `palette-logic` Q8? Default: yes. Gates: nothing here; recorded.
- **Q9.** Home Dashboard link (item 10a): handled by `home-reduce-panels` and `palette-logic` 6.2, not patched here? Default: yes. Gates: step 7.
