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
`/stats/` SHALL stay reachable and SHALL send the visitor to the stats page in the detected language, falling back to French, as the root page does for `/`. The redirect page SHALL stay `noindex`.

#### Scenario: Redirect
- **WHEN** `/stats/` is opened
- **THEN** the browser lands on `/<lng>/stats/` and the page content is the statistics page

#### Scenario: Static export
- **WHEN** `npm run build` runs
- **THEN** it succeeds with `output: "export"` and the output contains `stats/index.html` and `fr/stats/index.html`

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
