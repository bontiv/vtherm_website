## Purpose

Defines the devices page as a list of rows grouped by support state: the state comes first in each row and never by color alone, the state toggles, brand chips and mobile disclosure, the status messages (count and empty result), and the rule that one shared component (`SupportState`) owns the state icon, word and color. It is the testable form of issue #216.

## ADDED Requirements

### Requirement: The support state leads each device
Every device on the devices page SHALL show its support state (`supported`, `community`, `partially` or `unsupported`) as an icon and a translated word, as the first item of its row in reading order and in visual order. The state SHALL NOT be shown by color alone. The icon, the word and the color SHALL come from one shared component (`SupportState`) that the device detail page also uses.

#### Scenario: State is first in the row
- **WHEN** a device row is read in DOM order
- **THEN** the first text of the row link is the state word from `states.<state>`, followed by the device name, the brand and the type

#### Scenario: Not by color alone
- **WHEN** `/fr/devices/` is shown with `filter: grayscale(1)` at 390 px and 1280 px wide
- **THEN** each of the four states can be told apart by its icon shape and its word

#### Scenario: One component
- **WHEN** `app/[lng]/devices/ListDevices.tsx` and `app/[lng]/devices/[slug]/page.tsx` are searched for the class `badge` used with a state (`alert-box` stays on the detail page: `SupportState` replaces only the badge)
- **THEN** the state label is rendered by `SupportState` in both files, and no state label is built from `t('states.' + state)` outside the component

### Requirement: Devices are grouped by state in the data order
The page SHALL render one section per state that has at least one device shown, in the order `supported`, `community`, `partially`, `unsupported`. Each section SHALL have an `h2` with the state word and the number of devices shown, the sentence `status.descriptions.<state>`, and a list of the devices. Inside a section the devices SHALL keep the order of `devicesdb/devices.json`. The page SHALL NOT sort devices on its own.

#### Scenario: No filter
- **WHEN** `/fr/devices/` is opened with no query string
- **THEN** four sections appear, in that order, with 13, 20, 31 and 4 devices (the counts of `devicesdb/devices.json`, which the test reads from the file and does not hard-code)

#### Scenario: Empty section
- **WHEN** the state filter is `community`
- **THEN** one section ("Communautaire", 20) is rendered and the three other sections are absent

#### Scenario: Data order
- **WHEN** `tests/devices/order.test.ts` reads `devicesdb/devices.json`
- **THEN** the file is ordered by state in the order above, then a to z by card name (`title`, or "manufacturer - model"), the rule of `scripts/sort-devices.mjs`, and the test fails otherwise

#### Scenario: Data rule respected
- **WHEN** a change under this capability edits `devicesdb/devices.json`
- **THEN** `npm run sort-devices` has been run and the PR body says so, as `.kiro/steering/data-sort.md` requires

### Requirement: The state is visible in the first screen
With no filter, the first state heading and at least 4 device rows at 390x844, and at least 5 at 1280x800, SHALL be fully visible without scrolling, in `fr`, `en` and `de`. The notice about missing devices SHALL NOT be above the list.

#### Scenario: Mobile first screen
- **WHEN** `/fr/devices/` is opened at 390x844 and the rows with `getBoundingClientRect()` inside the viewport are counted
- **THEN** the "Supporté" heading and at least 4 rows are fully inside the first 844 px (today: 0 cards, and the first card starts at 683 px, measured on staging on 2026-12-24)

#### Scenario: Desktop first screen
- **WHEN** the same count is made at 1280x800
- **THEN** at least 5 rows are fully inside the first 800 px (today: 0 at the 657 px tall viewport measured, 3 cards at 800 px, computed; the arithmetic is in `design.md`, Risks: about 6 rows fit, 8 do not)

#### Scenario: Page length
- **WHEN** the page height is measured at 390 px wide with no filter
- **THEN** it is at most 8,000 px (today 23,169 px, measured on staging on 2026-12-24; the list alone is about 4,600 px, and with the shell, controls, headings and notice the computed page is about 5,550 px plus the footer, under the cap)

### Requirement: Filters keep their URLs and add state toggles and brand chips
The four URL parameters `manufacturer`, `model`, `state` and `type` SHALL keep their names, their values and their parsing (unknown values ignored). The state filter SHALL be four toggle buttons with `aria-pressed`, each showing the state word and the number of devices of that state. Brand chips SHALL exist for each brand (case-insensitive) that has at least 3 devices, with the count, computed from the data. The free-text brand and model fields and the type select SHALL remain.

#### Scenario: Old links still work
- **WHEN** `/fr/devices/?state=partially&type=trv`, `/fr/devices/?manufacturer=moes` and `/fr/devices/?state=nonsense` are opened
- **THEN** the first two show the matching devices with the toggle or chip pressed, and the third shows the unfiltered page

#### Scenario: Toggle writes the URL
- **WHEN** the "Supporté" toggle is pressed, then pressed again
- **THEN** the URL gets `?state=supported`, then loses it, the other parameters are kept, and `aria-pressed` follows

#### Scenario: Chips from data
- **WHEN** the chips are rendered from `devicesdb/devices.json` as it is today
- **THEN** six chips exist: Sonoff 8, Moes 8 (Moes and MOES together), Aqara 6, Tuya 5, Shelly 5 and Eurotronic 3

#### Scenario: Chip and text field agree
- **WHEN** the "Aqara" chip is pressed
- **THEN** `?manufacturer=Aqara` is set, the brand text field shows "Aqara", and 6 devices are listed

#### Scenario: Empty result
- **WHEN** a filter matches no device
- **THEN** a `role="status"` message says that no device matches, a reset button clears the four parameters, and the page does not stay empty without a message

#### Scenario: Result count
- **WHEN** the filters change
- **THEN** the `role="status"` line gives the new number of devices in the active language, with the correct plural

### Requirement: Photos are secondary and never leave a blank card
Each row SHALL reserve a square box for its photo (48 px, 56 px from `md`) before the image loads. The box SHALL keep its size when the image is loading or fails. The image SHALL have an empty `alt`, because the device name is in the same row. The photo SHALL NOT be larger than the box and SHALL NOT come before the state in reading order.

#### Scenario: No layout shift
- **WHEN** Lighthouse runs on `/fr/devices/` (mobile and desktop) with a cold cache
- **THEN** CLS is at most 0.01 and no row changes height when its image loads

#### Scenario: Failing image
- **WHEN** an image URL returns an error
- **THEN** the row keeps its height and its box, and the name and the state stay readable

#### Scenario: No double reading
- **WHEN** a screen reader reads a row
- **THEN** the device name is read once

### Requirement: Targets, contrast and order
Every interactive element of the list SHALL be at least 44 px high on coarse pointers (`pointer-coarse:` variant) and at least 24 px high otherwise. Text SHALL have a contrast of at least 4.5:1 and icons and control borders at least 3:1, in light and dark mode. The Tab order SHALL equal the visual order, and the focus ring SHALL be the `--focus-ring` color.

#### Scenario: Touch targets
- **WHEN** the row link, buy link, state toggle, brand chip, filter button, fields and reset button are measured at 390 px wide with touch emulation (`pointer: coarse`)
- **THEN** each has a height of at least 44 px (with a mouse the minimum is 24 px)

#### Scenario: Separate links
- **WHEN** a row is inspected
- **THEN** the row link and the buy link are separate elements (no link inside a link)

#### Scenario: State contrast
- **WHEN** the text and the icon of each of the four states are measured with `getComputedStyle` in light and dark mode
- **THEN** the text reaches 4.5:1 on its background and the icon 3:1 (light mode today, measured on the pill: 7.22, 6.28, 7.92 and 5.70:1; dark mode not measured)

#### Scenario: Keyboard
- **WHEN** a keyboard user presses Tab from the first toggle
- **THEN** focus visits the toggles, the filter controls and then the rows in screen order, each with a visible ring, and Space or Enter changes a toggle

#### Scenario: Headings
- **WHEN** the heading outline of the page is read
- **THEN** it is one `h1` followed by `h2` elements for the state sections, with no `h3` for devices

### Requirement: Same page in three languages
Every new string SHALL exist in `public/locales/en/devices.json`, `fr/devices.json` and `de/devices.json` with the same keys. The wording of the four state labels SHALL stay unchanged unless the owner decides otherwise.

#### Scenario: Key parity
- **WHEN** `tests/devices/i18n.test.ts` compares the key sets of the three files
- **THEN** they are equal (`de` first gets `contributing`, task 1.2, so the test passes on day one), and plural keys have the forms each language needs

#### Scenario: Longest labels
- **WHEN** the state toggles are shown at 390 px wide in fr, en and de, with touch emulation (`pointer: coarse`)
- **THEN** each toggle label stays on at most 2 lines and keeps a 44 px target
