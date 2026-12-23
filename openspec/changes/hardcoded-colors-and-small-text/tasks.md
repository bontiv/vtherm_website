# Tasks

No step starts until the owner has answered the open questions it needs in `design.md` (or accepted their defaults): step 3 Q4, Q5, Q6; step 4 Q1, Q4; step 5 Q2, Q3; step 6 Q7; step 7 Q9. Each step is one pull request based on the latest `latest`, with `Refs #235` (the implementation is first added to the draft pull request that carries this spec; the closing keyword is decided by the owner then). Every step that edits `.tsx` follows `.kiro/steering/design-review.md`, and its pull request body quotes the counters below before and after, with screenshots at 390x844 and 1280x800, light and dark.

Counters (repository root; values at `8a576dc`):

```
# H: hex literals outside globals.css            (121)
git grep -I -ohE "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' | wc -l
# X: text-xs lines                               (44)
git grep -nE '\btext-xs\b' -- app components lib | wc -l
# S: lines under 12 px                           (3)
git grep -nE 'text-\[(11px|0\.6875rem)\]' -- app components lib | wc -l
# L: low-contrast classes named in design.md     (0 after step 3)
git grep -nE 'text-slate-400' -- 'app/[lng]/plugins/table.tsx' 'app/[lng]/debugger/components/LogViewer.tsx'
```

## 1. Owner answers

- [ ] 1.1 Owner answers Q1 to Q9 of `design.md`, or accepts the defaults. Update the three specs if an answer differs.
- [ ] 1.2 Re-read #253 and #254 (`gh api repos/bontiv/vtherm_website/pulls/<n>/files`) and the state of `palette-logic` task 1, `home-reduce-panels` and `devices-support-first`; rebase on `latest`; re-run the counters. Verify: the order of `design.md` ("Order of work") still holds.

## 2. Guard and counters (no visible change)

- [ ] 2.1 Add `tests/design/small-text.test.ts` (Vitest, node, no browser, no build; same style as `tests/design/visual-system.test.ts`): read all `.tsx` under `app` and `components`, count `text-xs` and the two sub-12 px forms per file, and fail when a file exceeds its entry in an allow-list inside the test. Each entry has a category (`badge`, `counter`, `code`, `chart`) and a reason. At the start the list holds the 30 kept lines; the 13 body lines and the 3 sub-12 px lines are not in it, so the test fails until step 5 unless they are listed as `pending` with a line number (a `pending` entry is removed by step 5).
- [ ] 2.2 Add the contrast check for the classes of `design.md` (a small table in the test: class pair, surface, minimum): compute WCAG ratios from the Tailwind 4 values read from `node_modules/tailwindcss/theme.css`. Unit check of the function: white on black is 21; slate-500 on white is 4.76.
- [ ] 2.3 Verify: `npm test` and `npm run lint` pass; `git diff --name-only` shows only `tests/design/*`; counters H, X, S unchanged.

## 3. Contrast fixes with slate classes

- [ ] 3.1 `app/[lng]/plugins/table.tsx`: chip count `text-slate-500` (l.376); remove `opacity-50` on a zero count (Q6); clear icon `text-slate-500` (l.225). Verify: the 3 pairs are at least 4.5:1 (count) and 3:1 (icon) in the test of 2.2, in light and in dark.
- [ ] 3.2 `app/[lng]/debugger/components/LogViewer.tsx` l.243: line number `text-slate-600 dark:text-slate-400`. Verify: at least 4.5:1 on a normal and on a picked row, in both modes (6.22:1 and 5.07:1 on picked rows).
- [ ] 3.3 `app/[lng]/plugins/modal.tsx` l.211: `text-xs` instead of `text-[0.6875rem]`. Counter S goes to 2.
- [ ] 3.4 `components/ui/Input.tsx` and `SearchBar.tsx`: delete both if Q4 is yes (no importer); otherwise `Input.tsx` placeholder `placeholder:text-zinc-400`. Verify: `git grep -nE "components/ui/(Input|SearchBar)" -- app components` is empty before the deletion; counter H decreases by 10 (Input 7, SearchBar 3).
- [ ] 3.5 `app/[lng]/devices/ListDevices.tsx` l.118, 119: placeholders `placeholder:text-slate-500 dark:placeholder:text-slate-300` only if the form is still the current one (Q5). Verify: light 4.55:1; dark is 3.51:1, so it is not claimed as AA: either the dark input fill changes (palette-logic) or the item is left to `devices-support-first`.
- [ ] 3.6 Verify the step: computed `color` and `background-color` on staging for the chip count (count 0 and count 3), the log line number and the clear icon equal the test table; screenshots of `/fr/plugins/` and `/fr/debugger/` with a log loaded.
- Depends on: step 2.

## 4. Files with hex that no palette step names

- [ ] 4.1 `components/ui/Breadcrumbs.tsx`, `PageHeader.tsx`, `BackToTop.tsx`, `components/NotFoundContent.tsx`, `components/PressReferenceCard.tsx`: replace `#52525b`, `#71717a`, `#a1a1aa` and `#0d1117` by the `foreground-muted` and `background` roles if `palette-logic` task 1 is merged; otherwise by `text-slate-600 dark:text-slate-400` and `dark:to-background`. `BackToTop.tsx` gets a dark class (3.92:1 today).
- [ ] 4.2 Verify: `git grep -nE "#[0-9a-fA-F]{6}" -- components/ui/Breadcrumbs.tsx components/ui/PageHeader.tsx components/ui/BackToTop.tsx components/NotFoundContent.tsx components/PressReferenceCard.tsx` is empty; counter H decreases by 10 (2+2+1+3+2); muted text is at least 4.5:1 in both modes (test of 2.2).
- Depends on: Q1 and `palette-logic` task 1 (or the slate fallback).

## 5. 12 px rule

- [ ] 5.1 Move the 13 body lines of `design.md` to `text-sm` (`ConfigPanel.tsx` 120, 181; `FeatureTimeline.tsx` 123; `KpiStrip.tsx` 72, 74; `LogViewer.tsx` 276, 295; `PercentGraph.tsx` 102; `ThermostatSummary.tsx` 59, 87; `Toolbar.tsx` 35, 67; `Sidebar.tsx` 96). Move `ConfigPanel.tsx` 180 and `FeatureTimeline.tsx` 122 from `text-[11px]` to `text-xs`. Sidebar line 96 also loses `#71717a` (2.97:1 light, 2.87:1 dark): use the muted role or `text-slate-400` on the dark sidebar (5.28:1 on `sky-950`) and `text-slate-300` on the light one (9.65:1).
- [ ] 5.2 Remove the `pending` entries of the guard (2.1). Verify: counter X is 31 (44 minus 13), then 34 after the 3 sub-12 px lines become `text-xs`; counter S is 0; the guard passes with only categorised entries.
- [ ] 5.3 Check `/fr/debugger/`, `/de/debugger/` and `/en/debugger/` at 390 and 1280 with a fixture log (`tests/debugger/fixtures`): no clipped text in the toolbar, the log chips and the summary; the log list keeps its row height.
- Depends on: #254 merged (it edits `DropZone.tsx`), Q2, Q3.

## 6. Pagefind clear button

- [ ] 6.1 Read the clear-button class in the built `pagefind-ui.css` (`npx pagefind --site out` after `next build` is run by CI, not locally here); add `font-size: 0.875rem` for it in `components/search/pagefind.css`. Verify: computed `font-size` is 14 px at `--pagefind-ui-scale: 0.9` (staging); the touch target is not smaller than today.
- Depends on: Q7.

## 7. Items handled by other changes

- [ ] 7.1 After `palette-logic` 6.2 (home page), check: `git grep -nE "#(52525b|a1a1aa)" -- 'app/[lng]/page.tsx'` is empty and the Dashboard link (item 10a) is at least 4.5:1 in both modes (5.57:1 and 9.51:1 with `cyan-800` and `cyan-300`, or the `link` role).
- [ ] 7.2 After `palette-logic` 2.3 and 2.4: `git grep -n "7CFC00" -- app components` is empty; the footer hover is no longer 1.98:1.
- Depends on: `palette-logic` tasks 2, 6 and `home-reduce-panels`.

## 8. Final measurement

- [ ] 8.1 Counters: S is 0; X is 34 or fewer; the hex literals of the five files of step 4 and of `Input` and `SearchBar` are 0; H equals the `palette-logic` end state (0 outside `lib/chart-colors.ts` and the exceptions of its Q9b).
- [ ] 8.2 Re-measure the items of `design.md` with `getComputedStyle` on staging and compare with the table. Attach to the last pull request.
- [ ] 8.3 Archive this change with `openspec archive` once the code steps are merged.
