## Why

The site shows several unrelated visual treatments for the same elements. Issue [#212](https://github.com/bontiv/vtherm_website/issues/212) (P1, "Consistency and Standards scored 1/4" in the Impeccable critique of staging) asks for one type scale, one primary button, one set of callouts and `/stats/` inside the site shell.

Measured on `latest` at `f34942c` (read from the source; computed styles still to be captured, see design.md):

**h1 (page title)**

| Page | Source | Size | Weight | Color | Contrast on white |
|---|---|---|---|---|---|
| Home `/en/` | `app/[lng]/page.tsx:111` | 48 / 60 px (`text-5xl md:text-6xl`) | light | `vtherm-dark` | 18.7:1 |
| Quick-start, versus (8 pages) | `components/ui/PageHeader.tsx:16` | 36 / 48 px | light | `vtherm-dark` | 18.7:1 |
| `/fr/plugins/` | `app/[lng]/plugins/table.tsx:198` | 36 px (global) | medium (global) | `text-orange-500` | 2.8:1 (below 3:1, fails WCAG 1.4.3 large text) |
| `/fr/debugger/` | `app/[lng]/debugger/debugger.tsx:132` | 30 px (`text-3xl`) | bold | `slate-900` | 17.9:1 |
| `/stats/` | `statsPageDetails.tsx:125` | 36 px (global) | medium (global) | `vtherm-primary` `#800000` | 10.9:1 |
| 404 | `components/NotFoundContent.tsx:64` | 30 / 36 px | light | `vtherm-dark` | 18.7:1 |
| Docs and device README | `.markdown-body`, github-markdown-css from a CDN | third-party | third-party | third-party | n/a |

**h2 and h3.** In all, 73 heading tags carry a size, weight or color utility (`git grep` of the pattern in design.md, verification step 2). `app/globals.css` defines `h2` as `text-3xl font-semibold` in the secondary color and `h3` as `text-2xl` in the tertiary color. The page code overrides it: of 53 `<h2 className=…>`, 39 set `font-normal`, 38 `text-3xl`, 6 `text-4xl`, 7 `text-lg`; the global `font-semibold` survives on 7. Of 16 `<h3 className=…>`, 6 use `text-xl font-medium`, 6 use `text-base`/`text-sm` `font-semibold text-slate-900 dark:text-white`, and 4 use other combinations. The global h3 (`text-2xl`, 24 px) is not used as is by any of them.

**Buttons.** A shared component already exists: `components/ui/Button.tsx` (the issue says there is none). It has three problems:
- It renders a `<div>`, not a `<button>` or a link. Callers wrap it in a link (`<LinkLocale><Button>…`, 14 of 15 uses) or put a link inside it (`ListDevices.tsx:144`, `<Button><a>…`). The only pattern that makes the whole pill clickable is a `-mx-6 -my-3 px-6 py-3` hack in open PR #229.
- The `outline` variant has hard-coded hex colors (`#3a3a3a`, `#ffffff`, `#7CFC00`) and no caller.
- 30 native `<button>` elements in 14 files are styled one by one. The debugger's primary action (`DropZone.tsx:58`) is `bg-blue-600`, a third blue, next to the gradient (blue to orange at 80 % opacity) of the shared component.

**Callouts.** 9 uses of the amber panel (`bg-amber-50 dark:bg-amber-950/40 border-amber-200`, 7 files) and 9 of the blue panel (`bg-blue-50 dark:bg-sky-950/60`, tutorials, home, 404, dashboard section, debugger notes), plus the blue-to-sky gradient of `CtaSection` and the yellow/blue state colors in `app/[lng]/devices/state-color.css`. Short notes (`rounded-xl p-5`) and section panels (`rounded-2xl p-6 md:p-8`) repeat the same markup by hand.

**/stats/.** `app/(nolang)/stats/page.tsx` renders its own French-only header, `main` and footer inside the `(nolang)` root layout. There is no sidebar, no header, no footer, no search, no language links and no dark theme for the page chrome. The two tables are `<table border={1} className="border">` with default browser styling. The page is not linked from anywhere in the site and is `noindex`.

## What Changes

This change is a **specification only**. It adds no code. It defines the target and the order in which the code changes land, each as a small pull request:

- One type scale: `h1`, `h2`, `h3` (and body, lead, small) defined once in `app/globals.css`; per-page size, weight and color overrides removed and guarded by a test.
- One `Button` component, repaired (real `<button>` or link element, one primary and one secondary style, tokens instead of hex) and used for every call to action. Native controls that are not calls to action (toggles, chips, menu items) are out of scope.
- One `Callout` component with two tones (information, warning) and two sizes (note, section), replacing the hand-written amber and blue panels.
- `/stats/` rendered inside the same shell as the other pages (sidebar, header, footer), with the same table style.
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

- Files: `app/globals.css`, `components/ui/{Button,PageHeader,CtaSection}.tsx`, a new `components/ui/Callout.tsx`, `components/quickstart/*`, `components/{HacsDownloadAlert,NotFoundContent}.tsx`, quick-start, versus, home, plugins, debugger and devices pages, `app/(nolang)/stats/*`, a new `app/[lng]/stats/`. The full list with line numbers is in design.md.
- Visible change on almost every page (heading color and weight, button look). Text, links, routes and translations do not change, except `/stats/` (see design.md, option A).
- No new dependency.
- Overlaps and ordering with issues #214, #215, #216, #217/#233 and open pull requests #229, #234, #236 are in design.md. Pull requests #227, #228 and #230 named in the request are already merged into `latest`.
- Every code pull request that follows touches `*.tsx` files, so the repository rule `.kiro/steering/design-review.md` (Impeccable `critique`, `audit`, `detect`) applies to each one.
