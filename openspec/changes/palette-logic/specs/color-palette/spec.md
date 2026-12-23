# Spec Delta

## Purpose

Defines the color roles of the website, the token values derived from the logo, the contrast each role pair must reach in light and dark mode, and the rule that pages take colors from the roles and not from the raw Tailwind palette or hex literals.

## ADDED Requirements

### Requirement: Colors are defined as roles in one place
The site SHALL define its colors as named role tokens in the `@theme` block of `app/globals.css`: chrome (header, footer, sidebar, links, focus), action (primary button), heat (heating-related accents), status (success, warning, danger, info) and neutral (background, foreground, muted foreground, surface, border). Each role that changes in dark mode SHALL define its dark value next to its light value in `app/globals.css`.

#### Scenario: Roles exist
- **WHEN** `app/globals.css` is read
- **THEN** it defines a token for each role listed above
- **AND** each status role has a text color and a background color

#### Scenario: Dark values live with the light values
- **WHEN** a role has a different value in dark mode
- **THEN** the dark value is set in the `@variant dark` block of `app/globals.css`
- **AND** no component file re-declares it with a `dark:` palette class

### Requirement: Brand colors come from the logo
The chrome blue and the heat orange SHALL be taken from the logo `public/logo.webp`. The logo gradient stops are blue `#4BBFF8`, `#368BEC`, `#3055E1` and orange `#FF9918`, `#FF7C14`, `#FD5314`, read from the file. The brand tokens SHALL be chrome-400 `#3EB0F2`, chrome-600 `#306BE5`, heat-500 `#FF7C14`, or the final values the owner chooses (see Open Questions in `design.md`). The site SHALL NOT use `#800000`.

#### Scenario: No maroon
- **WHEN** `git grep -nEi "800000|vtherm-primary" -- app components lib` is run after the last migration step
- **THEN** it returns no line

#### Scenario: Orange matches the logo hue
- **WHEN** the heat tokens are compared with the logo orange
- **THEN** each heat token has a hue within 12 degrees of 26 degrees (the logo orange mid stop `#FF7C14`)

### Requirement: Every role pair meets WCAG contrast in both modes
Every text and background pair listed in `design.md`, "Proposed palette", SHALL reach at least 4.5:1 for text and 3:1 for icons, borders of controls and focus rings, in light mode and in dark mode. White text SHALL NOT be placed on the heat orange fill (`#FF7C14`, 2.58:1); the action fill SHALL carry the ink color `#121214` (7.26:1).

#### Scenario: Token contrast test
- **WHEN** the test `tests/design/palette.test.ts` reads the token values from `app/globals.css` and computes the WCAG contrast ratio of each pair listed in its table
- **THEN** every text pair is at least 4.5:1 and every non-text pair is at least 3:1, in light and in dark values
- **AND** the test fails with the pair name when a token change breaks a pair

#### Scenario: Links on the tinted surface
- **WHEN** a link is shown on the chrome-100 tint (`#E7EFF9`)
- **THEN** its color is chrome-700 `#2757C7` (5.53:1), not `#306BE5` (4.15:1)

### Requirement: Action color and link color are different roles
The primary button SHALL use the action role (heat orange fill with ink text). Links, focus rings and selection SHALL use the chrome blue. Orange SHALL NOT be used for links, and blue SHALL NOT be used for a primary button fill.

#### Scenario: Primary button
- **WHEN** a primary button is rendered in light or dark mode
- **THEN** its computed background is the action token and its text is the on-action token
- **AND** the contrast between them is at least 7:1

#### Scenario: Link
- **WHEN** a link in page content is rendered in light mode
- **THEN** its color is the link token (blue family) and it is underlined or otherwise marked by more than color

### Requirement: Status colors carry a word or an icon
Success, warning, danger and info colors SHALL be used only for states. A state shown with a status color SHALL also show text or an icon with an accessible name, so the state is not conveyed by color alone. Status colors SHALL NOT be used as brand or decoration colors.

#### Scenario: Status pair contrast
- **WHEN** each status text and background pair is measured
- **THEN** light pairs are at least 5.9:1 and dark pairs at least 8:1 (values in `design.md`)

#### Scenario: State without color
- **WHEN** the page is rendered in grayscale
- **THEN** each state badge and each callout still shows its state as text or icon

### Requirement: Off-token colors are not used
After the last migration step, application code under `app`, `components` and `lib` SHALL NOT use Tailwind palette classes of any family other than `slate` (the neutral scale), and SHALL NOT use hex, `rgb()`, `hsl()` or `oklch()` literals outside `app/globals.css` and one named file for chart series colors. Raw `slate-*` classes SHALL be limited to neutral text, border and surface roles.

#### Scenario: Palette classes
- **WHEN** `git grep -ohE "\b(gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900|950)\b" -- app components lib | wc -l` is run
- **THEN** the count is 0 (346 at the time of writing)

#### Scenario: Hex literals
- **WHEN** `git grep -ohE "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' ':!lib/chart-colors.ts'` is run
- **THEN** it returns no line (122 outside `app/globals.css` at the time of writing)

#### Scenario: Guard in CI
- **WHEN** a pull request adds an off-token color
- **THEN** `npm test` fails and names the file and the class or literal
- **AND** the allowlist in the test only shrinks between steps

### Requirement: Intermediate steps do not regress
Each migration step SHALL NOT raise the count of palette classes outside `slate` or of hex literals above the value recorded in the previous step, and SHALL record the new counts in its pull request.

#### Scenario: Counts recorded
- **WHEN** a migration pull request is opened
- **THEN** its body quotes the two `git grep` counts before and after

### Requirement: Same colors in light and dark across pages
The header, footer and sidebar SHALL use the same chrome roles on every page that uses the site shell. A page SHALL NOT define its own header, footer or sidebar colors.

#### Scenario: Shell colors equal across pages
- **WHEN** the computed `background-color` of the header, footer and sidebar is read on `/en/`, `/fr/quick-start/`, `/fr/devices/`, `/fr/plugins/`, `/fr/debugger/` and the 404 page, at 390 and 1280 px, in light and in dark mode
- **THEN** each of the three values is identical across the pages for a given mode

### Requirement: Visual check at both sizes and both modes
Before a migration pull request leaves draft, screenshots of the pages it touches SHALL be taken at 390x844 and 1280x800, in light and in dark mode, and attached to the pull request.

#### Scenario: Screenshot set
- **WHEN** a migration pull request is ready for review
- **THEN** it contains four screenshots (2 sizes x 2 modes) of each touched page
- **AND** no text is clipped and no text is lower than the contrast values above
