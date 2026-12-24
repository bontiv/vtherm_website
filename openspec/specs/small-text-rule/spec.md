# small-text-rule Specification

## Purpose

Defines which text on the site may be smaller than 14 px, the smallest size allowed, and the guard that keeps the count from growing. It makes the typography rule "text smaller than 14 px only for badges, counters and code or log cells" testable for the 44 `text-xs` lines of issue #235 (42 render text).

## Requirements

### Requirement: Readable text is at least 14 px
Body text, meaning sentences, field labels, hints, descriptions and link text that a reader needs to understand the page, MUST use `text-sm` (14 px) or larger. The 12 lines classified as body text in `design.md`, all in `app/[lng]/debugger/**`, SHALL use `text-sm`.

#### Scenario: Debugger hints and labels
- **WHEN** `app/[lng]/debugger/components/KpiStrip.tsx` lines 72 and 74 are read
- **THEN** neither carries `text-xs`
- **AND** the KPI label and sub text render at 14 px

#### Scenario: Empty sidebar paragraph
- **WHEN** `components/layout/Sidebar.tsx` line 96 is read
- **THEN** it is an empty `<p>` that holds only a TODO comment, so it renders no text and no size rule applies to it
- **AND** this change does not edit the file; its hex belongs to `palette-logic` 2.4

### Requirement: 12 px is for four named kinds of text
Text at 12 px (`text-xs`) MAY be used only for a badge or pill, a counter, a code or log cell, and a chart label. Each use SHALL be listed with its category and a reason in the allow-list of the small-text block of `tests/design/visual-system.test.ts`. A listed use SHALL reach 4.5:1 contrast on its own background in light and dark mode, except the uses of the exemption below.

#### Scenario: Allowed use
- **WHEN** `app/[lng]/plugins/card.tsx` line 80 (plugin tag pill) is read
- **THEN** it keeps `text-xs`
- **AND** the allow-list holds an entry for `app/[lng]/plugins/card.tsx` with category `badge`

#### Scenario: Unlisted use
- **WHEN** a `.tsx` file under `app` or `components` gains a `text-xs` line that is not in the allow-list
- **THEN** `npm test` fails and names the file

#### Scenario: Counts on the day of writing
- **WHEN** `git grep -nE '\btext-xs\b' -- app components lib | wc -l` is run on `b2c4283`
- **THEN** it prints 44 (37 in the debugger), of which 12 are body text, 30 are listed uses and 2 render no text (`Sidebar.tsx` 46 a comment, 96 an empty paragraph)

#### Scenario: Counts after the rule is applied
- **WHEN** the same command is run after step 4 of `tasks.md`
- **THEN** it prints 35: 30 kept uses, the 3 lines that were under 12 px, and the 2 `inert` `Sidebar.tsx` lines
- **AND** the allow-list holds no `pending` entry

#### Scenario: Kept uses that fail 4.5:1 are fixed
- **WHEN** the table "Contrast of the kept 12 px lines" of `design.md` is read
- **THEN** six lines are marked as failing (`plugins/table.tsx` 376, `LogViewer.tsx` 238 on a picked row, `LogViewer.tsx` 268 in dark, `debugger.tsx` 163, `FeatureTimeline.tsx` 132 and 139)
- **AND** each has a fix with its ratio in step 3 of `tasks.md`; the other kept lines pass today (lowest: 4.76:1)

#### Scenario: Plugin badges are exempt until the palette work
- **WHEN** the contrast of `app/[lng]/plugins/modal.tsx` lines 211, 313 and 316 and of `app/[lng]/plugins/card.tsx` line 58 is checked
- **THEN** they are exempt from the 4.5:1 requirement until `palette-logic` 7.2 (its Q8) has recolored the type and certification colors (2.19:1 to 4.10:1 for the type badges today)
- **AND** the allow-list marks them with the reason `contrast: palette-logic Q8`, and the exemption is removed when that step lands

### Requirement: Nothing is under 12 px
No text SHALL be set below 12 px. `text-[11px]` and `text-[0.6875rem]` MUST be replaced by `text-xs`.

#### Scenario: Sub-12 px lines
- **WHEN** `git grep -nE 'text-\[(11px|0\.6875rem)\]' -- app components lib` is run after step 4 of `tasks.md`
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
