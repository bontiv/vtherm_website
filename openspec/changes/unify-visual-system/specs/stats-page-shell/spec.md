## ADDED Requirements

### Requirement: Stats page uses the site shell
The statistics page SHALL be rendered by the layout of `app/[lng]/layout.tsx`, with the sidebar, the header, the footer and the language links, for each supported language (proposed routes `/fr/stats/`, `/en/stats/`, `/de/stats/`, see design.md O6).

#### Scenario: Shell present
- **WHEN** `/fr/stats/` is opened at 1280 px
- **THEN** the page shows the sidebar, the header with search and language switch, and the footer, as `/fr/plugins/` does

#### Scenario: Narrow screen
- **WHEN** `/fr/stats/` is opened at 390 px
- **THEN** the sidebar is behind the menu button as on other pages, and the tables scroll horizontally inside their container, not the whole page

#### Scenario: Language switch
- **WHEN** the language is changed from the header on `/fr/stats/`
- **THEN** the browser navigates to `/en/stats/` (or `/de/stats/`)

### Requirement: The old URL keeps working
`/stats/` SHALL stay reachable and SHALL send the visitor to the stats page in the detected language, falling back to French, as the root page does for `/`. The page SHALL stay `noindex` and SHALL show visible links to the three language versions in its HTML, so that a visitor or a crawler without JavaScript still reaches the statistics.

#### Scenario: Server page with a client redirect
- **WHEN** the code of `app/(nolang)/stats/page.tsx` is read
- **THEN** it is a server page that exports the `noindex` metadata (a `'use client'` page cannot export `metadata`) and renders a small client component for the redirect; `public/llms.txt:75` still links `/stats/` and is not changed

#### Scenario: Redirect
- **WHEN** `/stats/` is opened in a browser with JavaScript
- **THEN** the browser lands on `/<lng>/stats/` and the page content is the statistics page

#### Scenario: No JavaScript
- **WHEN** `out/stats/index.html` (or `/stats/` fetched with `curl`) is read without running JavaScript
- **THEN** it contains the `noindex` robots meta and three visible links to `/fr/stats/`, `/en/stats/` and `/de/stats/`

#### Scenario: Static export
- **WHEN** `npm run build` runs
- **THEN** it succeeds with `output: "export"` and the output contains `stats/index.html`, `fr/stats/index.html`, `en/stats/index.html` and `de/stats/index.html`

### Requirement: Stats page uses the shared type and table styles
The stats page SHALL use the global heading styles (no `className` on `h1` or `h2` for size, weight or color) and one table style shared with `components/versus/ComparisonTable.tsx` (rounded container, tinted header, `scope="col"` on header cells, numbers right-aligned, horizontal scroll on narrow screens). It SHALL NOT use the `border` HTML attribute.

#### Scenario: Tables
- **WHEN** `git grep -n '<table border' -- app components` is run
- **THEN** it returns no match

#### Scenario: Heading
- **WHEN** the h1 of `/fr/stats/` is read with `getComputedStyle`
- **THEN** it equals the h1 of `/fr/plugins/` (see the typography capability)

#### Scenario: Error message
- **WHEN** the analytics source fails and the fallback message is shown
- **THEN** it is rendered as a `Callout` with tone `warning`, not as a `text-red-600` paragraph

### Requirement: Charts follow the theme
The two charts SHALL keep their data and SHALL pick light or dark mode from the site theme. Series colors SHALL have a 3:1 contrast against the chart background in both modes, and axis labels and data labels SHALL reach 4.5:1.

#### Scenario: Dark mode chart
- **WHEN** `/fr/stats/` is opened with a dark theme
- **THEN** axis labels and data labels are readable (contrast at least 4.5:1) and the page chrome is dark

### Requirement: Accessibility fixes already shipped stay
The stats page SHALL keep the `lang`, the named SVG controls and the landmark structure fixed by PR #224. It SHALL have exactly one `main` landmark (the one of the shell) and one h1.

#### Scenario: Landmarks
- **WHEN** the DOM of `/fr/stats/` is inspected
- **THEN** there is one `<main>`, one `<h1>`, and the chart toolbar buttons have accessible names

### Requirement: French-only text is marked until translated
Until the stats strings are translated (design.md O10), the page SHALL set `lang="fr"` on the content block when it is shown under `/en/` or `/de/`.

#### Scenario: English shell, French content
- **WHEN** `/en/stats/` is rendered before translation
- **THEN** the stats content block has `lang="fr"`

### Requirement: Data sources and build cost do not grow
The three language pages SHALL share the data fetched at build time (Home Assistant analytics, GitHub releases, assets, stars and downloads): each source is fetched once per build, not once per language. The client fetch of `/stats/ha_stats.json` and the SWR fallback key SHALL keep the same path. The file is not produced by this repository (it is served by the host: 200 on staging and production), so the `/stats/` directory SHALL stay and the path SHALL NOT be renamed.

#### Scenario: Build fetches
- **WHEN** `npm run build` runs after the move
- **THEN** the number of requests to `analytics.home-assistant.io` and `api.github.com` made by the stats pages is the same as before the move, and the build time is recorded in the pull request

#### Scenario: Live figures still load
- **WHEN** `/fr/stats/` is opened on a deployed build
- **THEN** the request to `/stats/ha_stats.json` returns 200 and the live figures replace the build-time fallback
