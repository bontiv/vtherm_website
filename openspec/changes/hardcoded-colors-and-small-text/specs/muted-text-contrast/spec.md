# Spec Delta

## Purpose

Defines the minimum contrast of muted text, placeholders and UI icons that issue #235 lists, with the values measured on `latest` at `8a576dc`, so each fix can be checked by a test and by `getComputedStyle`.

## ADDED Requirements

### Requirement: Muted text reaches 4.5:1 in both modes
Muted text (counts, line numbers, hints) MUST reach 4.5:1 against its own background in light and dark mode, including on a selected or hovered row. A control MUST NOT lower the contrast of its text with `opacity`, unless it is disabled.

#### Scenario: Plugin filter count
- **WHEN** the chip count at `app/[lng]/plugins/table.tsx` line 376 is rendered in light mode, for a count of 3 and a count of 0
- **THEN** its color is `slate-500` or darker, 4.76:1 on white (2.63:1 today)
- **AND** the chip has no `opacity-50` (1.55:1 today when the count is 0)

#### Scenario: Log line number
- **WHEN** the line number at `app/[lng]/debugger/components/LogViewer.tsx` line 243 is rendered on a normal and on a picked row
- **THEN** light mode is at least 6:1 (`slate-600`: 7.58:1 on white, 6.22:1 on `blue-100`; today 2.63:1 and 2.16:1)
- **AND** dark mode is at least 5:1 (`slate-400`: 6.78:1 on `slate-900`, 5.07:1 on a picked row; today 3.74:1 and 2.80:1)

#### Scenario: Sidebar footer text
- **WHEN** the paragraph at `components/layout/Sidebar.tsx` line 96 is rendered
- **THEN** it reaches 4.5:1 on the sidebar in both modes (today `#71717a`: 2.97:1 light, 2.87:1 dark)

#### Scenario: Back to top link in dark mode
- **WHEN** `components/ui/BackToTop.tsx` is rendered in dark mode
- **THEN** its text reaches 4.5:1 on the page (3.92:1 today, no dark class)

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
- **THEN** it returns no import, and the two files are deleted or their placeholders reach 4.5:1 (`#71717a` on `#1f1f23` is 3.40:1)

### Requirement: UI icons reach 3:1
A UI icon that has no text next to it MUST reach 3:1 against its background.

#### Scenario: Plugin search clear icon
- **WHEN** the clear button at `app/[lng]/plugins/table.tsx` line 225 is rendered
- **THEN** its icon color is `slate-500` or darker, 4.76:1 on white (2.63:1 today)
- **AND** the hover color keeps the 3:1 minimum in dark mode

### Requirement: Links on a tinted card reach 4.5:1
A link on the home Dashboard card MUST reach 4.5:1 in its normal and hover states in both modes. This requirement is checked after `home-reduce-panels` and `palette-logic` task 6.2, which rewrite the block; this change does not patch it before.

#### Scenario: Dashboard link
- **WHEN** the link at `app/[lng]/page.tsx` line 153 is measured, or its replacement
- **THEN** light is at least 4.5:1 (`cyan-700` is 4.07:1, `cyan-800` is 5.57:1) and dark is at least 4.5:1 (`cyan-700` is 2.60:1, `cyan-300` is 9.51:1)
- **AND** the hover color is at least 4.5:1 in both modes (`cyan-500` is 1.82:1 in light mode)
