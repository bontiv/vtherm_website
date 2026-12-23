# dark-mode-header Specification

## Purpose

Defines the header, footer and sidebar colors in dark mode so the dark theme keeps the blue chrome of the light theme and the header never reads as an error.

## Requirements

### Requirement: Dark header stays in the chrome blue family
In dark mode the header background SHALL be a color of the chrome blue family (hue between 195 and 225 degrees), never a red. The default is option B (deep blue `#17305C`), unless the owner answers Q2 with option A (sky blue) or C (neutral dark `#131A26`). The header SHALL NOT use `#800000`, `vtherm-primary`, or any color with a hue below 30 or above 330 degrees.

#### Scenario: Header is not red
- **WHEN** the page `/en/` is loaded with `prefers-color-scheme: dark` at 1280x800
- **THEN** the computed `background-color` of `header` is the dark header token (default `#17305C`)
- **AND** its hue is between 195 and 225 degrees

#### Scenario: Class check
- **WHEN** `git grep -nE "dark:[^ \"']*vtherm-(primary|secondary)" -- components/layout` is run
- **THEN** it returns no line (5 lines in `Header.tsx` at the time of writing)

### Requirement: Header text and controls reach contrast in both modes
Header text SHALL reach 4.5:1 against the header background, header icons and the focus ring SHALL reach 3:1, in light and in dark mode. Values for the default option B: light `#121214` on `#3EB0F2` 7.75:1; dark `#F0F6FC` on `#17305C` 11.96:1, focus ring `#3EB0F2` on `#17305C` 5.39:1.

#### Scenario: Header contrast
- **WHEN** the computed text color and background of the header are read in light and in dark mode
- **THEN** the ratio is at least 4.5:1 in both modes

#### Scenario: Hover state
- **WHEN** a header link is hovered in light or dark mode
- **THEN** its text still reaches 4.5:1 and the change is shown by more than color (underline)
- **AND** the hover color is not orange-200 on the sky header (1.78:1 today)

#### Scenario: Focus ring on the header
- **WHEN** a header control receives keyboard focus in dark mode
- **THEN** the ring is visible against the header at 3:1 or more

### Requirement: Header is distinct from the page in both modes
In dark mode, with option B or C, the header SHALL be separated from the page background by a 1 px border of the chrome-400 color, because the header fill alone differs from the page by 1.45:1 (option A, the sky blue, differs by 7.84:1 and needs none). In light mode the header SHALL have a 1 px bottom border of chrome-800, because the sky fill alone differs from the white page by 2.41:1.

#### Scenario: Border
- **WHEN** the dark header is rendered (default option B)
- **THEN** its bottom border is chrome-400 and reaches 3:1 against the page background `#0D1117` (7.84:1) and against the header fill (5.39:1)

#### Scenario: Light header border
- **WHEN** the light header is rendered
- **THEN** its bottom border is chrome-800 and reaches 3:1 against the white page (13.01:1) and against the header fill (5.39:1)

### Requirement: Header, footer and sidebar share chrome roles
The header, the footer and the sidebar SHALL take their colors from the chrome role tokens, in light and dark mode. The footer SHALL NOT use a third blue. By default, unless the owner answers Q4 otherwise, the sidebar is navy (chrome-900) in both modes and not a charcoal unrelated to the chrome family. By default, unless the owner answers Q12 otherwise, the dark footer uses the dark header token and a 1 px chrome-400 top border.

#### Scenario: One chrome family
- **WHEN** the colors of header, footer and sidebar are read in both modes
- **THEN** all are from the chrome tokens (header and footer chrome-400 in light, sidebar chrome-900 by default)
- **AND** `git grep -nE "bg-blue-400|bg-vtherm-dark/90|dark:bg-sky-950" -- components/layout` returns no line

#### Scenario: Dark sidebar edge
- **WHEN** the sidebar is rendered in dark mode next to the page
- **THEN** its edge facing the page has a 1 px chrome-600 border (3.93:1 against the page, 3.42:1 against the sidebar), because the sidebar fill alone differs from the page by 1.15:1
- **AND** in light mode no border is needed (16.49:1)

#### Scenario: Footer links
- **WHEN** a footer link is hovered
- **THEN** it does not turn `#7CFC00` (1.91:1 on the current blue-400 footer)
- **AND** the hover is shown by underline and keeps 4.5:1

### Requirement: Focus rings are measured on each chrome surface
The focus ring of a control in the header, footer or sidebar SHALL reach 3:1 against that surface in light and in dark mode, using a `--focus-ring` value set for the surface. The ring is not ink on a dark surface.

#### Scenario: Ring values
- **WHEN** a control in each surface has keyboard focus
- **THEN** the ring on the light header and footer is ink `#121214` (7.75:1 on chrome-400)
- **AND** the ring on the dark header and footer is chrome-400 (5.39:1 on `#17305C`)
- **AND** the ring on the sidebar is white (16.49:1 on chrome-900)

### Requirement: Dark mode is switched by the system setting
Dark mode SHALL keep following `prefers-color-scheme`. This change SHALL NOT add a manual theme switch.

#### Scenario: Follows the system
- **WHEN** the system setting changes while the page is open
- **THEN** the header, footer and sidebar change with it and no reload is needed

### Requirement: The scrollbar and meta colors follow the chrome
The scrollbar colors in `app/globals.css` and the browser theme color, if one is set, SHALL use chrome tokens and not maroon.

#### Scenario: No maroon scrollbar
- **WHEN** `nav.vtherm-navigation` is rendered in dark mode
- **THEN** its scrollbar thumb is a chrome color
- **AND** `app/globals.css` has no `scrollbar-color` that uses `vtherm-primary`
