# callouts Specification

## Purpose

One Callout component for information and warning panels, so the same tone looks the same on every page.

## Requirements

### Requirement: One Callout component
Every highlighted note or panel that draws attention (information or warning) SHALL be rendered by `components/ui/Callout.tsx`: including the compact notes of the debugger and the devices banner. The component SHALL accept `tone` (`info` or `warning`) and `size` (`note`, `section` or `compact`), and optional `icon`, `role` and `className` for layout only. It SHALL NOT accept color props.

#### Scenario: Two tones
- **WHEN** the component is rendered with `tone="info"` and with `tone="warning"`
- **THEN** each takes its background, border, text and icon colors from the `info` or `warning` tokens of `@theme` (`--color-info`, `--color-info-bg`, `--color-warning`, `--color-warning-bg`), in light and dark mode

#### Scenario: Three sizes
- **WHEN** `size="note"`, `size="section"` and `size="compact"` are rendered
- **THEN** `note` has `rounded-xl` and `p-5`, `section` has `rounded-2xl` and `p-6 md:p-8`, and `compact` has `rounded-lg`, `p-3` and `text-sm`, on every page that uses them. The `compact` size is used by the debugger notes, which fit neither of the first two

#### Scenario: No hand-written panel
- **WHEN** `git grep -nE 'bg-amber-50\b|bg-blue-50 dark:bg-sky-950|border-blue-200 bg-blue-50|border-orange-300 bg-orange-50|bg-sky-100 dark:bg-vtherm-tertiary' -- app components` is run
- **THEN** the only matches are in `components/ui/Callout.tsx`; the guard test `tests/design/visual-system.test.ts` runs the same check

### Requirement: Same tone, same look
All callouts of one tone SHALL have identical computed `background-color`, `border-color`, `border-radius` and text color for a given size, whatever the page.

#### Scenario: Warning on two pages
- **WHEN** the "Sections obligatoires" panel of `/fr/quick-start/` and the mandatory note of `/fr/quick-start/trv/` are compared
- **THEN** their computed `background-color` and `border-color` are equal

#### Scenario: Warning in the debugger
- **WHEN** the orange note of `ConfigPanel` in the debugger and the amber panel of `/fr/quick-start/trv/` are compared
- **THEN** their computed `background-color` are equal (the two warm tints are one `warning` tone). Their border colors differ by size: `note` and `section` use `border-warning/30`, `compact` uses the solid `border-warning`

#### Scenario: Info on two pages
- **WHEN** the Dashboard panel of `/fr/` and the `aside` of `/fr/quick-start/trv/` are compared
- **THEN** their computed `background-color` and `border-color` are equal

### Requirement: Accessible markup
A callout SHALL NOT use color alone to convey its meaning: its text SHALL say what it is. A `note` or `compact` callout SHALL have an icon with `aria-hidden="true"`; a `section` callout (titled block with a heading) has no icon, its title identifies it. `role="alert"` SHALL be kept only for content that appears after load (for example `HacsDownloadAlert`). Text in a callout SHALL reach 4.5:1 against the callout background in light and dark mode.

#### Scenario: Warning without color
- **WHEN** a warning callout is rendered in grayscale
- **THEN** an icon (`note`, `compact`) or the title text (`section`) still identifies it as a warning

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
