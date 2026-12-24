## Context

Stack: statically exported Next.js (App Router), Tailwind CSS v4 with the `@theme` block in `app/globals.css`, i18next with three languages. Tests: Vitest, `environment: 'node'`, files in `tests/**/*.test.ts` (no DOM, no browser test tool in `package.json`). `PRODUCT.md` gives the brand and users; several of its statements are tagged "(assumed: to confirm)" and "Visual identity is not recorded here" (no `DESIGN.md`). The decisions below that depend on those assumptions are flagged as open questions.

Cascade fact that drives the design: Tailwind v4 puts utilities in a later layer than `@layer components`. The `h1`, `h2`, `h3` rules in `globals.css` therefore lose to any `text-*`, `font-*` or color class on the element, which is why per-page overrides win today.

Mode (Impeccable): the site is mostly **Read** (docs, quick-start, comparisons) and **Operate** (device list, plugins, log analyzer, stats). Only the home page and the end-of-page call to action are **Persuade**. For Read and Operate the skill asks for stability, scanability and a fixed role scale ("a single well-tuned family and fixed role scale are often right", `reference/typeset.md`), and for color that encodes action, status and wayfinding, not decoration (`reference/colorize.md`). That supports one scale with no per-page tiers.

## Goals / Non-Goals

**Goals**

- G1. `h1`, `h2`, `h3` look the same on every page in the site shell, defined once.
- G2. One primary and one secondary button style, in one component, correct HTML (a real `<button>` or a real link).
- G3. One callout component with two tones and a fixed set of sizes.
- G4. `/stats/` is reachable through, and rendered in, the site shell, with tables styled like the rest.
- G5. The rules are checked by a test that fails when a page re-introduces an override.
- G6. Every step is a small pull request that can be reviewed and reverted alone.

**Non-Goals**

- N1. No new palette. Colors come from tokens; the values are decided in #214 (see Dependencies).
- N2. No font choice. Tracked in #233. The scale must work with the current system font stack and with a later font.
- N3. No layout or content change of the home page, quick-start or devices page (#215, #216).
- N4. No restyle of third-party markdown (`.markdown-body` from github-markdown-css in docs, device README and plugin modal). Question O7.
- N5. No restyle of small controls that are not calls to action: segmented toggles, filter chips, menu items, icon buttons, the search field, badges.
- N6. No new dependency, no browser test runner, no change of the translations beyond `/stats/` (task 7).
- N7. No implementation in this pull request.

## Options and Decisions

### D1. Type scale

Today's most common values: h1 `text-4xl md:text-5xl` (9 pages through `PageHeader`), h2 `text-3xl` (38 of 53), h3 `text-xl` (7 of 16).

A second fact shapes the scale: 20 headings are small on purpose (14 to 18 px): 11 `h2` and 9 `h3`. They are card, panel and note titles, not section titles. The 9 `h3`: 6 at `text-sm`/`text-base` (debugger `ConfigPanel:167`, `DropZone:71,76,93`, plugin `card:43`, `modal:288`) and 3 at `text-lg` (`ListDevices:37`, `TutorialSteps:19`, `StrengthList:18`). The 11 `h2`: 7 at `text-lg` (debugger `ConfigPanel:57,100`, plugin `modal:203`, the 4 quick-start `aside` titles) and 4 at `text-base` (debugger `FeatureTimeline:115`, `LogGraph:169`, `LogViewer:255`, `PercentGraph:99`). A rule of "no size on headings" with "heading level unchanged" would raise all 20 to 20-24 px, which is not what any owner decision (O1 to O11) asked for. D1 therefore adds a small-heading role; the decision is O12.

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | Keep the majority sizes, one weight, neutral color. h1 `text-4xl md:text-5xl`, h2 `text-2xl md:text-3xl`, h3 `text-xl`, plus a small-heading role `heading-sm` (`text-base`, 16 px), all `font-semibold`, color `foreground`. No `h4` (no use today). Lead paragraph `text-lg` (18 px, regular weight, no `md:` step), body 16 px, small `text-sm`. | Fewest visual diffs on the pages that already use `PageHeader`. Light weight (home, quick-start) becomes semibold: the home page loses its thin look. Accent colors disappear from headings. |
| B | As A but `font-light` for h1 as on home and `PageHeader`. | Keeps the "thin" home look the critique listed as one of the four treatments. Light weights render unevenly on system fonts and drop contrast on small screens; depends on the font decision (#233). |
| C | Fluid scale with `clamp()` and a modular ratio. | One more thing to tune; no evidence the site needs it for Read/Operate pages. |

Decision: A as the proposed default. The scale has the fewest roles that still separate jobs (`reference/typeset.md` of the Impeccable skill: "fewest roles … combine size, weight, space"; its hierarchy check asks whether adjacent sizes are too close). Two choices come from that check:

- `h4` is dropped. It had no use, and 18 px was too close to h3 (20 px). It can be added when a page needs a fourth level.
- The lead no longer grows to 20 px at `md`, because that equalled `h3` (20 px). With the lead fixed at 18 px (regular) and `h3` at 20 px (semibold), the two still differ by only 2 px and by weight. The steps 16 / 18 / 20 / 24 are small; the weight and the position (a heading is followed by text) carry the rest. If the owner finds this too close, raise `h3` to 22 px with a custom `--text-h3` token (question O12).

Heading color is `foreground` (not orange, red or navy) because accent colors on headings are the visible part of the inconsistency, and the plugins orange (`orange-500`, 2.8:1) fails contrast. #214 may later move the heading color by changing one token. Open questions O1 (weights, sizes) and O2 (color, home hero).

Implementation shape: element selectors `h1`..`h3` and one class `.heading-sm` in `@layer base` (or kept in `@layer components`) reading semantic tokens in `@theme` (`--text-h1`, ... or plain Tailwind size classes via `@apply`). Spacing (`py-4`) stays in the global rule; a component that needs a tighter heading wraps it or sets spacing on the parent, never size, weight or color. The only allowed per-element classes on a heading are `heading-sm` (the one size-carrying class), spacing (`m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ml-*`, `mr-*`, `p-*`, `px-*`, `py-*`; 23 headings use `py-0` today), `sr-only`, `flex`/`items-*`/`gap-*` (icon layout), `truncate`/`line-clamp-*`, `text-center`, `scroll-mt-*`, `id` and `data-*`. `leading-*`, `tracking-*` and every `text-*` size or color are not allowed: line height belongs to the role. The 20 small headings take `heading-sm`; the 4 quick-start `aside` titles also lose `leading-7`.

### D2. Button

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | Repair `components/ui/Button.tsx`: polymorphic. With `href`, it renders the locale-aware link (`LinkLocale`) styled as a button; without it, a `<button type="button">`. Variants `primary` and `secondary` only (remove `outline`, no caller, hex colors). Sizes `sm`, `md`, `lg`. Colors from tokens. Visible focus ring, 44 px minimum height on coarse pointers (`pointer-coarse:`, same rule as #229 and #250). | Keeps the 15 existing call sites with small edits (drop the wrapping link). One place to restyle. Breaks the current `<Button><a>` and `<a><Button>` nesting, which is the intent. |
| B | CSS classes `.btn`, `.btn-primary` in `globals.css`, no component. | Works for `<a>` and `<button>` without a component, but loses typed props and locale-aware links; the repo already has a component. |
| C | A UI library (Headless UI is already a dependency, but ships no styled button). | No gain for one style; adds API surface. |

Decision: A. Questions O3 (primary color: blue, orange, or the current gradient) and O4 (pill or rounded-lg corners; the debugger and `ListDevices` use `rounded-lg` for fields).

Primary style today: gradient `vtherm-tertiary/80` to `vtherm-secondary/80` (`dark:to-vtherm-primary`), white text, `hover:scale-105`. `hover:scale-105` moves the layout under the pointer; the proposed default drops it (reduced motion was handled in #230).

**Contrast today (computed from the token hex values, not measured in a browser).** 12 of the 15 buttons sit on the `CtaSection` gradient (`blue-300` `#93C5FD` to `sky-200` `#BAE6FD` in light; `#306BE5` to `#3EB0F2` at 80 % in dark), 2 on the 404 page (`blue-50` to white) and 1 on the `sky-100` banner of `ListDevices`. WCAG 1.4.3 needs 4.5:1 for these labels (18 px, regular or medium weight, so not large text).

| Case | Ratio | Result |
|---|---|---|
| Primary, white on `tertiary/80`, blue end, on `blue-300` / `sky-200` / white | 3.9 / 3.6 / 3.4 | fails |
| Primary, white on `secondary/80`, orange end, on `blue-300` / `sky-200` / white | 4.5 / 4.1 / 3.7 | passes only on `blue-300` |
| Primary, the same colors opaque (tertiary, secondary) | 4.8 / 5.3 | passes |
| Secondary, label and border `#306BE5` on `blue-300` / `sky-200` / `sky-100` / `blue-50` | 2.7 / 3.6 / 4.2 / 4.4 | fails everywhere but white |
| Secondary, dark, label `#E67249` on the CTA gradient (left / right end) | 1.6 / 1.2 | fails badly |
| Primary, dark, white on `tertiary/80` (left / right end of the CTA) | 4.8 / 4.6 | passes |

So the primary gradient and the secondary variant both fail AA today on the block where they are used most. The 80 % opacity is the cause for the primary; the CTA background is the cause for the secondary. Flat opaque tokens (O3) fix the primary (4.8 to 5.3:1); the secondary needs a darker label or a different CTA background, and the CTA background belongs to #214 and #215 (the home CTA is removed by #240; quick-start and versus keep it). Acceptance therefore measures buttons on the real `CtaSection` background, in both modes (buttons spec, "Contrast on the CTA block").

Debugger `DropZone` primary button migrates to `Button` (it is a call to action). The debugger toolbar toggles do not (N5).

### D3. Callout

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | `components/ui/Callout.tsx`: `tone="info" or "warning"`, `size="note"`, `"section"` or `"compact"`. A `note` is `rounded-xl p-5` with an icon and short text; a `section` is `rounded-2xl p-6 md:p-8` and takes headings and lists (the amber "Sections obligatoires" and "quirks" blocks, the blue Dashboard block); a `compact` is `rounded-lg p-3 text-sm` for the five debugger notes. Colors are tokens (`--color-callout-info-*`, `--color-callout-warning-*`). `role="alert"` stays only where it is used today (`HacsDownloadAlert`). | Two tones cover every current use: warning takes the 8 amber panels and the 3 orange debugger notes, info takes the 7 blue panels, the 2 debugger blue notes and the sky banner of `ListDevices`. Three sizes instead of two because the debugger notes fit neither `note` nor `section` (O13). The light blue of the `CtaSection` gradient stays a call-to-action block, not a callout (D4). |
| B | Three tones, adding "tip" or "success". | No current use; YAGNI. |
| C | Keep markup per page, only unify the class strings in a shared constant. | Cheaper, but a constant cannot enforce structure or accessibility (icon `aria-hidden`, heading level), and duplicates remain. |

**Inventory (counted with `git grep` on `c2e2962`, 21 variants in 13 files).**

| Variant | Classes | Count | Files | Becomes |
|---|---|---|---|---|
| Amber note | `flex gap-4 p-5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border-amber-200` | 6 | `quick-start/{heat-pump,pellet-stove,pilot-wire}/page.tsx:112/114/112`, `trv/page.tsx:127`, `HacsDownloadAlert.tsx:15`, `MandatorySections.tsx:36` | warning, `note` |
| Amber section | same colors, `rounded-2xl p-6 md:p-8` | 2 | `trv/page.tsx:105`, `MandatorySections.tsx:13` | warning, `section` |
| Blue note | `aside … p-5 rounded-xl bg-blue-50 dark:bg-sky-950/60` | 4 | 4 quick-start pages, line 89-91 | info, `note` |
| Blue section | `rounded-2xl p-6 md:p-8 (md:p-10) bg-blue-50 dark:bg-sky-950/60` | 3 | `page.tsx:133`, `NotFoundContent.tsx:79`, `DashboardSection.tsx:15` | info, `section` |
| Blue debugger note | `p-3 rounded-lg border text-sm border-blue-200 bg-blue-50 dark:bg-blue-950/40` | 2 | `ConfigPanel.tsx:126`, `ThermostatSummary.tsx:25` | info, `compact` (O13) |
| Orange debugger note | `p-3 rounded-lg border text-sm border-orange-300 bg-orange-50 dark:bg-orange-950/40` | 3 | `ConfigPanel.tsx:133`, `ParsingProgress.tsx:60`, `ThermostatSummary.tsx:95` | warning, `compact` (O13) |
| Sky banner | `bg-sky-100 dark:bg-vtherm-tertiary … rounded-2xl px-6 py-3`, with a button | 1 | `ListDevices.tsx:139` | info, after #216 rewrites that file |

Not callouts: `bg-amber-500` at `LogViewer.tsx:21` (a log-level dot, the 9th match of the first version of this spec's grep), the orange tag at `ConfigPanel:103` and the diff row at `ConfigPanel:177`, the blue badges, `DropZone.tsx:38` (drag state), `state-color.css`, `CtaSection`.

Decision: A. Open question O5: should "info" keep a blue tint, or become neutral (the tinted panels are also the subject of #215, which wants fewer of them)? This change fixes the component, not how many panels a page has.

### D4. CTA block

`CtaSection` (gradient blue-300 to sky-200) is used on home, quick-start and versus pages. It is a Persuade-mode element, not a callout. Proposed: keep the component, move its colors to tokens, let its buttons use `Button`, and drop the size, weight and color classes of its `h2` (`text-3xl md:text-4xl font-normal text-blue-700`, task 2.2), so the title follows the h2 scale (24/30 px, semibold, `foreground`; it is 30/36 px today). That makes the title one step smaller on the closing block; whether the CTA title keeps a larger size is part of O2. Contrast of the new title on the gradient: `foreground` is 8.1:1 on `blue-300` and 11.0:1 on `sky-200` in light, 4.4:1 and 3.2:1 at the two ends in dark (large text, 3:1 needed). Its buttons fail AA today (D2), so the restyle of the block, not only of the buttons, belongs to #214/#215: #240 removes the home CTA, and the 7 quick-start and versus CTAs stay.

### D5. /stats/ inside the site shell

Finding that changes the plan: `Header` and `Sidebar` call `useT()`, which throws `useT is only available inside /app/[lng]` when the route has no `lng` param (`app/i18n/client.ts:13`). `app/(nolang)/stats` has none, so the shell cannot simply be reused there. `LanguageLinks` and the Header language switch also read the `/<lng>` path prefix, and `PagefindSearch` reads `params.lng`.

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | Move the page to `app/[lng]/stats/`, so `/fr/stats/`, `/en/stats/`, `/de/stats/` use `app/[lng]/layout.tsx` unchanged. Keep `/stats/` as a page that redirects to the detected language. It is a server `page.tsx` that exports the `noindex` metadata and renders a small client child for the redirect (a `'use client'` page cannot export `metadata`; `app/(nolang)/page.tsx` has no `noindex` today). Like the root page, it also shows visible links to `/fr/stats/`, `/en/stats/` and `/de/stats/`, so crawlers and visitors without JavaScript get a working page: `public/llms.txt:75` links `/stats/`, and a client-only redirect does nothing for them. | No change to shared i18n code, sidebar, header and footer work as is, sitemap and language links behave. URL changes; the old URL still works. The page text is French only today: ship it first under the three prefixes with the French text in a `lang="fr"` block, translate later (task 7). |
| B | Keep `/stats/`, change `useT` to accept an explicit `lng` (context provider), extract the shell to a shared component used by both layouts. | URL kept. Touches the hook used by every page, the highest-risk shared change in this spec; language switch and search still need special cases. |
| C | Keep `/stats/` standalone; copy header and footer style only. | Does not meet "rendered inside the site shell". |

Decision: A. Open question O6: is `/stats/` linked from outside the site (README of the integration, forum posts)? The redirect covers it either way; if the owner wants the URL to stay the canonical one, B is needed.

The page also keeps the paths that other things depend on: the client fetches `/stats/ha_stats.json` (200 on staging and production, 781 KB; no file, script or workflow in this repository produces it, so it is served by the host) and the SWR fallback uses the same key. The `/stats/` directory therefore stays, and the key is not renamed.

Stats content changes (all options): replace `<table border={1} className="border">` with the table style already used by `components/versus/ComparisonTable.tsx` (rounded border, header tint, `px-4 py-3`, `scope="col"`), numbers right-aligned; the two ApexCharts keep their options but use tokens/colors consistent with the palette (they now pass hard-coded colors: `lightblue`, `green`, `#059669`, `#9CA3AF`). The error message uses a `Callout` (`warning`) instead of `text-red-600`.

### D6. Guard

`tests/design/visual-system.test.ts` (Vitest, node): read all `*.tsx` under `app/` and `components/` as whole files (a tag can span lines: 14 of the 15 button wrappers do) and fail on (a) `<h1`..`<h4` with a forbidden size, weight, color or line-height utility, in either quote style, including `text-white` and `text-transparent`, (b) any callout palette combination of the inventory in D3 outside `Callout.tsx`, (c) `<Button>` inside a link or a link inside `<Button>`, (d) a `<div>` root in `Button.tsx`. The test starts with an allow-list of the files still to migrate; it shrinks with each task and is empty at the end (task 2.4). A text scan is chosen over a DOM test because the repo has no DOM test environment and adds no dependency. Computed-style checks are done by hand per PR (see tasks.md) and attached to the PR.

## Impacted files

Line numbers refer to `latest` at `c2e2962` (after #227, #228, #230, #234 and #236).

| Area | Files |
|---|---|
| Tokens and global rules | `app/globals.css` (`@theme` at lines 5-18, `@layer components` h1/h2/h3 at lines 121-135) |
| Heading overrides | h1: `components/ui/PageHeader.tsx:16`, `components/NotFoundContent.tsx:64`, `app/[lng]/page.tsx:111`, `app/[lng]/plugins/table.tsx:198`, `app/[lng]/debugger/debugger.tsx:132`, `app/(nolang)/page.tsx:24` (`text-3xl`), `app/[lng]/devices/Construction.tsx:39` (`text-7xl font-black`, gradient text; the file is imported nowhere, #233: delete it); the stats h1 (`statsPageDetails.tsx:125`) has no class. h2: `components/ui/CtaSection.tsx:7` and the rest of the 51 overrides. In all 74 headings (7 h1, 51 h2, 16 h3) in 30 files: list them with the command of verification step 2 |
| Button | `components/ui/Button.tsx`; callers: `app/[lng]/page.tsx`, `app/[lng]/quick-start/{heat-pump,trv,pellet-stove,pilot-wire}/page.tsx`, `app/[lng]/versus/{better-thermostat,generic-thermostat,smart-autotune-thermostat}/page.tsx`, `app/[lng]/devices/ListDevices.tsx:144`, `components/NotFoundContent.tsx:68,71`, `app/[lng]/debugger/components/DropZone.tsx:58` |
| Callout | new `components/ui/Callout.tsx`; the 21 variants of the inventory in D3: `components/HacsDownloadAlert.tsx`, `components/quickstart/{MandatorySections,DashboardSection}.tsx`, quick-start pages (`aside` at line 89, notes at 112/127), `app/[lng]/quick-start/trv/page.tsx:105`, `app/[lng]/page.tsx:133`, `components/NotFoundContent.tsx:79`, `app/[lng]/debugger/components/{ConfigPanel,ParsingProgress,ThermostatSummary}.tsx`, `app/[lng]/devices/ListDevices.tsx:139` |
| Stats | `app/(nolang)/stats/{page,statsPageDetails}.tsx` moved to `app/[lng]/stats/`; new `app/(nolang)/stats/page.tsx` (server page, `noindex`, visible links, client redirect child); `public/llms.txt:75` keeps linking `/stats/`; `app/sitemap.ts` unchanged (the page is `noindex`); translations only in task 7 |
| Guard and docs | new `tests/design/visual-system.test.ts`; `CONTRIBUTING.md` (short "Visual system" section) |

## Dependencies and conflicts

State checked with `gh` on 2026-12-23 against `latest` at `c2e2962`. `latest` has since moved (now at `396bdfd`, with `openspec/` from #243); the counts were not redone for files untouched by later merges.

Related issues:

| Issue | State | Relation |
|---|---|---|
| #213 home first viewport (spec PR #237, open draft) | open | Same files as the home h1 and the home buttons (`app/[lng]/page.tsx`). Its own spec asks to coordinate with this one: the home h1 size is O2 here, and the hero uses the shared `Button`. Its proof line may link to `/stats/`; that link needs task 5 (the page inside the shell), and until then `/stats/` is French only and outside the shell. Whoever lands second rebases. |
| #214 palette, dark-mode header (spec PR #241, open draft) | open | Owns color values. This change adds token names and uses them; it must not choose new hues. Land task 1 (tokens, current values) first, then #214 changes values in one place. #214 also touches the `primary`/`secondary` swap in `globals.css` that heading and button colors read: do not merge both without a rebase. The CTA background and the secondary button contrast (D2) depend on it. |
| #215 home and quick-start panels (spec PR #240, open draft) | open | Decides how many tinted panels a page has and removes the home CTA. The callout migration (task 4) edits the same blocks in `app/[lng]/page.tsx` and quick-start pages. Run #215 first, or migrate only what remains. Tasks 1, 2, 3 and 5 do not touch what #215 removes, except the 2 home buttons of task 3.2 (page.tsx:263,269), which sit in the home CTA: skip them if #215 has removed it. |
| #216 devices page | open | Rewrites `ListDevices.tsx`. The Button migration there is one line (`:144`) and the sky banner (`:139`) is a callout candidate: do both after #216, or in the same PR. |
| #217 tokens, focus, `--color-foreground` | closed | Merged through PR #234 (15:58 UTC). `--color-foreground` and `--focus-ring` exist on `latest`: the heading rules can use them now. |
| #233 brand font | open | Only changes the family; the scale works with any family. Its `Construction.tsx` finding is handled here (dead file, task 2.2). If a font is chosen after the scale, re-check line wrapping in German. |
| #235 hard-coded colors and 12 px text | open | Overlaps "tokens only" (task 1, the hex colors in `Button.tsx`, `ui/*`, `layout/*`) and the `text-xs` allow-list of the typography spec (44 matches in 13 files; 37 of them in the debugger). Land it first, or do the Button hex part here and the rest there; the allow-list is then reviewed against #235's decisions on which 12 px text is body text. |
| #204-#211 accessibility | open: #207 (PR #229) | Merged except #207. The new Button keeps their targets (44 px on coarse pointers). |

Open pull requests and the files they touch:

| PR | State | Files | Overlap with this change |
|---|---|---|---|
| #229 touch targets (#207) | draft, clean | `ListDevices.tsx`, `plugins/table.tsx`, `Footer.tsx`, `Header.tsx`, `LanguageLinks.tsx`, `Sidebar.tsx`, `PagefindSearch.tsx`, `pagefind.css`, `Breadcrumbs.tsx` | `ListDevices.tsx` (Button line 144, the `-mx-6` hack), `plugins/table.tsx` (h1 line 198). Task 3.2 and the plugins part of task 2.4 rebase on it. It is the only open code PR. |
| #237 home first viewport (#213) | draft, spec only | `openspec/changes/home-first-viewport/*` | No file overlap now; code overlap later (see #213). |
| #240 home panels (#215) | draft, spec only | `openspec/changes/home-reduce-panels/*` | No file overlap now; decides the blocks of task 4. |
| #241 palette (#214) | draft, spec only | `openspec/changes/palette-logic/*` | No file overlap now; decides the colors behind tasks 1 and 4. |
| #243 `openspec init` (branch `feat/242-openspec-init`) | merged | `openspec/config.yaml`, `openspec/specs/`, `.agents/skills/*`, `.kiro/skills/*` | Created the `openspec/` folder this change lives in (task 8.2); it is on `latest`. |

Merged into `latest` since the first version of this spec (so they are the base, not conflicts): #227 (form labels), #228 (coffee widget), #230 (reduced motion, thin accent borders), #234 (focus and selection colors, `--color-foreground` rename: `CtaSection.tsx`, `ListDevices.tsx`, `Construction.tsx`, `Header`, `Footer`, `Sidebar`, `globals.css`) and #236 (placeholder contrast, small text: `plugins/card.tsx`, `plugins/table.tsx`, `Footer`, `pagefind.css`, `SearchBar.tsx`).

Order of the work (each step is independent of the open questions listed after it, so none waits for #214, #215 or #216 unless named):

1. Tokens (task 1), then the Button (task 3). No block that #215 removes, except the 2 home CTA buttons of task 3.2 (skipped if #215 already removed them), and no file that #216 rewrites, except one line in `ListDevices.tsx`.
2. `/stats/` in the shell (task 5). New files; no overlap with an open code PR.
3. Headings (task 2), in the order shared components, pages, then plugins after #229.
4. Callouts (task 4), after #215 (and #216 for the sky banner).

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Visible change on every page. | Small PRs in the order of tasks.md; before/after screenshots at 390 and 1280 px, light and dark, in each PR. |
| German strings are longer; larger or heavier headings may wrap. | Check `/de/` pages in the screenshots; the scale keeps `md:` steps. |
| Merge conflicts with #229 (the only open code PR) and, later, with #213, #214, #215, #216 and #235. | Order above: tasks that touch no overlapping file go first; rebase on #229 for `ListDevices.tsx` and `plugins/table.tsx` (O8). |
| `Button` rendering `<button>` or link changes keyboard behavior and nested markup. | Callers drop the wrapping link in the same PR; guard test (c); keyboard check in the PR. |
| `/stats/` moved: existing links break, and crawlers do not run the client redirect. | `/stats/` stays as a server page with `noindex` and visible links to the three language versions (D5), so `public/llms.txt:75` and other links still land on a usable page; O6. |
| `/[lng]/stats/` triples the build-time work: the page fetches the Home Assistant analytics (2 files) and the GitHub releases, assets, stars and downloads once per language instead of once. The build is slower and may meet GitHub API rate limits. | Fetch once in a shared module with a cache for the build (the repo already has `lib/github.ts`), or render the data once and pass it to the three pages. Measure the build time before and after in task 5.4. |
| `/stats/ha_stats.json` is fetched in the browser and nothing in this repository produces it (it is served by the host: 200 on staging and production). Moving the page must not break it. | Keep the `/stats/` directory and the SWR key; do not rename the path. Check that the file still loads from `/fr/stats/` (task 5.4). If the host serves it from a rule tied to `/stats/`, ask the owner (O6). |
| Header and Sidebar behavior on a new route (language switch, search, `usePathname`). | `/[lng]/stats/` is a normal `[lng]` route; check language switch and search on it. |
| Contrast regressions when colors move to `foreground`. | `foreground` (slate-800, 14.6:1 on white; `#f0f6fc` on `#0d1117` in dark, 17.4:1) passes AA for every heading; it is lower than the home h1 today (18.7:1) but higher than plugins orange (2.8:1). Measure in the browser in the PR. |
| Text-scan guard gives false positives or negatives. | The test reads whole files (tags span lines); the `grep` examples of the verification plan were run on `c2e2962` and return the numbers stated there. Keep the allow-list in the test file with a reason per entry; computed-style check stays manual. |
| The small-heading role and the compact callout are decisions not in O1 to O11. | They are open questions O12 and O13 with a default; without an answer the tasks 2 and 4 use the defaults. |
| White-on-gradient buttons fail AA today (D2). | The Button task (3.1) measures the contrast on the CTA background; the CTA background itself is decided in #214/#215. |
| The assumed items in `PRODUCT.md` (users, accessibility target WCAG 2.1 AA) are not confirmed. | Acceptance uses WCAG 2.1 AA as the working assumption for contrast; target size is a project rule (44 px on coarse pointers, from #229 and #250) plus WCAG 2.2 SC 2.5.8 (24 px, AA); O9. |

## Verification plan (applies to every code PR)

1. Automated: `npm run lint`, `npm run test` (includes the new guard), `npm run build` in CI.
2. Source checks. `git grep` works line by line and misses tags that span lines (14 of the 15 button wrappers do), so the checks that cross lines use GNU `grep -Pz` on the file list. Numbers are the ones returned on `latest` at `c2e2962`; after each task the matching command returns nothing, except in `components/ui/Callout.tsx` for the callout command.
   - Headings (task 2 done: no match). 74 matches (7 h1, 51 h2, 16 h3) in 30 files today. Both quote styles, any `text-*` size or color including `text-white` and `text-transparent`, any `font-*` weight, `leading-*`:
     `git ls-files -z -- app components | xargs -0 grep -Pzo '<h[1-4]\b[^>]*?(?<![\w-])(?:[a-z-]+:)*(?:text-(?:xs|sm|base|lg|xl|\dxl|white|black|transparent|\[[^\]]+\]|[a-z]+-[a-z0-9/]+)|font-(?:thin|light|normal|medium|semibold|bold|black)|leading-[\w.\[\]-]+)(?![\w-])'`
     (`text-center`, `truncate`, `heading-sm` and spacing do not match.) Count the matches with `| tr -cd '\0' | wc -c`.
   - Callouts (task 4 done: only `Callout.tsx`). 21 matches in 13 files today: 8 amber, 7 large blue, 2 debugger blue, 3 debugger orange, 1 sky banner. These are single-line class strings, so `git grep` is enough:
     `git grep -nE 'bg-amber-50\b|bg-blue-50 dark:bg-sky-950|border-blue-200 bg-blue-50|border-orange-300 bg-orange-50|bg-sky-100 dark:bg-vtherm-tertiary' -- app components`
     (the old `bg-amber-500` match at `LogViewer.tsx:21` is a log-level dot and no longer matches; plain `bg-orange-50` and `bg-blue-50` also tint badges and diff rows, so the pattern uses the whole class string).
   - Buttons (task 3 done: no match). 15 matches in 10 files today (14 wrappers and `ListDevices.tsx:144`):
     `git ls-files -z -- app components | xargs -0 grep -Pzo '<Button\b[^>]*>\s*<a\b|<a\b[^>]*>\s*<Button\b|<(?:Link|LinkLocale)\b[^>]*>\s*<Button\b'`
     The first version of this check (`git grep -E`, one line at a time) returned 1 match, so it passed by accident.
3. Computed styles, by hand in a browser (devtools or the Impeccable `shot` tool), recorded in the PR:
   - `/en/`, `/fr/quick-start/`, `/fr/versus/`, `/fr/plugins/`, `/fr/debugger/`, `/fr/devices/`, `/fr/stats/`, the 404 page, light and dark: `getComputedStyle(h1)` font-size, font-weight, color equal across pages; same for the first h2 and h3.
   - Screenshots at 390 px and 1280 px width, light and dark, before and after.
4. Keyboard: Tab reaches every `Button` and `Callout` link, focus ring visible, Enter on a link-button navigates.

## Open Questions

Decisions for the owner. Each has a proposed default so work can start; none is applied without an answer.

- **O1. Type scale.** Confirm sizes (h1 36/48 px, h2 24/30 px, h3 20 px, body 16 px) and one heading weight (semibold). Alternative: light h1 as on the home page (option B).
- **O2. Heading color and home hero.** Neutral `foreground` for all headings (default), or one brand accent for h1 only? Does the home h1 keep a larger hero size (`text-5xl md:text-6xl`) as the single documented exception, or use the standard h1? Does the `CtaSection` title (30/36 px today) keep a larger size than the standard h2 (24/30 px)? Default: the CTA title follows h2, the home h1 follows h1 (#237 asks the same question for the hero height).
- **O3. Primary button color.** Blue (`vtherm-tertiary`), orange (`vtherm-secondary`, matches #214's "warm orange for actions") or the current blue-to-orange gradient. Default: a flat color, no gradient and no hover scale; the hue follows the answer to #214.
- **O4. Button shape.** Pill (current `Button`) or `rounded-lg` (debugger, device filters, search). Default: keep the pill for calls to action.
- **O5. Callout colors.** Keep a blue "info" tint and an amber "warning" tint (default), or neutral info and amber warning only. Related to #214 and #215.
- **O6. /stats/ URL.** Move to `/[lng]/stats/` with a redirect from `/stats/` (default, option A), or keep `/stats/` canonical (option B, changes `useT`). Is the URL used outside the site?
- **O7. Docs markdown.** Leave `.markdown-body` headings (GitHub style from a CDN) as they are (default), or restyle them to the site scale in a later change?
- **O8. Ordering.** #234 and #236 are merged; #229 is the only open code PR. Default: start now in the order tokens, `Button`, `/stats/`, headings, then callouts after #215 (see Dependencies); rebase the two files #229 touches (`ListDevices.tsx`, `plugins/table.tsx`) when it merges. Alternative: wait for #214, #215, #216 and #235 before any code PR (slower, and tasks 1, 2, 3 and 5 do not conflict with them).
- **O9. Accessibility target.** Confirm WCAG 2.1 AA as the bar for contrast (`PRODUCT.md` marks it as assumed). Target size is not a WCAG 2.1 AA rule: 44 px on coarse pointers is the project rule from #229 and #250 (it is also WCAG 2.5.5, level AAA), and 24 px otherwise is WCAG 2.2 SC 2.5.8 (AA). Default: keep both; say if the owner wants 2.2 AA as the stated target.
- **O10. Stats translation.** Translate `/stats/` into English and German (task 7), or keep French only. Product principle 3 says the three languages are equals.
- **O11. Browser tests.** Computed styles are checked by hand. Adding a browser test runner (for example Playwright) would automate them but is a new dev dependency; `CONTRIBUTING.md` requires a justification. Default: no.
- **O12. Small headings and the h3 / lead gap.** 20 headings (11 `h2`, 9 `h3`) are 14 to 18 px by design (card, panel and note titles). Default: one role `heading-sm` (16 px, semibold) used by all 20; no `h4`; lead fixed at 18 px so it no longer equals `h3` (20 px). Alternatives: let them grow to the h3/h2 sizes (20-24 px, bigger debugger and plugin cards), or two small roles (14 and 18 px). Also: is 18 / 20 px (lead / h3) far enough apart, or should `h3` be 22 px with a custom token?
- **O13. Compact callout.** The 5 debugger notes are `rounded-lg p-3 text-sm`, which fits neither `note` nor `section`. Default: a third size `compact` in `Callout`. Alternative: leave the debugger notes outside the component, with an allow-list entry and a reason in the guard test (it is an Operate tool with its own density). Also: do the amber and orange warnings merge into one `warning` tone (default) or stay two?

## What was not checked

- No page was rendered. All values are read from the source on `latest` at `c2e2962` (counts with `git grep` and `grep -Pz`); computed styles and screenshots at 390 and 1280 px still have to be captured in the first code PR.
- Contrast ratios are computed from the token and Tailwind hex values on white or `#0d1117`, not measured in the browser. The button ratios of D2 blend the 80 % opacity colors with the page or CTA background by arithmetic; the gradient is evaluated at its two ends only, and the CTA background is assumed to sit on `#0d1117` in dark mode.
- `npm run build`, lint and tests were not run (spec only).
