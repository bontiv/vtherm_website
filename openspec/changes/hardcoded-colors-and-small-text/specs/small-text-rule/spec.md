# Spec Delta

## Purpose

Defines which text on the site may be smaller than 14 px, the smallest size allowed, and the guard that keeps the count from growing. It makes the typography rule "text smaller than 14 px only for badges, counters and code or log cells" testable for the 43 live `text-xs` lines of issue #235.

## ADDED Requirements

### Requirement: Readable text is at least 14 px
Body text, meaning sentences, field labels, hints, descriptions and link text that a reader needs to understand the page, MUST use `text-sm` (14 px) or larger. The 13 lines classified as body text in `design.md` (12 in `app/[lng]/debugger/**`, 1 in `components/layout/Sidebar.tsx`) SHALL use `text-sm`.

#### Scenario: Debugger hints and labels
- **WHEN** `app/[lng]/debugger/components/KpiStrip.tsx` lines 72 and 74 are read
- **THEN** neither carries `text-xs`
- **AND** the KPI label and sub text render at 14 px

#### Scenario: Sidebar footer text
- **WHEN** the paragraph at `components/layout/Sidebar.tsx` line 96 is read
- **THEN** it uses `text-sm`
- **AND** it contains no hex literal

### Requirement: 12 px is for four named kinds of text
Text at 12 px (`text-xs`) MAY be used only for a badge or pill, a counter, a code or log cell, and a chart label. Each use SHALL be listed with its category and a reason in the allow-list of `tests/design/small-text.test.ts`. A listed use SHALL reach 4.5:1 contrast in light and dark mode.

#### Scenario: Allowed use
- **WHEN** `app/[lng]/plugins/card.tsx` line 58 (certification pill) is read
- **THEN** it keeps `text-xs`
- **AND** the allow-list holds an entry for `app/[lng]/plugins/card.tsx` with category `badge`

#### Scenario: Unlisted use
- **WHEN** a `.tsx` file under `app` or `components` gains a `text-xs` line that is not in the allow-list
- **THEN** `npm test` fails and names the file

#### Scenario: Counts on the day of writing
- **WHEN** `git grep -nE '\btext-xs\b' -- app components lib | wc -l` is run on `8a576dc`
- **THEN** it prints 44 (37 in the debugger, 1 comment), of which 13 are body text and 30 are listed uses

### Requirement: Nothing is under 12 px
No text SHALL be set below 12 px. `text-[11px]` and `text-[0.6875rem]` MUST be replaced by `text-xs`.

#### Scenario: Sub-12 px lines
- **WHEN** `git grep -nE 'text-\[(11px|0\.6875rem)\]' -- app components lib` is run after step 5 of `tasks.md`
- **THEN** it returns no line (3 lines at the time of writing: `ConfigPanel.tsx` 180, `FeatureTimeline.tsx` 122, `plugins/modal.tsx` 211)

#### Scenario: Pagefind clear button
- **WHEN** the clear button of the header search is inspected at `--pagefind-ui-scale: 0.9`
- **THEN** its computed `font-size` is at least 14 px (12.6 px today)

### Requirement: Larger text does not clip
Moving a line from 12 to 14 px MUST NOT clip or overflow text in English, French or German at 390 px.

#### Scenario: Debugger at 390 px
- **WHEN** `/fr/debugger/` and `/de/debugger/` are loaded at 390x844 with a fixture log
- **THEN** the toolbar, the log filter chips and the thermostat summary show their full text, or truncate it with an ellipsis where the markup already has `truncate`
- **AND** the log list rows keep their height `ROW_HEIGHT`
