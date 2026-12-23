## Why

The site shows several unrelated visual treatments for the same elements. Issue [#212](https://github.com/bontiv/vtherm_website/issues/212) (P1, "Consistency and Standards scored 1/4" in the Impeccable critique of staging) asks for one type scale, one primary button, one set of callouts and `/stats/` inside the site shell.

Read from the source on `latest` at `c2e2962` (nothing was rendered; computed styles still to be captured, see design.md):

**h1 (page title)**

| Page | Source | Size | Weight | Color | Contrast on white |
|---|---|---|---|---|---|
| Home `/en/` | `app/[lng]/page.tsx:111` | 48 / 60 px (`text-5xl md:text-6xl`) | light | `vtherm-dark` | 18.7:1 |
| Quick-start, versus (9 pages through `PageHeader`) | `components/ui/PageHeader.tsx:16` | 36 / 48 px | light | `vtherm-dark` | 18.7:1 |
| `/fr/plugins/` | `app/[lng]/plugins/table.tsx:198` | 36 px (global) | medium (global) | `text-orange-500` | 2.8:1 (below 3:1, fails WCAG 1.4.3 large text) |
| `/fr/debugger/` | `app/[lng]/debugger/debugger.tsx:132` | 30 px (`text-3xl`) | bold | `slate-900` | 17.9:1 |
| `/stats/` | `statsPageDetails.tsx:125` | 36 px (global) | medium (global) | `vtherm-primary` `#800000` | 10.9:1 |
| 404 | `components/NotFoundContent.tsx:64` | 30 / 36 px | light | `vtherm-dark` | 18.7:1 |
| Root redirect `/` | `app/(nolang)/page.tsx:24` | 30 px (`text-3xl`) | global (medium) | global | n/a (a page the visitor leaves at once) |
| `Construction.tsx` | `app/[lng]/devices/Construction.tsx:39` | 72 / 96 px (`text-7xl md:text-8xl`) | black, gradient text | transparent (`bg-clip-text`) | n/a. The component is imported nowhere (#233): delete it in task 2.2 |
| Docs and device README | `.markdown-body`, github-markdown-css from a CDN | third-party | third-party | third-party | n/a |

**h2 and h3.** In all, 74 heading tags carry a size, weight or color utility (7 `h1`, 51 `h2`, 16 `h3`; the multi-line `git grep -Pz` of design.md, verification step 2, run on `c2e2962`). `app/globals.css` defines `h2` as `text-3xl font-semibold` in the secondary color and `h3` as `text-2xl` in the tertiary color. The page code overrides it: of 53 `<h2 className=…>`, 39 set `font-normal`, 38 `text-3xl`, 6 `text-4xl`, 7 `text-lg`; the global `font-semibold` survives on 7. Of 16 `<h3 className=…>`, 7 use `text-xl font-medium`, 6 use `text-base`/`text-sm` `font-semibold text-slate-900 dark:text-white`, and 3 use `text-lg` (`ListDevices`, `TutorialSteps`, `StrengthList`). The global h3 (`text-2xl`, 24 px) is not used as is by any of them. **Small headings are deliberate:** 20 headings are 14 to 18 px by design: 11 `h2` and 9 `h3` (the 9 `h3`: 6 at 14-16 px in the debugger and plugin cards, 3 at `text-lg`; the 11 `h2`: 7 at `text-lg` used as titles of notes, the debugger panels and the plugin modal, and 4 at `text-base` as titles of the debugger graph and log panels). A single scale with no size on headings would raise them to 20-24 px, so the spec adds a small-heading role (design.md D1, question O12).

**Buttons.** A shared component already exists: `components/ui/Button.tsx` (the issue says there is none). It has three problems:
- It renders a `<div>`, not a `<button>` or a link. Callers wrap it in a link (`<LinkLocale><Button>…`, 14 of 15 uses) or put a link inside it (`ListDevices.tsx:144`, `<Button><a>…`). The only pattern that makes the whole pill clickable is a `-mx-6 -my-3 px-6 py-3` hack in open PR #229.
- Its colors fail WCAG AA where it is used (computed from the tokens, design.md D2): 12 of the 15 buttons sit on the `CtaSection` gradient (`blue-300` to `sky-200`), 2 on the 404 page (`blue-50` to white), 1 on the `sky-100` banner of `ListDevices`. White on the primary gradient (80 % opacity) is 3.6 to 3.9:1 at the blue end; the secondary label (`#306BE5`) is 2.7:1 on `blue-300` and 3.6:1 on `sky-200`; in dark mode the secondary label (`#E67249`) is 1.2 to 1.6:1 on the `CtaSection` gradient.
- The `outline` variant has hard-coded hex colors (`#3a3a3a`, `#ffffff`, `#7CFC00`) and no caller.
- 30 native `<button>` elements in 14 files are styled one by one. The debugger's primary action (`DropZone.tsx:58`) is `bg-blue-600`, a third blue, next to the gradient (blue to orange at 80 % opacity) of the shared component.

**Callouts.** Counted with `git grep` on `c2e2962`: 8 amber panels in 6 files (`bg-amber-50 dark:bg-amber-950/40 border-amber-200`: 4 quick-start pages, `HacsDownloadAlert`, 2 in `MandatorySections`; the 9th match of the old pattern, `bg-amber-500` at `LogViewer.tsx:21`, is a log-level dot), 7 large blue panels (`bg-blue-50 dark:bg-sky-950/60`: 4 quick-start `aside`, home, 404, `DashboardSection`), 2 blue notes in the debugger (`ConfigPanel:126`, `ThermostatSummary:25`: `bg-blue-50 dark:bg-blue-950/40`), 3 orange warning notes in the debugger (`ConfigPanel:133`, `ParsingProgress:60`, `ThermostatSummary:95`: `bg-orange-50 dark:bg-orange-950/40`) and 1 sky banner (`ListDevices.tsx:139`, `bg-sky-100`). That is 21 variants in 3 hand-written sizes: `note` (`rounded-xl p-5`), `section` (`rounded-2xl p-6 md:p-8`, `md:p-10` on home and 404) and the debugger notes (`rounded-lg p-3 text-sm`), which fit neither. The blue-to-sky gradient of `CtaSection` and the yellow/blue state colors in `app/[lng]/devices/state-color.css` are not callouts (D4). Question O13 decides whether the debugger notes get a compact size or stay outside.

**/stats/.** `app/(nolang)/stats/page.tsx` renders its own French-only header, `main` and footer inside the `(nolang)` root layout. There is no sidebar, no header, no footer, no search, no language links and no dark theme for the page chrome. The two tables are `<table border={1} className="border">` with default browser styling. No page of the site links to it, but `public/llms.txt:75` does (crawlers and language models read that file) and the home spec of #213 (PR #237) may link to it. It is `noindex`.

## What Changes

This change is a **specification only**. It adds no code. It defines the target and the order in which the code changes land, each as a small pull request:

- One type scale: `h1`, `h2`, `h3`, one small-heading role for the 20 deliberately small headings (11 `h2`, 9 `h3`), and body, lead and small text, defined once in `app/globals.css`; per-page size, weight and color overrides removed and guarded by a test. There is no `h4` (no use today).
- One `Button` component, repaired (real `<button>` or link element, one primary and one secondary style, tokens instead of hex) and used for every call to action. Native controls that are not calls to action (toggles, chips, menu items) are out of scope.
- One `Callout` component with two tones (information, warning) and sizes `note`, `section` and (default) `compact`, replacing the hand-written amber, blue, orange and sky panels (21 variants, see Why). The `compact` size, or an exemption, covers the debugger notes (question O13).
- `/stats/` rendered inside the same shell as the other pages (sidebar, header, footer), with the same table style. `/stats/` stays as a server page with `noindex` and visible links to the language versions, so it works without JavaScript (`public/llms.txt` links it).
- Visual decisions that belong to the owner are listed as open questions in design.md. The spec states a proposed default for each so that the work can start once they are answered.

## Capabilities

### New Capabilities

- `typography`: heading, lead and body styles defined once; no per-page overrides.
- `buttons`: one `Button` component and one primary style for calls to action.
- `callouts`: one `Callout` component with a fixed set of tones and sizes.
- `stats-page-shell`: `/stats/` uses the shared site shell and shared table styling.

### Modified Capabilities

None. The repository has no `openspec/specs/` yet.

## Impact

- Files: `app/globals.css`, `components/ui/{Button,PageHeader,CtaSection}.tsx`, a new `components/ui/Callout.tsx`, `components/quickstart/*`, `components/{HacsDownloadAlert,NotFoundContent}.tsx`, quick-start, versus, home, plugins, debugger and devices pages, `app/(nolang)/page.tsx` (h1), `app/[lng]/devices/Construction.tsx` (dead file, deleted), `app/(nolang)/stats/*`, a new `app/[lng]/stats/`, `public/llms.txt` (link kept). The full list with line numbers is in design.md.
- Visible change on almost every page (heading color and weight, button look). Text, links, routes and translations do not change, except `/stats/` (see design.md, option A).
- No new dependency.
- Overlaps and ordering with issues #213, #214, #215, #216, #233, #235 and open pull requests #229 (code), #237, #240, #241 and #243 (specs and `openspec init`) are in design.md. Pull requests #227, #228, #230, #234 and #236 are already merged into `latest`.
- Every code pull request that follows touches `*.tsx` files, so the repository rule `.kiro/steering/design-review.md` (Impeccable `critique`, `audit`, `detect`) applies to each one.
