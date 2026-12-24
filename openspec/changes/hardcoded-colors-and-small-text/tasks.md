# Tasks

No step starts until the owner has answered the open questions it needs in `design.md` (or accepted their defaults): step 3 Q4, Q5, Q6; step 4 Q2, Q3; step 5 Q7; step 6 Q1, Q9. Each step is one pull request based on the latest `latest`, with `Refs #235` (the implementation is first added to the draft pull request that carries this spec; the closing keyword is decided by the owner then). Every step that edits `.tsx` follows `.kiro/steering/design-review.md`, and its pull request body quotes the counters below before and after, with screenshots at 390x844 and 1280x800, light and dark.

This change edits no hex literal: all 116 belong to `palette-logic` (see `design.md`, "Split with palette-logic"). The one edit next to a hex is the `BackToTop` dark class (3.8).

Counters (repository root; values at `b2c4283`):

```
# H: hex literals outside globals.css            (116, owned by palette-logic; this change only reads it)
git grep -I -ohE "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' | wc -l
# X: text-xs lines                               (44; 35 after step 4)
git grep -nE '\btext-xs\b' -- app components lib | wc -l
# S: lines under 12 px                           (3; 0 after step 4)
git grep -nE 'text-\[(11px|0\.6875rem)\]' -- app components lib | wc -l
# L: low-contrast classes named in design.md     (0 after step 3; scoped to the lines this change fixes)  (the written grep also matches `table.tsx:218`, a `dark:placeholder:text-slate-400` placeholder: a false positive, L is 0 once it is ignored)
# table.tsx: the bare slate-400 at 211, 225, 376 and 410 (no `dark:` pair); the other slate-400 lines of the file carry a pair or are not muted text
git grep -nE 'text-slate-400' -- 'app/[lng]/plugins/table.tsx' | grep -v 'dark:text-slate-400'
git grep -nE 'text-slate-400 dark:text-slate-500' -- 'app/[lng]/debugger/components/LogViewer.tsx'
```

## 1. Owner answers

- [x] 1.1 Owner answers Q1 to Q9 of `design.md`, or accepts the defaults. Update the three specs if an answer differs. (Owner accepted the defaults of Q1 to Q9 on #235, 2026-12-24; no answer differs, so the three specs are unchanged.)
- [x] 1.2 Re-read the state of `palette-logic` task 1 and tasks 6.2 and 7.4, `home-reduce-panels` and `devices-support-first`, and any open pull request that edits the files named below (`gh api repos/bontiv/vtherm_website/pulls?state=open`); merge `latest` into the branch (no rebase); re-run the counters. Verify: the order of `design.md` ("Order of work") still holds. #254 is merged and #253 is closed: neither blocks a step. (Checked at `71ce2f4`: H is 100, X is 34, S is 0, L is 0 for the named classes. Open pull requests #266, #267, #269 and #270 touch none of the code steps already merged; #267 (`palette-logic`) edits `table.tsx`, `modal.tsx`, `BackToTop.tsx`, `Input.tsx`, `SearchBar.tsx` and `pagefind.css`, which only matters for steps 6 and 7. The order of `design.md` still holds.)

## 2. Guard and counters (no visible change)

- [x] 2.1 In `tests/design/visual-system.test.ts` (created by #248; see `design.md` D1) add a `describe` block for small text: read all `.tsx` under `app` and `components`, count `text-xs` and the two sub-12 px forms per file, and fail when a file exceeds its entry in an allow-list inside the test. Each entry has a category (`badge`, `counter`, `code`, `chart`, `inert`) and a reason. At the start the list holds the 30 kept lines and the 2 `inert` `Sidebar.tsx` lines, plus the 12 body lines and the 3 sub-12 px lines as `pending` entries with a line number, so the test passes on the day it is added. The `pending` entries are removed by step 4 (the 12 body lines move to `text-sm` and leave the list; the 3 sub-12 px lines become `text-xs` and get their category). The guard fails when counter X grows beyond the sum of the entries.
- [x] 2.2 Add `tests/design/contrast.test.ts` (new file) with the contrast check for the classes of `design.md` (a small table: class pair, surface, minimum): compute WCAG ratios from the Tailwind 4 values read from `node_modules/tailwindcss/theme.css`. Unit check of the function: white on black is 21; slate-500 on white is 4.77 (asserted within 0.01).
- [x] 2.3 Verify: `npm test` and `npm run lint` pass; `git diff --name-only` shows only `tests/design/*`; counters H, X, S unchanged.

## 3. Contrast fixes with slate classes

- [x] 3.1 `app/[lng]/plugins/table.tsx`: chip count `text-slate-500 dark:text-slate-400` (l.376; a bare `text-slate-500` is 3.07:1 on `slate-800` in dark); remove `opacity-50` on a zero count (Q6); clear icon `text-slate-500 dark:text-slate-400` (l.225); the same pair on the search icon (l.211) and the select chevron (l.410), which are 2.63:1 today. Verify: the pairs are at least 4.5:1 (count) and 3:1 (icons) in the test of 2.2, in light and in dark; counter L is 0.
- [x] 3.2 `app/[lng]/debugger/components/LogViewer.tsx`: line number l.243 `text-slate-600 dark:text-slate-400`; the other cells of the row (`LEVEL_STYLES` l.16-18 and l.246, 247): light `slate-600`, `green-800`, `amber-800` instead of `slate-500`, `green-700`, `amber-700` (7.09 and 7.13 on white, 5.82 and 5.85 on a picked row; `slate-600` 6.20 on a picked row); dark classes unchanged. The `LEVEL_STYLES` classes are replaced by `palette-logic` 5.1 and 8.1: skip the `green-800` / `amber-800` edit and only check the result if `palette-logic` step 8 has already landed (same guard as 3.7). Verify: at least 4.5:1 on a normal and on a picked row, in both modes (6.22:1 and 5.07:1 for the line number on picked rows).
- [x] 3.3 `components/ui/Input.tsx` and `SearchBar.tsx`: not edited and not deleted here: `palette-logic` 7.4 owns both (its Q4 decides on deletion). Only check: if the files are kept after 7.4, the `Input.tsx` placeholder reaches 4.5:1 (`placeholder:text-zinc-400` is 6.26:1). Verify: `git grep -nE "components/ui/(Input|SearchBar)" -- app components` shows no importer; counter H is unchanged by this step.
- [x] 3.4 `app/[lng]/devices/ListDevices.tsx` l.118, 119: placeholders `placeholder:text-slate-500 dark:placeholder:text-slate-300` only if the form is still the current one (Q5). Verify: light 4.55:1; dark is 3.51:1, so it is not claimed as AA: either the dark input fill changes (`palette-logic`) or the item is left to `devices-support-first`.
- [x] 3.5 `app/[lng]/debugger/debugger.tsx` l.163: count badge when not set `text-slate-600 dark:text-slate-400` (6.90:1 light, 5.58:1 dark; 4.35:1 today in light). `FeatureTimeline.tsx` l.132 "no event" label: `text-slate-600 dark:text-slate-400` (same ratios).
- [x] 3.6 `app/[lng]/debugger/components/LogViewer.tsx` l.268 (`.*` toggle, off state): `text-slate-600 dark:text-slate-300` (7.56:1 white, 6.90:1 on the `slate-100` hover (`slate-500` on that hover is 4.35:1 today, a fail); dark 12.02:1 on `slate-900`, 6.97:1 on the `slate-700` hover; 3.74:1 in dark today).
- [x] 3.7 `app/[lng]/debugger/components/FeatureTimeline.tsx` segment colors (l.32, 35, 36, 41): `bg-orange-500 text-slate-950` (6.98:1; 2.89:1 with white today) and `bg-teal-700 text-white` (5.39:1; 3.66:1 with `teal-600`). Skip and only check the result if `palette-logic` step 8 has already recolored them.
- [x] 3.8 `components/ui/BackToTop.tsx` l.9: add `dark:text-slate-400` next to the existing hex (7.20:1 on `#0d1117`; 3.92:1 today). Leave the hex: `palette-logic` 7.4 replaces it. If 7.4 has landed, only verify the result.
- [x] 3.9 Verify the step: computed `color` and `background-color` on staging for the chip count (count 0 and count 3), the log line number, the clear icon, the `BackToTop` link and the timeline segments equal the test table; screenshots of `/fr/plugins/` and `/fr/debugger/` with a log loaded. (Measured 2026-12-24 on https://staging.versatile-thermostat.org with `getComputedStyle` and WCAG 2.x ratios of the rendered colours, light and dark. Chip count 0 and 3: 4.76 light, 5.56 dark, opacity 1. Clear and search icons 4.76 light, 5.56 dark (on the input fill). `BackToTop`: 4.83 light, 7.20 dark. Log line number: 7.58 and 6.22 (picked) light, 6.78 and 5.07 (picked) dark. Segments: `heat` 6.98, `auto` 5.36, `off` 4.76. All equal the `design.md` values within 0.03 (rounding of the rendered sRGB). The fixtures hold no `heat` or `auto` state, so those two segments were measured on a copy of `with_header.log` edited for the purpose (not committed). Tables in the pull request body.)
- Depends on: step 2.

## 4. 12 px rule

- [x] 4.1 Move the 12 body lines of `design.md` to `text-sm` (`ConfigPanel.tsx` 120, 181; `FeatureTimeline.tsx` 123; `KpiStrip.tsx` 72, 74; `LogViewer.tsx` 276, 295; `PercentGraph.tsx` 102; `ThermostatSummary.tsx` 59, 87; `Toolbar.tsx` 35, 67). Move `ConfigPanel.tsx` 180 and `FeatureTimeline.tsx` 122 from `text-[11px]` to `text-xs`, and `plugins/modal.tsx` 211 from `text-[0.6875rem]` to `text-xs`. Do not edit `components/layout/Sidebar.tsx`: its hex and the empty paragraph at l.96 belong to `palette-logic` 2.4.
- [x] 4.2 In the guard of 2.1, remove the 12 `pending` body entries and give the 3 sub-12 px lines their category (`code`, `code`, `badge`). Verify: counter X is 32 after the 12 body lines move, then 35 once the three lines are `text-xs` and listed; counter S is 0; the guard passes with only categorised entries (the 2 `Sidebar.tsx` lines stay `inert` until `palette-logic` 2.4).
- [x] 4.3 Check `/fr/debugger/`, `/de/debugger/` and `/en/debugger/` at 390 and 1280 with a fixture log (`tests/debugger/fixtures`): no clipped text in the toolbar, the log chips and the summary; the log list keeps its row height. (Measured 2026-12-24 on https://staging.versatile-thermostat.org with `with_header.log`, six runs: every log row is 24 px high, no page-level horizontal overflow (scrollWidth equals clientWidth: 1265 at 1280, 375 at 390), no non-SVG text under 12 px, and no clipped text in the toolbar, the log chips and the summary. One finding outside those three areas, not fixed here: at 390 px the hatch label of a disabled feature row in `FeatureTimeline.tsx` (`whitespace-nowrap overflow-hidden`) is cut in all three languages (it needs 210 px in en, 236 in fr, 229 in de, and has 137); also 8 chart SVG labels (LogGraph or PercentGraph) render at 11 px.) Findings outside the three areas of this Verify, tracked in issue #275 (not fixed here): the disabled-feature label of `FeatureTimeline.tsx` is clipped at 390 px; 8 SVG chart labels render at 11 px; the filter chip count on the active chip is 4.35:1 in light mode.
- Depends on: Q2, Q3, step 2. (#254 is merged, so `DropZone.tsx` no longer blocks.)

## 5. Pagefind clear button

- [x] 5.1 Read the clear-button class in the built `pagefind-ui.css` (`npx pagefind --site out` after `next build` is run by CI, not locally here); add `font-size: 0.875rem` for it in `components/search/pagefind.css`. Verify: computed `font-size` is 14 px at `--pagefind-ui-scale: 0.9` (staging); the touch target is not smaller than today.
- Depends on: Q7.

## 6. Items handled by other changes

- [x] 6.1 After `palette-logic` 6.2 (home page), check: `git grep -nE "#(52525b|a1a1aa)" -- 'app/[lng]/page.tsx'` is empty and the five `text-cyan-700` links of `page.tsx` (l.155 Dashboard link, l.182, 201, 243, 296; items 10a and 10a-2) are at least 4.5:1 in both modes (5.57:1 and 9.51:1 with `cyan-800` and `cyan-300` for the Dashboard card, or the `link` role; 3.59:1 on the dark page today for the others). Done 2026-12-24 on `latest` + this branch: the grep is empty and `text-cyan-700` has 0 uses in `app` and `components`; home links measured with `getComputedStyle` at 6.41:1 (light) and 7.84:1 (dark) at the lowest.
- [x] 6.2 After `palette-logic` 2.3 and 2.4: `git grep -n "7CFC00" -- app components` is empty; the footer hover is no longer 1.98:1. Done 2026-12-24: `git grep -ni 7CFC00 -- app components` is empty; footer hover is an underline with no color change, footer text 7.75:1 (light) and 11.96:1 (dark) at the lowest.
- [x] 6.3 After `palette-logic` 7.4 and 6.1: the hex literals of `Breadcrumbs.tsx`, `PageHeader.tsx`, `BackToTop.tsx`, `NotFoundContent.tsx` and `PressReferenceCard.tsx` are 0 (reading only), and muted text there is at least 4.5:1 in both modes (the muted pairs pass today: 7.73:1, 4.83:1, 7.38:1). Done 2026-12-24: hex literals are 0 in the five files; muted text measured 6.96:1 (light) and 6.65:1 (dark) on the home, lowest of 92 text nodes 5.22:1.
- Depends on: `palette-logic` tasks 2, 6, 7 and `home-reduce-panels`.

## 7. Final measurement

- [x] 7.1 Counters: S is 0; X is 35 or fewer (33 after `palette-logic` 2.4 removes the 2 `inert` lines); H equals the `palette-logic` end state (0 outside `lib/chart-colors.ts` and the exceptions of its Q9b). Done 2026-12-24: S = 0, X = 34 (guard test passes), H = 63 occurrences, all in `lib/chart-colors.ts` (23 lines) and `components/CoffeeWidget.tsx` (Q9b exception).
- [x] 7.2 Re-measure the items of `design.md` with `getComputedStyle` on staging and compare with the table. Attach to the last pull request. Done 2026-12-24 on localhost:3100 (same code as `latest` plus this branch): measurements are in the PR body. 0 failures on 7 pages in both modes.
- [x] 7.3 Archive this change with `openspec archive` once the code steps are merged. Done 2026-12-24 in its own commit.
