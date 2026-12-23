## Context

Stack: statically exported Next.js (App Router), Tailwind CSS v4 with the `@theme` block in `app/globals.css`, i18next with three languages. Tests: Vitest, `environment: 'node'`, files in `tests/**/*.test.ts` (no DOM, no browser test tool in `package.json`). `PRODUCT.md` gives the brand and users; several of its statements are tagged "(assumed: to confirm)" and "Visual identity is not recorded here" (no `DESIGN.md`). The decisions below that depend on those assumptions are flagged as open questions.

Cascade fact that drives the design: Tailwind v4 puts utilities in a later layer than `@layer components`. The `h1`, `h2`, `h3` rules in `globals.css` therefore lose to any `text-*`, `font-*` or color class on the element, which is why per-page overrides win today.

Mode (Impeccable): the site is mostly **Read** (docs, quick-start, comparisons) and **Operate** (device list, plugins, log analyzer, stats). Only the home page and the end-of-page call to action are **Persuade**. For Read and Operate the skill asks for stability, scanability and a fixed role scale ("a single well-tuned family and fixed role scale are often right", `reference/typeset.md`), and for color that encodes action, status and wayfinding, not decoration (`reference/colorize.md`). That supports one scale with no per-page tiers.

## Goals / Non-Goals

**Goals**

- G1. `h1`, `h2`, `h3` look the same on every page in the site shell, defined once.
- G2. One primary and one secondary button style, in one component, correct HTML (a real `<button>` or a real link).
- G3. One callout component with two tones and two sizes.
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

Today's most common values: h1 `text-4xl md:text-5xl` (9 pages through `PageHeader`), h2 `text-3xl` (38 of 53), h3 `text-xl` (6 of 16).

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | Keep the majority sizes, one weight, neutral color. h1 `text-4xl md:text-5xl`, h2 `text-2xl md:text-3xl`, h3 `text-xl`, h4 `text-lg`, all `font-semibold`, color `foreground`. Lead paragraph `text-lg md:text-xl`, body 16 px, small `text-sm`. | Fewest visual diffs on the pages that already use `PageHeader`. Light weight (home, quick-start) becomes semibold: the home page loses its thin look. Accent colors disappear from headings. |
| B | As A but `font-light` for h1 as on home and `PageHeader`. | Keeps the "thin" home look the critique listed as one of the four treatments. Light weights render unevenly on system fonts and drop contrast on small screens; depends on the font decision (#233). |
| C | Fluid scale with `clamp()` and a modular ratio. | One more thing to tune; no evidence the site needs it for Read/Operate pages. |

Decision: A as the proposed default. Heading color is `foreground` (not orange, red or navy) because accent colors on headings are the visible part of the inconsistency, and the plugins orange (`orange-500`, 2.8:1) fails contrast. #214 may later move the heading color by changing one token. Open questions O1 (weights, sizes) and O2 (color, home hero).

Implementation shape: element selectors `h1`..`h4` in `@layer base` (or kept in `@layer components`) reading semantic tokens in `@theme` (`--text-h1`, ... or plain Tailwind size classes via `@apply`). Spacing (`py-4`) stays in the global rule; a component that needs a tighter heading wraps it or sets spacing on the parent, never size, weight or color. The only allowed per-element classes on a heading are spacing (`m-*`, `p-*`, `mb-*`), `sr-only`, `flex`/`items-*`/`gap-*` (icon layout), `text-center`, `scroll-mt-*`, `id` and `data-*`.

### D2. Button

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | Repair `components/ui/Button.tsx`: polymorphic. With `href`, it renders the locale-aware link (`LinkLocale`) styled as a button; without it, a `<button type="button">`. Variants `primary` and `secondary` only (remove `outline`, no caller, hex colors). Sizes `sm`, `md`, `lg`. Colors from tokens. Visible focus ring, 44 px minimum height below `md` (same rule as #229). | Keeps the 15 existing call sites with small edits (drop the wrapping link). One place to restyle. Breaks the current `<Button><a>` and `<a><Button>` nesting, which is the intent. |
| B | CSS classes `.btn`, `.btn-primary` in `globals.css`, no component. | Works for `<a>` and `<button>` without a component, but loses typed props and locale-aware links; the repo already has a component. |
| C | A UI library (Headless UI is already a dependency, but ships no styled button). | No gain for one style; adds API surface. |

Decision: A. Questions O3 (primary color: blue, orange, or the current gradient) and O4 (pill or rounded-lg corners; the debugger and `ListDevices` use `rounded-lg` for fields).

Primary style today: gradient `vtherm-tertiary/80` to `vtherm-secondary/80`, white text, `hover:scale-105`. Contrast of white on the opaque ends is 4.82:1 and 5.27:1; at 80 % opacity over a white page it is lower, so it must be measured before the style is kept (acceptance A-B4). `hover:scale-105` moves the layout under the pointer; the proposed default drops it (reduced motion was handled in #230).

Debugger `DropZone` primary button migrates to `Button` (it is a call to action). The debugger toolbar toggles do not (N5).

### D3. Callout

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | `components/ui/Callout.tsx`: `tone="info" or "warning"`, `size="note" or "section"`. A `note` is `rounded-xl p-5` with an icon and short text; a `section` is `rounded-2xl p-6 md:p-8` and takes headings and lists (the amber "Sections obligatoires" and "quirks" blocks, the blue Dashboard block). Colors are tokens (`--color-callout-info-*`, `--color-callout-warning-*`). `role="alert"` stays only where it is used today (`HacsDownloadAlert`). | Two tones cover every current use (9 amber, 9 blue). The third blue (light blue of `CtaSection` gradient) stays a Call-to-action block, not a callout (D4). |
| B | Three tones, adding "tip" or "success". | No current use; YAGNI. |
| C | Keep markup per page, only unify the class strings in a shared constant. | Cheaper, but a constant cannot enforce structure or accessibility (icon `aria-hidden`, heading level), and duplicates remain. |

Decision: A. Open question O5: should "info" keep a blue tint, or become neutral (the tinted panels are also the subject of #215, which wants fewer of them)? This change fixes the component, not how many panels a page has.

### D4. CTA block

`CtaSection` (gradient blue-300 to sky-200) is used on home, quick-start and versus pages. It is a Persuade-mode element, not a callout. Proposed: keep the component, move its colors to tokens, and let its buttons use `Button`. No other change. Its restyle belongs to #214/#215.

### D5. /stats/ inside the site shell

Finding that changes the plan: `Header` and `Sidebar` call `useT()`, which throws `useT is only available inside /app/[lng]` when the route has no `lng` param (`app/i18n/client.ts:13`). `app/(nolang)/stats` has none, so the shell cannot simply be reused there. `LanguageLinks` and the Header language switch also read the `/<lng>` path prefix, and `PagefindSearch` reads `params.lng`.

| Option | Description | Trade-off |
|---|---|---|
| **A (recommended)** | Move the page to `app/[lng]/stats/`, so `/fr/stats/`, `/en/stats/`, `/de/stats/` use `app/[lng]/layout.tsx` unchanged. Keep `/stats/` as a small client redirect page (same pattern as `app/(nolang)/page.tsx`) to `/fr/stats/`. | No change to shared i18n code, sidebar, header and footer work as is, sitemap and language links behave. URL changes; the old URL still works. The page text is French only today: ship it first under the three prefixes with the French text in a `lang="fr"` block, translate later (task 7). |
| B | Keep `/stats/`, change `useT` to accept an explicit `lng` (context provider), extract the shell to a shared component used by both layouts. | URL kept. Touches the hook used by every page, the highest-risk shared change in this spec; language switch and search still need special cases. |
| C | Keep `/stats/` standalone; copy header and footer style only. | Does not meet "rendered inside the site shell". |

Decision: A. Open question O6: is `/stats/` linked from outside the site (README of the integration, forum posts)? The redirect covers it either way; if the owner wants the URL to stay the canonical one, B is needed.

Stats content changes (all options): replace `<table border={1} className="border">` with the table style already used by `components/versus/ComparisonTable.tsx` (rounded border, header tint, `px-4 py-3`, `scope="col"`), numbers right-aligned; the two ApexCharts keep their options but use tokens/colors consistent with the palette (they now pass hard-coded colors: `lightblue`, `green`, `#059669`, `#9CA3AF`). The error message uses a `Callout` (`warning`) instead of `text-red-600`.

### D6. Guard

`tests/design/visual-system.test.ts` (Vitest, node): read all `*.tsx` under `app/` and `components/` and fail on (a) `<h1`..`<h4` with a forbidden size, weight or color utility, (b) `bg-amber-50` or `bg-blue-50 dark:bg-sky-950` outside `Callout.tsx`, (c) `<Button>` whose children contain `<a`, (d) a `<div>` root in `Button.tsx`. A text scan is chosen over a DOM test because the repo has no DOM test environment and adds no dependency. Computed-style checks are done by hand per PR (see tasks.md) and attached to the PR.

## Impacted files

Line numbers refer to `latest` at `f34942c`.

| Area | Files |
|---|---|
| Tokens and global rules | `app/globals.css` (`@theme`, `@layer components` h1/h2/h3 at lines 81-95) |
| Heading overrides | `components/ui/PageHeader.tsx:16`, `components/ui/CtaSection.tsx:7`, `components/NotFoundContent.tsx:64`, `app/[lng]/page.tsx:111`, `app/[lng]/plugins/table.tsx:198`, `app/[lng]/debugger/debugger.tsx:132`, `app/(nolang)/stats/statsPageDetails.tsx:125`; 53 `<h2 className>` and 16 `<h3 className>` across `app/[lng]/**` and `components/**` (find with `git grep -nE '<h[1-4] className'`) |
| Button | `components/ui/Button.tsx`; callers: `app/[lng]/page.tsx`, `app/[lng]/quick-start/{heat-pump,trv,pellet-stove,pilot-wire}/page.tsx`, `app/[lng]/versus/{better-thermostat,generic-thermostat,smart-autotune-thermostat}/page.tsx`, `app/[lng]/devices/ListDevices.tsx:144`, `components/NotFoundContent.tsx`, `app/[lng]/debugger/components/DropZone.tsx:58` |
| Callout | new `components/ui/Callout.tsx`; `components/HacsDownloadAlert.tsx`, `components/quickstart/{MandatorySections,DashboardSection}.tsx`, quick-start pages (`aside` at line 89, notes at 112/127), `app/[lng]/quick-start/trv/page.tsx:105`, `app/[lng]/page.tsx:133`, `components/NotFoundContent.tsx:79`, `app/[lng]/debugger/components/{ConfigPanel,ThermostatSummary}.tsx` |
| Stats | `app/(nolang)/stats/{page,statsPageDetails}.tsx` moved to `app/[lng]/stats/`; new `app/(nolang)/stats/page.tsx` (redirect); `app/sitemap.ts` unchanged (the page is `noindex`); translations only in task 7 |
| Guard and docs | new `tests/design/visual-system.test.ts`; `CONTRIBUTING.md` (short "Visual system" section) |

## Dependencies and conflicts

Related issues:

| Issue | Relation |
|---|---|
| #214 palette, dark-mode header | Owns color values. This change adds token names and uses them; it must not choose new hues. Land task 1 (tokens, current values) first, then #214 changes values in one place. #214 also touches the `primary`/`secondary` swap in `globals.css` that heading and button colors read: do not merge both without a rebase. |
| #215 home and quick-start panels | Decides how many tinted panels a page has. Callout migration (task 4) edits the same blocks in `app/[lng]/page.tsx` and quick-start pages. Run #215 first, or migrate only what remains. |
| #216 devices page | Rewrites `ListDevices.tsx`. The Button migration there is one line (`:144`); do it after #216, or in the same PR. |
| #217 / #233 tokens, font | #217 has PR #234 open (focus, selection, `--color-foreground` rename). Heading rules must use `--color-foreground`, so task 1 starts after #234 merges. #233 (font) only changes the family; the scale works with any family. If a font is chosen after the scale, re-check line wrapping in German. |
| #204-#211 accessibility | Already merged except #207 and #210 (below). The new Button keeps their targets (44 px below `md`). |

Open pull requests (checked with `gh` on 2026-12-23) and the files they touch:

| PR | State | Files | Overlap with this change |
|---|---|---|---|
| #229 touch targets (#207) | draft | `ListDevices.tsx`, `plugins/table.tsx`, `Footer.tsx`, `Header.tsx`, `LanguageLinks.tsx`, `Sidebar.tsx`, `PagefindSearch.tsx`, `pagefind.css`, `Breadcrumbs.tsx` | `ListDevices.tsx` (Button line 144, the `-mx-6` hack), `plugins/table.tsx` (h1 line 198). Tasks 2.3 and 3.2 wait for it. |
| #234 design tokens (#217) | open | `Construction.tsx`, `ListDevices.tsx`, `app/globals.css`, `Footer.tsx`, `Header.tsx`, `Sidebar.tsx`, `CtaSection.tsx` | `globals.css` (every task that edits tokens or heading rules), `CtaSection.tsx`, `ListDevices.tsx`. Tasks 1.1 and 2.1 wait for it. |
| #236 contrast (#210) | open | `plugins/card.tsx`, `plugins/table.tsx`, `Footer.tsx`, `pagefind.css`, `SearchBar.tsx` | `plugins/table.tsx` (h1 line 198). Task 2.3 waits for it. |

The request also named #227, #228 and #230. They are **merged** into `latest` (#227 form labels, #228 coffee widget, #230 reduced motion and thin accent borders). Their files (`DropZone.tsx`, `ListDevices.tsx`, `PagefindSearch.tsx`, `CoffeeWidget.tsx`, `Construction.tsx`, `devices/[slug]/page.tsx`, `modal.tsx`, `globals.css`, `Header.tsx`, `Sidebar.tsx`, `BackToTop.tsx`) are the base of this spec, not a conflict.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Visible change on every page. | Small PRs in the order of tasks.md; before/after screenshots at 390 and 1280 px, light and dark, in each PR. |
| German strings are longer; larger or heavier headings may wrap. | Check `/de/` pages in the screenshots; the scale keeps `md:` steps. |
| Merge conflicts with #229, #234, #236 and with #214, #215, #216. | Order above; ask the owner to merge those first (O8). |
| `Button` rendering `<button>` or link changes keyboard behavior and nested markup. | Callers drop the wrapping link in the same PR; guard test (c); keyboard check in the PR. |
| `/stats/` moved: existing links break. | Redirect page at `/stats/`; `noindex` already set; O6. |
| Header and Sidebar behavior on a new route (language switch, search, `usePathname`). | `/[lng]/stats/` is a normal `[lng]` route; check language switch and search on it. |
| Contrast regressions when colors move to `foreground`. | `foreground` (slate-800, 14.6:1 on white; `#f0f6fc` on `#0d1117` in dark, 17.4:1) passes AA for every heading; it is lower than the home h1 today (18.7:1) but higher than plugins orange (2.8:1). Measure in the browser in the PR. |
| Text-scan guard gives false positives or negatives. | Keep the allow-list in the test file with a reason per entry; computed-style check stays manual. |
| The assumed items in `PRODUCT.md` (users, accessibility target WCAG 2.1 AA) are not confirmed. | Acceptance uses WCAG 2.1 AA as the working assumption; O9. |

## Verification plan (applies to every code PR)

1. Automated: `npm run lint`, `npm run test` (includes the new guard), `npm run build` in CI.
2. Source checks (single-line examples; the guard test scans whole files, so it also catches tags split over several lines):
   - `git grep -nE '<h[1-3][^>]*className="[^"]*(text-(xs|sm|base|lg|xl|[2-9]xl)|font-(thin|light|normal|medium|semibold|bold|black)|text-(orange|slate|red|blue|vtherm))' -- app components` returns nothing (task 2 done).
   - `git grep -nE 'bg-amber-50|bg-blue-50 dark:bg-sky-950' -- app components` returns only `components/ui/Callout.tsx` (task 4 done).
   - `git grep -nE '<Button[^>]*>\s*<a|<a[^>]*>\s*<Button' -- app components` returns nothing (task 3 done).
3. Computed styles, by hand in a browser (devtools or the Impeccable `shot` tool), recorded in the PR:
   - `/en/`, `/fr/quick-start/`, `/fr/versus/`, `/fr/plugins/`, `/fr/debugger/`, `/fr/devices/`, `/fr/stats/`, the 404 page, light and dark: `getComputedStyle(h1)` font-size, font-weight, color equal across pages; same for the first h2 and h3.
   - Screenshots at 390 px and 1280 px width, light and dark, before and after.
4. Keyboard: Tab reaches every `Button` and `Callout` link, focus ring visible, Enter on a link-button navigates.

## Open Questions

Decisions for the owner. Each has a proposed default so work can start; none is applied without an answer.

- **O1. Type scale.** Confirm sizes (h1 36/48 px, h2 24/30 px, h3 20 px, body 16 px) and one heading weight (semibold). Alternative: light h1 as on the home page (option B).
- **O2. Heading color and home hero.** Neutral `foreground` for all headings (default), or one brand accent for h1 only? Does the home h1 keep a larger hero size (`text-5xl md:text-6xl`) as the single documented exception, or use the standard h1?
- **O3. Primary button color.** Blue (`vtherm-tertiary`), orange (`vtherm-secondary`, matches #214's "warm orange for actions") or the current blue-to-orange gradient. Default: a flat color, no gradient and no hover scale; the hue follows the answer to #214.
- **O4. Button shape.** Pill (current `Button`) or `rounded-lg` (debugger, device filters, search). Default: keep the pill for calls to action.
- **O5. Callout colors.** Keep a blue "info" tint and an amber "warning" tint (default), or neutral info and amber warning only. Related to #214 and #215.
- **O6. /stats/ URL.** Move to `/[lng]/stats/` with a redirect from `/stats/` (default, option A), or keep `/stats/` canonical (option B, changes `useT`). Is the URL used outside the site?
- **O7. Docs markdown.** Leave `.markdown-body` headings (GitHub style from a CDN) as they are (default), or restyle them to the site scale in a later change?
- **O8. Ordering.** Wait for #229, #234, #236 (and ideally #214 to #216) to merge before the first code PR (default), or start with the non-overlapping tasks (Callout component, Button component) now.
- **O9. Accessibility target.** Confirm WCAG 2.1 AA as the bar for contrast and target size (`PRODUCT.md` marks it as assumed).
- **O10. Stats translation.** Translate `/stats/` into English and German (task 7), or keep French only. Product principle 3 says the three languages are equals.
- **O11. Browser tests.** Computed styles are checked by hand. Adding a browser test runner (for example Playwright) would automate them but is a new dev dependency; `CONTRIBUTING.md` requires a justification. Default: no.

## What was not checked

- No page was rendered. All values come from reading the source on `latest` at `f34942c`; computed styles and screenshots at 390 and 1280 px still have to be captured in the first code PR.
- Contrast ratios are computed from the token and Tailwind hex values on white or `#0d1117`, not measured in the browser. The button gradient at 80 % opacity is not computed.
- `npm run build`, lint and tests were not run (spec only).
