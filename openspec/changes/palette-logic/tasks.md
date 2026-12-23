# Tasks

No task is started until the owner has answered the open questions in `design.md` (at least 1, 2, 3, 5 and 7). Each task is one pull request, based on the latest `latest`, with `Fixes #214` only in the last one and `Refs #214` in the others. Every pull request body quotes the counts below before and after, and attaches screenshots (390x844 and 1280x800, light and dark, each touched page).

Counting commands (from the repository root; they are the ones used in `design.md`):

```
# P: palette classes, all families        (787 at c2e2962)
git grep -ohE "\b(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900|950)\b" -- app components lib | wc -l
# N: palette classes, not slate           (346 at c2e2962)
git grep -ohE "\b(gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900|950)\b" -- app components lib | wc -l
# H: hex literals outside globals.css     (122 at c2e2962)
git grep -ohE "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' | wc -l
# M: maroon and old primary token          (22 lines at c2e2962)
git grep -nEi "800000|vtherm-primary" -- app components lib | wc -l
```

## 1. Tokens and tests (no visible change)

- [ ] 1.1 Add to `app/globals.css`: `chrome-50/100/200/400/600/700/800/900`, `heat-400/500/600/700`, `ink`, role tokens (`surface`, `foreground-muted`, `border`, `link`, `header`, `on-header`, `sidebar`, `action`, `on-action`), and status tokens (`success`, `warning`, `danger`, `info`, each with a `-bg`), with light values in `@theme` and dark values in the existing `@variant dark` block. Values from `design.md` or the owner's answer to question 1.
- [ ] 1.2 Keep `vtherm-tertiary`, `vtherm-quaternary`, `vtherm-light`, `vtherm-dark`, `vtherm-secondary` and `vtherm-primary` as they are for now. No class changes.
- [ ] 1.3 Add `tests/design/palette.test.ts` (Vitest, node, no browser): parse the token values from `app/globals.css`, compute WCAG contrast for the pair table of `design.md` in light and dark, fail with the pair name below 4.5 (text) or 3 (non-text). Add a unit check of the contrast function against two known values (white on black 21, `#121214` on `#FF7C14` 7.26).
- [ ] 1.4 Add the off-token scan to the same test file: read all `.ts`, `.tsx` and `.css` under `app`, `components` and `lib`; count non-slate palette classes and hex literals per file; fail when a file exceeds its entry in an allowlist committed in `tests/design/palette-allowlist.json`. The allowlist holds today's per-file counts (346 and 122 in total) and only shrinks.
- [ ] 1.5 Verify: `npm test` and `npm run lint` pass; `git diff --stat` shows only `app/globals.css`, `tests/design/*`; counts P, N, H unchanged.
- Depends on: agreement on token names with #212 (its task 1).

## 2. Shell and dark-mode header (closes the P2 bug)

- [ ] 2.1 `components/layout/Header.tsx`: replace the `dark:bg-vtherm-primary`, `dark:border-vtherm-secondary/60`, `dark:text-slate-50` and the language listbox `dark:...vtherm-*` classes by `bg-header text-on-header` and role tokens (5 lines match today). Dark header per the owner's answer to question 2 (default B: `#17305C`, 1 px `chrome-400` border).
- [ ] 2.2 Header hover: underline plus ink or foreground, no `hover:text-orange-200` (1.78:1).
- [ ] 2.3 `components/layout/Footer.tsx`: header tokens instead of `bg-blue-400`; replace the 5 `#7CFC00` occurrences by underline hover; border from the `border` token.
- [ ] 2.4 `components/layout/Sidebar.tsx`: `sidebar` token in both modes instead of `bg-vtherm-dark/90` and `dark:bg-sky-950`; replace its 10 hex literals by role tokens.
- [ ] 2.5 `app/globals.css`: dark `scrollbar-color` from chrome tokens (not `vtherm-primary`); `--focus-ring` on the dark header per the pair table.
- [ ] 2.6 Verify: `git grep -nE "dark:[^ \"']*vtherm-(primary|secondary)" -- components/layout` returns nothing; `git grep -nE "bg-blue-400|bg-vtherm-dark/90|dark:bg-sky-950" -- components/layout` returns nothing; computed header, footer and sidebar colors are equal on `/en/`, `/fr/quick-start/`, `/fr/devices/`, `/fr/plugins/`, `/fr/debugger/` and the 404 page, per mode; screenshots at 390 and 1280, light and dark; keyboard focus ring visible on the language button, search field and GitHub link, in both modes.
- Depends on: #229 merged (same three files) and task 1.

## 3. Text roles, headings, links, removal of maroon

- [ ] 3.1 `app/globals.css`: heading and link rules read tokens (h1 to h3 `foreground`, links `link`, hover underline). Coordinate with #212's typography task, which owns sizes and weights; this task only moves colors.
- [ ] 3.2 Replace the 23 `vtherm-primary` uses and remove the token. Replace `vtherm-secondary` by `heat-700` (light) and `heat-500` (dark) where it is accent text, by a neutral where it is a heading.
- [ ] 3.3 Remove `--color-primary` and `--color-secondary`; in `app/[lng]/plugins/table.tsx` (l.218, 316, 331, 341, 402, 434) use `link` or `chrome-600`. The "reset filters" buttons must reach 4.5:1 in dark.
- [ ] 3.4 Verify: counter M is 0; `git grep -n "color-primary\|color-secondary" -- app components lib` returns nothing; links on `chrome-100` use chrome-700 (5.53:1); screenshots of `/fr/plugins/` filters in dark.
- Depends on: task 1, and #212 task 1 (heading rules).

## 4. Action role

- [ ] 4.1 `components/ui/Button.tsx`: `primary` = `action` fill with `on-action` text, hover `heat-400`, pressed `heat-600`; `secondary` = chrome outline; remove the gradient, the hover scale and the `outline` variant (hex `#3a3a3a`, `#ffffff`, `#7CFC00`). This is the same file #212 rewrites: whoever lands second rebases.
- [ ] 4.2 `components/ui/CtaSection.tsx`, `HeatingTypeCard.tsx` hover and border: chrome and heat tokens.
- [ ] 4.3 Show the owner one screenshot of an orange button with dark text (home and a quick-start page) before merging, as the look is unusual (risk in `design.md`).
- [ ] 4.4 Verify: primary button contrast at least 7:1 in both modes (test); no white text on `heat-500`; focus ring on the orange button is ink (7.26:1).
- Depends on: task 1; #212 Button decision (its O3) and the owner's answer to question 5.

## 5. Status roles

- [ ] 5.1 Replace `amber-*` (45 uses), `red-*` (19), `green-*` (12) and the info blue panels (`bg-blue-50 dark:bg-sky-950/60`, 9 uses; the amber panel, 9 uses, counts from the #212 design) in callouts, badges and alerts by status tokens: `HacsDownloadAlert`, `NotFoundContent`, versus `StrengthList` and tables, quick-start callouts, device state badges. Use #212's `Callout` when it exists; otherwise add the token classes in place.
- [ ] 5.2 Device support states (`supported`, `community`, `partially`, `unsupported`) map to status tokens as decided with #216 (question 3). Each state keeps its text label.
- [ ] 5.3 Plugin modal README background uses the `surface` token (fixes #239 if not already fixed).
- [ ] 5.4 Verify: every status badge shows text or an icon (grayscale screenshot check); status pairs in the test; counter N decreases by the number of uses moved.
- Depends on: task 1; #212 `Callout`; #216 and the owner's answers to questions 3 and 10.

## 6. Pages

- [ ] 6.1 Quick-start pages and `components/quickstart/*` (54 non-slate classes), versus pages and components (13), devices (49), plugins (11), 404 and press cards (17): move remaining non-slate classes to roles (heat for heating accents, chrome for navigation, status for states).
- [ ] 6.2 Home page `app/[lng]/page.tsx` (14 non-slate classes, 12 hex literals): after #213 and #215 are merged.
- [ ] 6.3 `components/navigation/NavAccordion.tsx`: tokens, and delete the commented line with 5 hex literals.
- [ ] 6.4 Split into one pull request per area if a diff passes 400 lines.
- [ ] 6.5 Verify: counter N for these folders is 0; screenshots of one page per area at both sizes and modes.
- Depends on: tasks 1 to 5; #213 and #215 for 6.2.

## 7. Hex literals and chart colors

- [ ] 7.1 `components/search/pagefind.css` and `PagefindSearch.tsx`: Pagefind CSS variables take values from role tokens (10 hex literals).
- [ ] 7.2 `lib/plugindb.ts` type and certification colors (11 hex literals): role tokens or the categorical set decided in question 8.
- [ ] 7.3 `app/(nolang)/stats/*` chart colors (5 hex literals) and the debugger charts (36 hex literals, in step 8 if the debugger is split out): move to `lib/chart-colors.ts`, 8 to 10 series colors, each at least 3:1 against the chart background in light and dark.
- [ ] 7.4 Remove the remaining hex literals in `components/ui/*` (`#1f1f23`, `#00D9FF`, `#71717a`, `#a1a1aa`, `#3a3a3a`) if step 4 did not.
- [ ] 7.5 Verify: counter H is at most the number in `lib/chart-colors.ts` plus the debugger allowlist; the allowlist in `tests/design/palette-allowlist.json` shrinks to match.
- Depends on: task 1; #235 decision (question 9).

## 8. Log analyzer (separate issue if the owner prefers)

- [ ] 8.1 `app/[lng]/debugger/**`: 135 non-slate palette classes and 36 hex literals to roles and `lib/chart-colors.ts`. Neutral `slate` stays.
- [ ] 8.2 Verify: counter N for `app/[lng]/debugger` is 0; the charts keep the same series distinction (labels and line styles unchanged); screenshots of one analyzed log at both sizes and modes (a fixture log from `tests/debugger/fixtures`).
- Depends on: task 7.3; owner's answer to question 7.

## 9. Final measurement and cleanup

- [ ] 9.1 Counters: N = 0, H = 0 outside `app/globals.css` and `lib/chart-colors.ts`, M = 0. Palette total P equals the `slate` count.
- [ ] 9.2 Remove the aliases `vtherm-tertiary`, `vtherm-quaternary`, `vtherm-light`, `vtherm-dark`, `vtherm-secondary` when they have no user; empty the allowlist file.
- [ ] 9.3 Run the screenshot set: `/en/`, `/fr/quick-start/`, `/fr/devices/`, `/fr/plugins/` (with a modal open), `/fr/debugger/`, `/fr/stats/`, 404; 390x844 and 1280x800; light and dark (28 images). Attach to the pull request.
- [ ] 9.4 Re-measure contrast of the rendered header, button, link and status colors with `getComputedStyle` on staging and compare with the pair table.
- [ ] 9.5 Update `PRODUCT.md` brand section with the confirmed colors (question 11).
- [ ] 9.6 Impeccable audit of the result (`audit.md`, `critique.md`) and quote the findings in the pull request.
- This pull request carries `Fixes #214`.
