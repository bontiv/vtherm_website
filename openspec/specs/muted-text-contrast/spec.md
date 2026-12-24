# muted-text-contrast Specification

## Purpose

Defines the minimum contrast of muted text, placeholders and UI icons that issue #235 lists, with the values measured on `latest` at `b2c4283`, so each fix can be checked by a test and by `getComputedStyle`.

## Requirements

### Requirement: Muted text reaches 4.5:1 in both modes
Muted text (counts, line numbers, hints) MUST reach 4.5:1 against its own background in light and dark mode, including on a selected or hovered row. A control MUST NOT lower the contrast of its text with `opacity`, unless it is disabled.

#### Scenario: Plugin filter count
- **WHEN** the chip count at `app/[lng]/plugins/table.tsx` line 376 is rendered in light mode, for a count of 3 and a count of 0
- **THEN** its color is `slate-500` or darker, 4.77:1 on white (2.63:1 today)
- **AND** the chip has no `opacity-50` (1.55:1 today when the count is 0)

#### Scenario: Plugin filter count in dark mode
- **WHEN** the chip count at `table.tsx` line 376 is rendered in dark mode, on an inactive chip
- **THEN** its color is `slate-400`, 5.56:1 on `slate-800` (a bare `slate-500` would be 3.07:1, so the class pair `text-slate-500 dark:text-slate-400` is required)

#### Scenario: Log line number
- **WHEN** the line number at `app/[lng]/debugger/components/LogViewer.tsx` line 243 is rendered on a normal and on a picked row
- **THEN** light mode is at least 6:1 (`slate-600`: 7.56:1 on white, 6.22:1 on `blue-100`; today 2.63:1 and 2.16:1)
- **AND** dark mode is at least 5:1 (`slate-400`: 6.79:1 on `slate-900`, 5.07:1 on a picked row; today 3.74:1 and 2.80:1)

#### Scenario: Other cells of a picked log row
- **WHEN** the level, source and message cells of `LogViewer.tsx` (lines 16 to 18, 246, 247) are rendered on a picked row in light mode
- **THEN** each reaches 4.5:1 (`slate-600` 6.20:1, `green-800` 5.82:1, `amber-800` 5.85:1 on `blue-100`; `slate-500` 3.91:1, `green-700` 4.05:1 and `amber-700` 4.14:1 today). If `palette-logic` step 8 has replaced the `LEVEL_STYLES` classes first, this scenario only checks its result

#### Scenario: Regex toggle in dark mode
- **WHEN** the `.*` toggle at `LogViewer.tsx` line 268 is rendered off, in dark mode
- **THEN** its text reaches 4.5:1 on its background and on its hover background (`slate-300`: 12.02:1 on `slate-900`, 6.97:1 on `slate-700`; `slate-500` is 3.74:1 on `slate-900` today)

#### Scenario: Debugger count badge and timeline label
- **WHEN** the count badge at `app/[lng]/debugger/debugger.tsx` line 163 (no count) and the "no event" label at `FeatureTimeline.tsx` line 132 are rendered in light mode
- **THEN** both reach 4.5:1 (`slate-600` on `slate-100`: 6.90:1; `slate-500` is 4.35:1 today)

#### Scenario: Timeline segment labels
- **WHEN** the labels of the `heat`, `heating`, `auto` and `heat_cool` segments of `FeatureTimeline.tsx` are rendered
- **THEN** each reaches 4.5:1 (`slate-950` on `orange-500` 6.98:1, white on `teal-700` 5.39:1; white on `orange-500` is 2.89:1 and on `teal-600` 3.66:1 today)

#### Scenario: Back to top link in dark mode
- **WHEN** `components/ui/BackToTop.tsx` is rendered in dark mode
- **THEN** its text reaches 4.5:1 on the page (`slate-400` on `#0d1117`: 7.20:1; 3.92:1 today, no dark class)
- **AND** the hex literal on the same line stays until `palette-logic` 7.4 replaces it

### Requirement: Placeholders reach 4.5:1
A field placeholder MUST set its own color; it MUST NOT rely on the default 50% of the text color. If a form is rewritten by another change, the new form carries this requirement.

#### Scenario: Device filter placeholders in light mode
- **WHEN** the two inputs at `app/[lng]/devices/ListDevices.tsx` lines 118 and 119 are rendered in light mode
- **THEN** the placeholder color is `slate-500` on `slate-50`, 4.55:1 (1.95:1 today)

#### Scenario: Device filter placeholders in dark mode
- **WHEN** the same inputs are rendered in dark mode
- **THEN** the placeholder reaches 4.5:1, which `slate-300` does not (3.51:1 on the current fill); the fill or the color is chosen so that it does, or the form is replaced by `devices-support-first` first

#### Scenario: Unused input components
- **WHEN** `git grep -nE "components/ui/(Input|SearchBar)" -- app components` is run
- **THEN** it returns no import; this change does not edit or delete the two files (`palette-logic` 7.4 owns them)
- **AND** if they are kept after 7.4, their placeholders reach 4.5:1 (`#71717a` on `#1f1f23` is 3.40:1 today)

### Requirement: UI icons reach 3:1
A UI icon that has no text next to it MUST reach 3:1 against its background.

#### Scenario: Plugin search clear icon
- **WHEN** the clear button at `app/[lng]/plugins/table.tsx` line 225 is rendered
- **THEN** its icon color is `slate-500` or darker, 4.77:1 on white (2.63:1 today)
- **AND** in dark mode it is `slate-400`, 5.56:1 on `slate-800` (a bare `slate-500` is 3.07:1)
- **AND** the hover color keeps the 3:1 minimum in dark mode

#### Scenario: Other icons of the plugin table
- **WHEN** the search icon (line 211) and the select chevron (line 410) of `table.tsx` are rendered
- **THEN** they use the same pair and reach 3:1 in both modes (2.63:1 in light today)

### Requirement: Links on a tinted card reach 4.5:1
A link on the home page that uses `text-cyan-700` MUST reach 4.5:1 in its normal and hover states in both modes. This requirement is checked after `home-reduce-panels` and `palette-logic` task 6.2, which rewrite the page; this change does not patch it before.

#### Scenario: Dashboard link
- **WHEN** the link at `app/[lng]/page.tsx` line 155 is measured, or its replacement
- **THEN** light is at least 4.5:1 (`cyan-700` is 4.07:1, `cyan-800` is 5.57:1) and dark is at least 4.5:1 (`cyan-700` is 2.60:1, `cyan-300` is 9.51:1)
- **AND** the hover color is at least 4.5:1 in both modes (`cyan-500` is 1.82:1 in light mode)

#### Scenario: Other cyan links of the home page
- **WHEN** the links at `app/[lng]/page.tsx` lines 182, 201, 243 and 296 (`text-cyan-700`, no `dark:` class) are measured, or their replacements
- **THEN** each reaches 4.5:1 in dark mode (`cyan-700` on the `#0d1117` page is 3.59:1; line 296 sits on a card, so it is measured on that card)
