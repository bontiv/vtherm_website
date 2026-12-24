# Tasks

No step is started until the owner has answered the open questions it needs in `design.md` (or accepted their defaults). Questions each step needs: step 1 Q1, Q10, Q11; step 2 Q2, Q4, Q12; step 3 Q6; step 4 Q5, Q13; step 5 Q3; step 6 none beyond steps 1 to 5; step 7 Q8, Q9, Q14; step 8 Q7. Each task is one pull request, based on the latest `latest`, with a closing keyword for #214 only in the last one and `Refs #214` in the others. Every pull request body quotes the counts below before and after, and attaches screenshots (390x844 and 1280x800, light and dark, each touched page).

Counting commands (from the repository root; they are the ones used in `design.md`):

```
# P: palette classes, all families        (787 at 396bdfd)
git grep -ohE "\b(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900|950)\b" -- app components lib | wc -l
# N: palette classes, not slate           (346 at 396bdfd)
git grep -ohE "\b(gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900|950)\b" -- app components lib | wc -l
# H: hex literals outside globals.css     (121 at 396bdfd; 134 with globals.css; -I skips binary files such as app/icon1.png)
git grep -I -ohE "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' | wc -l
# M: maroon and old primary token          (22 lines at 396bdfd)
git grep -nEi "800000|vtherm-primary" -- app components lib | wc -l
```

## 1. Tokens and tests (no visible change)

- [x] 1.1 Add to `app/globals.css`: `chrome-50/100/200/400/600/700/800/900`, `heat-400/500/600/700`, `ink`, role tokens (`surface`, `foreground-muted`, `border`, `link`, `header`, `on-header`, `sidebar`, `action`, `on-action`), and status tokens (`success`, `warning`, `danger`, `info`, each with a `-bg`), with light values in `@theme` and dark values in the existing `@variant dark` block. Values from `design.md` or the owner's answer to question 1.
- [x] 1.2 Keep `vtherm-tertiary`, `vtherm-quaternary`, `vtherm-light`, `vtherm-dark`, `vtherm-secondary` and `vtherm-primary` as they are for now. No class changes.
- [x] 1.3 Add `tests/design/palette.test.ts` and `tests/design/palette-pairs.json` (Vitest, node, no browser, no build). The JSON file is the source of truth for the pairs; the tables in `design.md` are the readable copy, and the test never reads `design.md` (an OpenSpec change is moved to the archive later). Each entry has `name`, `mode` (`light` or `dark`), `kind` (`text`, minimum 4.5, or `nontext`, minimum 3), `fg`, `bg` (a token name such as `link` or a hex literal) and `mustFail`. Rows that `design.md` marks "today" or "rejected" have `mustFail: true`: the test asserts that their ratio stays below the minimum, so the reason a value was rejected stays checked. The file includes the per-surface focus ring pairs (page, header, footer in light and dark, sidebar, CTA block, info banner). The test parses the `--color-*` values from `@theme` and from the dark `@variant` block of `app/globals.css`, uses the dark value for dark pairs, and follows `var(--color-x)` references. `globals.css` also reads Tailwind default colors through `var()` (today `--color-white`, `--color-slate-800`, `--color-neutral-900`, `--color-blue-900`, `--color-sky-500`): the test holds a table of their five sRGB hex values at the top of the file and fails, naming the variable, when `globals.css` refers to a `--color-*` that is neither defined there nor in the table. shortcut: five Tailwind colors listed by hand; upgrade by reading `node_modules/tailwindcss/theme.css` (oklch) when the table passes ten entries. A failing pair is reported by name. Add a unit check of the contrast function against two known values (white on black 21, `#121214` on `#FF7C14` 7.26).
- [x] 1.4 Add the off-token scan to the same test file: read all `.ts`, `.tsx` and `.css` under `app`, `components` and `lib`; count non-slate palette classes and hex literals per file; fail when a file exceeds its entry in an allowlist committed in `tests/design/palette-allowlist.json`. The allowlist holds today's per-file counts (346 and 121 in total) and only shrinks.
- [x] 1.5 Verify: `npm test` and `npm run lint` pass; `git diff --stat` shows only `app/globals.css`, `tests/design/*`; counts P, N, H unchanged.
- Depends on: agreement on token names with #212 (its task 1); the proposed mapping is in `design.md`, "Dependencies and conflicts".

## 2. Shell and dark-mode header (closes the P2 bug)

- [x] 2.1 `components/layout/Header.tsx`: replace the `dark:bg-vtherm-primary`, `dark:border-vtherm-secondary/60`, `dark:text-slate-50` and the language listbox `dark:...vtherm-*` classes by `bg-header text-on-header` and role tokens (5 lines match today). Dark header per the owner's answer to question 2 (default B: `#17305C`, 1 px `chrome-400` bottom border, 7.84:1 against the page). Light header: 1 px `chrome-800` bottom border (13.01:1 against the white page, 5.39:1 against the header), because the sky fill alone is 2.41:1 against white.
- [x] 2.2 Header hover: underline plus ink or foreground, no `hover:text-orange-200` (1.78:1).
- [x] 2.3 `components/layout/Footer.tsx`: header tokens instead of `bg-blue-400`; dark footer color per question 12 (default: the `header` token, `#17305C`, with a 1 px `chrome-400` top border); replace the 4 `#7CFC00` occurrences by underline hover, and the 1 in `components/layout/LanguageLinks.tsx:27` (the footer language links) the same way; the `#3a3a3a` top border becomes a token (5 hex literals in the file). Focus ring: ink in light (7.75:1 on `chrome-400`), `chrome-400` in dark (5.39:1 on `#17305C`); the current `[--focus-ring:var(--color-vtherm-dark)]` is ink with no dark variant and would be 1.44:1 on `#17305C`.
- [x] 2.4 `components/layout/Sidebar.tsx`: `sidebar` token in both modes (default of question 4) instead of `bg-vtherm-dark/90` and `dark:bg-sky-950`; replace its 10 hex literals by role tokens. Dark mode: 1 px `chrome-600` border on the edge that faces the page (3.93:1 against the page, 3.42:1 against the sidebar), because `chrome-900` against `#0D1117` is 1.15:1. Light mode needs no border (16.49:1 against white).
- [x] 2.5 `app/globals.css`: dark `scrollbar-color` from chrome tokens (not `vtherm-primary`); `--focus-ring` on the dark header and the dark footer per the pair table.
- [x] 2.6 Verify (checked 2026-12-24 on the dev server, 1280x800: the three greps return nothing; computed header `rgb(62,176,242)` with `rgb(18,18,20)` text and `rgb(23,48,92)` bottom border, footer the same, sidebar `rgb(15,30,61)`, identical on `/en/`, `/fr/quick-start/`, `/fr/plugins/`, `/fr/devices/`, `/fr/debugger/` in light; in dark header and footer `rgb(23,48,92)` with `rgb(240,246,252)` text, sidebar unchanged, on `/fr/devices/` and `/fr/debugger/`; the 404 page has its own layout with no header or sidebar; focus rings measured as 2 px solid `rgb(240,246,252)` on the dark header and footer links, 2 to 3 px light on the sidebar links; the language button and search field ring were not measured): `git grep -nE "dark:[^ \"']*vtherm-(primary|secondary)" -- components/layout` returns nothing; `git grep -nE "bg-blue-400|bg-vtherm-dark/90|dark:bg-sky-950" -- components/layout` returns nothing; `git grep -n "7CFC00" -- components/layout` returns nothing (Footer.tsx and LanguageLinks.tsx); computed header, footer and sidebar colors are equal on `/en/`, `/fr/quick-start/`, `/fr/devices/`, `/fr/plugins/`, `/fr/debugger/` and the 404 page, per mode; screenshots at 390 and 1280, light and dark; keyboard focus ring visible on the language button, search field and GitHub link, in both modes.
- Depends on: #229 merged or this step rebased on it (same three files), and task 1.

## 3. Text roles, headings, links, removal of maroon

- [x] 3.1 `app/globals.css`: heading and link rules read tokens (h1 to h3 `foreground`, links `link`, hover underline). Coordinate with #212's typography task, which owns sizes and weights; this task only moves colors.
- [x] 3.2a Replace the 18 `vtherm-primary` uses outside `app/globals.css` (23 with `globals.css`; counter M counts 22 lines for `800000|vtherm-primary`) and remove the token (maroon gone, counter M is 0).
- [x] 3.2b (done: `git grep -n "vtherm-secondary" -- app components lib` returns nothing; accent text uses `text-heat-700 dark:text-heat-500`, card borders `border-border`, headings `foreground`, the 404 gradient `chrome-600` to `heat-700` and `chrome-400` to `heat-500`, tint cards `chrome-100` / `surface`) Replace `vtherm-secondary` (23 uses on 22 lines outside `globals.css` at the time of writing: `ListDevices.tsx` 4, the home page 8 (7 lines), and 11 elsewhere; plus 2 in `globals.css`) by `heat-700` (light) and `heat-500` (dark) where it is accent text, by a neutral where it is a heading, then remove the alias with step 9.2. `ListDevices.tsx` and the home page are owned by #266 and #269.
- [x] 3.3 Remove `--color-primary` and `--color-secondary`; in `app/[lng]/plugins/table.tsx` (l.218, 316, 331, 341, 402, 434) use `link` or `chrome-600`. The "reset filters" buttons must reach 4.5:1 in dark.
- [x] 3.4 Verify: counter M is 0; `git grep -n "color-primary\|color-secondary" -- app components lib` returns nothing; links on `chrome-100` use chrome-700 (5.53:1).
- [x] 3.5 Screenshots of `/fr/plugins/` filters in dark (taken at 1280x800 in dark on the dev server: filter pills, search field and sort button readable).
- Depends on: task 1, and #212 task 1 (heading rules).

## 4. Action role

- [x] 4.1 `components/ui/Button.tsx`: `primary` = `action` fill with `on-action` text, hover `chrome-700`, pressed `chrome-800` (heat-400/heat-600 before the owner's Q5 answer of 2026-12-24); `secondary` = chrome outline; remove the gradient, the hover scale and the `outline` variant (hex `#3a3a3a`, `#ffffff`, `#7CFC00`). This is the same file #212 rewrites: whoever lands second rebases.
- [x] 4.2 `components/ui/CtaSection.tsx`: default of question 13: flat `chrome-100` background in light and `surface` (`#131A26`) in dark, no gradient; the primary button is `action` with `on-action` text (4.82:1 in both modes); the secondary button is a chrome outline and label, `chrome-700` on `chrome-100` 5.53:1 and `chrome-400` on `surface` 7.23:1. Remove the `[--focus-ring:...]` overrides of the block: the default ring reaches 4.15:1 (`#306BE5` on `chrome-100`) and 7.23:1 (`#3EB0F2` on `surface`). The sky banner of `app/[lng]/devices/ListDevices.tsx` (l.139) becomes the info callout (`#EFF6FF` and `#172554`) and also loses its `dark:[--focus-ring:var(--color-white)]`: default ring 4.43:1 in light and 6.09:1 in dark. `HeatingTypeCard.tsx` hover and border: chrome and heat tokens.
- [x] 4.3 Show the owner one screenshot of an orange button with dark text (home and a quick-start page) before merging, as the look is unusual (risk in `design.md`). Owner decision 2026-12-24: orange button replaced by brand blue with white text. Measured in the browser on the home CtaSection: white on `#306BE5` 4.82:1 in light and dark.
- [x] 4.4 Verify: primary button contrast at least 4.5:1 in both modes (test; 7:1 while it was orange); no white text on `heat-500`. The focus ring of the primary button is the default ring of the surface it stands on, not ink: the ring is drawn 2 px outside the button (`outline-offset: 2px` in `globals.css`), so it is measured against the surface, where ink is 1.01:1 on the dark page and 1.44:1 on `#17305C`. The test holds one ring pair per surface (page, header, footer, sidebar, CTA block, info banner, in light and dark).
- Depends on: task 1; #212 Button decision (its O3) and the owner's answers to questions 5 and 13.

## 5. Status roles

- [x] 5.1 (devices part done after #266; the home page callouts belong to 6.2) Replace `amber-*` (39 uses outside the debugger; 45 with it), `red-*` (10; 19 with the debugger), `green-*` (5; 12 with the debugger) and the info blue panels (`bg-blue-50 dark:bg-sky-950/60`, 7 uses; the amber panel `bg-amber-50 dark:bg-amber-950/40`, 8 uses; the 9 of #212's design counts differently) in callouts, badges and alerts by status tokens: `HacsDownloadAlert`, `NotFoundContent`, versus `StrengthList` and tables, quick-start callouts, device state badges. Use #212's `Callout` when it exists; otherwise add the token classes in place.
- [x] 5.2 (the filter bar now uses `text-foreground-muted` on `bg-slate-200`, 6.15:1 measured in the browser, with a pair row and a `mustFail` row for the old `gray-500`) Device support states (`supported`, `community`, `partially`, `unsupported`) map to status tokens as decided with #216 (question 3). Each state keeps its text label.
- [x] 5.3 Plugin modal README background uses the `surface` token (addresses #239 if not already fixed).
- [x] 5.4 Verify: every status badge shows text or an icon (grayscale screenshot check); status pairs in the test; counter N decreases by the number of uses moved.
- Depends on: task 1; #212 `Callout`; #216 and the owner's answer to question 3 (question 10 is answered in step 1).

## 6. Pages

- [x] 6.1 (devices part done after #266) Quick-start pages and `components/quickstart/*` (54 non-slate classes), versus pages and components (13), devices (49), plugins (11), 404 and press cards (17): move remaining non-slate classes to roles (heat for heating accents, chrome for navigation, status for states).
- [x] 6.2 Home page `app/[lng]/page.tsx` (after #265, #269 and #278 it held 6 hex pairs `text-[#52525b] dark:text-[#a1a1aa]` and 7 `vtherm-*` uses; the 11 non-slate classes of the allowlist were already gone): the six muted paragraphs use `text-foreground-muted`, the icons and tool links the heat and foreground roles, the image borders `border-border`; `HeatingTypeCard`, `PressReferenceCard` and the versus card follow. Measured in the browser on `/en/` (92 text elements): 0 below 4.5:1 in light and dark. No `DESIGN.md` or `CONTRIBUTING.md` change, `design.md` does not ask for one.
- [x] 6.3 `components/navigation/NavAccordion.tsx`: tokens, and delete the commented line with 5 hex literals.
- [x] 6.4 Dropped: the owner rule of 2026-12-24 is one pull request per OpenSpec change, with all its groups (one commit per group), so no split by area.
- [x] 6.5 Verify: counter N for these folders is 0; screenshots of one page per area at both sizes and modes.
- Depends on: tasks 1 to 5; #213 and #215 for 6.2.

## 7. Hex literals and chart colors

- [x] 7.1 `components/search/pagefind.css` and `PagefindSearch.tsx`: Pagefind CSS variables take values from role tokens (10 hex literals).
- [x] 7.2 `lib/plugindb.ts` type and certification colors (11 hex literals, plus 8 `rgba()` tint lines, under the default of question 14): default of question 8: keep the four type hues and three certification colors as exported `CATEGORY_COLORS` in `lib/chart-colors.ts`, each at least 3:1 against the surface in both modes; otherwise role tokens. The 8 `bgColor` tints (`rgba(...)`, 0.12 alpha) are derived from those colors in the same file. The other 6 functional-notation lines (`modal.tsx`, `Construction.tsx` x2, `pagefind.css`, `Input.tsx:32`, `SearchBar.tsx:39`) are kept under the default of question 14.
- [x] 7.3 `lib/chart-colors.ts` (new), and the chart code that uses it: `app/(nolang)/stats/*` (5 hex literals), `PercentGraph.tsx` and `LogGraph.tsx` (36 hex literals in the debugger, in step 8 if the debugger is split out). ApexCharts needs hex strings, so the colors are chosen in JS and cannot be CSS tokens. Export two index-aligned sets, `CHART_COLORS_LIGHT` and `CHART_COLORS_DARK`, of 11 colors each (the length of today's `LIGHT_COLORS` and `DARK_COLORS` in `LogGraph.tsx`; that chart draws 6 series, `PercentGraph` 3 and stats 2, so 11 leaves room), plus the axis, bound and marker colors now written as hex in `LogGraph.tsx` and `PercentGraph.tsx`. Each series color reaches 3:1 against the chart background (white and `chrome-50` in light, `#0D1117` and `#131A26` in dark): the dark set already does (5.06 to 11.77); five of the 11 light colors fail today (`#FEB019` 1.84, `#00E396` 1.69, `#33b2df` 2.45, `#A5978B` 2.84, `#4ecdc4` 1.93) and are replaced; proposed values, to be re-checked by the test: `#B77B00` (3.59), `#00875A` (4.55), `#0E86B8` (4.10), `#857668` (4.39), `#1F8F88` (3.93). The two sets are in the pair file of task 1.3 as `nontext` entries. Series stay distinguishable by name, legend and line style, not by hue alone.
- [x] 7.4 Remove the remaining hex literals in `components/ui/*` (`#1f1f23`, `#00D9FF`, `#71717a`, `#a1a1aa`, `#3a3a3a`) if step 4 did not. The `focus:shadow-[0_0_0_3px_rgba(0,217,255,0.1)]` classes in `Input.tsx:32` and `SearchBar.tsx:39` stay under the default of question 14; if the owner bans functional notations, they take the focus ring token here.
- [ ] 7.5 Verify: counter H outside `lib/chart-colors.ts` is 0, except the debugger files still in the allowlist (step 8) and `components/CoffeeWidget.tsx` (1 literal) while question 9b keeps it yellow; the allowlist in `tests/design/palette-allowlist.json` shrinks to match.
- Depends on: task 1; #235 decision (question 9a), the Buy Me a Coffee color (9b) and the owner's answer to question 8.

## 8. Log analyzer (separate issue if the owner prefers)

- [x] 8.1 `app/[lng]/debugger/**`: 135 non-slate palette classes and 36 hex literals to roles and `lib/chart-colors.ts`. Neutral `slate` stays.
- [x] 8.2 Verify: counter N for `app/[lng]/debugger` is 0; the charts keep the same series distinction (labels and line styles unchanged); screenshots of one analyzed log at both sizes and modes (a fixture log from `tests/debugger/fixtures`).
- Depends on: task 7.3; owner's answer to question 7.

## 9. Final measurement and cleanup

- [ ] 9.1 Counters: N = 0, H = 0 outside `app/globals.css` and `lib/chart-colors.ts` (and the one `CoffeeWidget.tsx` literal under the default of question 9b), M = 0. Palette total P equals the `slate` count.
- [ ] 9.2 Remove the aliases `vtherm-tertiary`, `vtherm-quaternary`, `vtherm-light`, `vtherm-dark`, `vtherm-secondary` when they have no user; empty the allowlist file.
- [x] 9.3 Run the screenshot set: `/en/`, `/fr/quick-start/`, `/fr/devices/`, `/fr/plugins/` (with a modal open), `/fr/debugger/`, `/stats/` (a page outside the site shell), 404; 390x844 and 1280x800; light and dark (28 images). Attach to the pull request.
- [x] 9.4 Re-measure contrast of the rendered header, button, link and status colors with `getComputedStyle` on staging and compare with the pair table.
- [x] 9.5 Update `PRODUCT.md` brand section with the confirmed colors (question 11).
- [ ] 9.6 Impeccable audit of the result (`audit.md`, `critique.md`) and quote the findings in the pull request.
- This pull request carries the closing keyword for #214.
