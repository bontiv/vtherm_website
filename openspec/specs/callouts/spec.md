# callouts Specification

## Purpose

Defines the one shared Callout component, with two tones and three sizes, so notes, warnings and information panels look the same on every page and are announced correctly to assistive technology.

## Requirements

### Requirement: One Callout component
Every highlighted note or panel that draws attention (information or warning) SHALL be rendered by `components/ui/Callout.tsx`: the 21 variants of design.md D3 (8 amber panels, 7 large blue panels, 2 blue and 3 orange notes in the debugger, 1 sky banner), unless the owner exempts a group (O13). The component SHALL accept `tone` (`info` or `warning`) and `size` (`note`, `section` or `compact`), and optional `icon`, `role` and `className` for layout only. It SHALL NOT accept color props.

#### Scenario: Two tones
- **WHEN** the component is rendered with `tone="info"` and with `tone="warning"`
- **THEN** each takes its background, border, text and icon colors from the callout tokens of `@theme`, in light and dark mode

#### Scenario: Three sizes
- **WHEN** `size="note"`, `size="section"` and `size="compact"` are rendered
- **THEN** `note` has `rounded-xl` and `p-5`, `section` has `rounded-2xl` and `p-6 md:p-8`, and `compact` has `rounded-lg`, `p-3` and `text-sm`, on every page that uses them. The `compact` size exists for the 5 debugger notes (`p-3 rounded-lg text-sm`), which fit neither of the first two; if O13 exempts them instead, this scenario is dropped and the notes are listed in the guard allow-list with that reason

#### Scenario: No hand-written panel
- **WHEN** `git grep -nE 'bg-amber-50\b|bg-blue-50 dark:bg-sky-950|border-blue-200 bg-blue-50|border-orange-300 bg-orange-50|bg-sky-100 dark:bg-vtherm-tertiary' -- app components` is run
- **THEN** the only matches are in `components/ui/Callout.tsx`. On `latest` at `c2e2962` it returns 21 matches in 13 files: 8 amber, 7 large blue, 2 debugger blue, 3 debugger orange, 1 sky banner. The earlier pattern (`bg-amber-50` without a word boundary and amber only) would also have matched `bg-amber-500` at `LogViewer.tsx:21` (a log-level dot) and ignored the orange, sky and debugger notes

### Requirement: Same tone, same look
All callouts of one tone SHALL have identical computed `background-color`, `border-color`, `border-radius` and text color for a given size, whatever the page.

#### Scenario: Warning on two pages
- **WHEN** the "Sections obligatoires" panel of `/fr/quick-start/` and the mandatory note of `/fr/quick-start/trv/` are compared
- **THEN** their computed `background-color` and `border-color` are equal

#### Scenario: Warning in the debugger
- **WHEN** the orange note of `ConfigPanel` in the debugger and the amber panel of `/fr/quick-start/trv/` are compared
- **THEN** their computed `background-color` and `border-color` are equal (the two warm tints merge into one `warning` tone), unless O13 keeps them separate

#### Scenario: Info on two pages
- **WHEN** the Dashboard panel of `/fr/` and the `aside` of `/fr/quick-start/trv/` are compared
- **THEN** their computed `background-color` and `border-color` are equal

### Requirement: Accessible markup
A callout SHALL NOT use color alone to convey its meaning: a warning SHALL have an icon with `aria-hidden="true"` and text that says what it is. `role="alert"` SHALL be kept only for content that appears after load (today: `HacsDownloadAlert`). Text in a callout SHALL reach 4.5:1 against the callout background in light and dark mode.

#### Scenario: Warning without color
- **WHEN** a warning callout is rendered in grayscale
- **THEN** an icon or a text label still identifies it as a warning

#### Scenario: Contrast
- **WHEN** the text color and background of each tone are measured in light and dark mode
- **THEN** every ratio is at least 4.5:1

### Requirement: Call-to-action block and state colors are not callouts
`CtaSection` and the device state colors in `app/[lng]/devices/state-color.css` SHALL keep their own components. They SHALL take their colors from tokens where a token exists, not from hand-written palette classes.

#### Scenario: CTA block unchanged in structure
- **WHEN** the home page is rendered after the callout migration
- **THEN** the closing CTA block still renders `CtaSection` with its title, description and buttons

### Requirement: Content and links are unchanged
Migrating to `Callout` SHALL NOT change text, translation keys, links or heading levels of the migrated blocks.

#### Scenario: Text equality
- **WHEN** the text content of each migrated block is compared before and after
- **THEN** it is equal
