# devices-list Specification

## Purpose

Defines the devices page as a list grouped by support state (compact rows on narrow screens, image-first tiles in a grid from 768 px): the state comes first in each row and never by color alone, the state toggles, brand chips and mobile disclosure, the status messages (count and empty result), and the rule that one shared component (`SupportState`) owns the state icon, word and color. It is the testable form of issue #216.

## Requirements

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
With no filter, the first state heading and at least 3 device rows at 390x844, and at least 4 device tiles (one full grid row) at 1280x800, SHALL be fully visible without scrolling. The notice about missing devices SHALL NOT be above the list.

#### Scenario: Mobile first screen
- **WHEN** `/fr/devices/` is opened at 390x844 and the rows with `getBoundingClientRect()` inside the viewport are counted
- **THEN** the "Supporté" heading and at least 3 rows are fully inside the first 844 px (measured on this branch with `next dev`, light mode, mouse pointer: 3; the first row starts at y 454; 3 rows with the 72 px photo is confirmed by the owner, 2026-12-24: a 72 px photo makes a row at least 97 px; en and de not measured)

#### Scenario: Desktop first screen
- **WHEN** the same count is made at 1280x800
- **THEN** at least 4 tiles (the first grid row) are fully inside the first 800 px (measured: 4, tiles 307 px high starting at y 441, so the row ends at 748; 1920x1080 shows 5 tiles, 324 px high; en and de not measured)

#### Scenario: Page length
- **WHEN** the page height is measured at 390 px wide with no filter
- **THEN** it is at most 9,000 px (today on `latest` 23,169 px; this branch measured 8,418 px at 390x844 (classic scrollbar of 15 px present, clientWidth 375; 8,638 px under touch emulation, where the 44 px buy icon makes rows taller) with `next dev`; at 1280 px wide 6,495 px, at 1390 px 6,842 px and at 1920 px 6,187 px)

### Requirement: Photos are featured, aligned and never leave a blank card
Each device SHALL show its photo in a slot of fixed size set before the image loads: 72 px square below `md`, and from `md` the full tile width at a 4:3 ratio (aspect box, no fixed height). The image SHALL fit inside the slot without cropping (`object-contain`, white box in light mode, an off-white box in dark mode) and SHALL have an empty `alt`, `width`, `height` and `sizes`. The slot SHALL keep its size while the image loads or fails.

#### Scenario: Photo fits
- **WHEN** a photo is not square or fails to load
- **THEN** it is shown whole in its slot and the slot keeps its size

### Requirement: Tiles share grid lines
From `md` the tiles of one grid row SHALL share four rows through CSS subgrid: photo, title, brand and type line, buy link. Each row is as high as the tallest tile needs, so a row that no tile of the grid row fills (no buy link, one-line titles) has no height. The state is a round icon mark on the photo (its word is `sr-only`, after the name, because the group heading says it); below `md` the full badge stays.

#### Scenario: Photo alignment
- **WHEN** the tiles of one grid row are measured at 1280 px and 1920 px wide, with and without a buy link
- **THEN** every photo slot and every title starts at the same x offset in its tile and at the same y within the grid row, and all slots have the same size (measured on the grid rows at 1280 px (18 rows) and 1920 px (15 rows): photo, title, brand line and buy slot start at the same y in every tile of a row; tiles are 247 to 307 px high at 1280 px, the slot 205x153; at 1920 px the slot is 259x194)

#### Scenario: Wide screens use the width
- **WHEN** the page is shown at 1280 px and at 1920 px wide
- **THEN** the list has 2 columns from 768 px, 3 from 1024 px, 4 from 1280 px and 5 from 1536 px, and the tiles fill the content width (measured at 1280 px: four tiles of 231 px; at 1920 px: five tiles of 285 px, more than the 220 px floor; four columns there would give 360 px tiles, a 334x251 photo and a page of 8,035 px against 6,187 px; 5 columns at 1920 px confirmed by the owner, 2026-12-24)

#### Scenario: No layout shift
- **WHEN** the page loads with a cold cache
- **THEN** CLS is at most 0.01 and no tile or row changes height when its image loads (measured with `next dev`: CLS 0, LCP 232 ms at 390 px; Lighthouse not run)

#### Scenario: Photos are local
- **WHEN** `devicesdb/devices.json` is read
- **THEN** every `img` is a local path to a file under `public/`, none is an `http` URL, and `devicesdb/image-sources.json` gives the original URL and host of each copied photo (`tests/devices/device-images.test.ts`; owner decision 2026-12-24)

#### Scenario: Slot kept
- **WHEN** an image file cannot be decoded
- **THEN** the tile keeps its height and its slot, and the name and the state stay readable (the slot has a fixed size; not tested with a broken file)

#### Scenario: No double reading
- **WHEN** a screen reader reads a tile
- **THEN** the device name is read once

#### Scenario: Odd aspect ratios
- **WHEN** a photo is not square (on staging 6 of the 68 device photos measured are: from 0.80 to 6.76, for example 960x142 and 960x207)
- **THEN** it is shown whole inside the slot, with empty bands, and is not cropped

### Requirement: Buy links stay reachable
A device that has an `affiliate` link for the language SHALL keep a buy link, separate from the row link. Below `md` it MAY show the cart icon only, and its name SHALL stay available to assistive technology (`sr-only` text). It SHALL be at least 44 px high and wide on coarse pointers.

#### Scenario: Icon only on narrow screens
- **WHEN** the page is read below 768 px
- **THEN** the buy link shows the cart icon, has the accessible name "Acheter", and is a target of at least 44 px with touch emulation (measured at 390 px with `pointer: coarse`: tile links 44 px high or more, the 29 buy links 44x44, the 5 buttons 44 px high or more)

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

### Requirement: Targets, contrast and order
Every interactive element of the list SHALL be at least 44 px high (the buy link also 44 px wide) on coarse pointers (`pointer-coarse:` variant) and at least 24 px high otherwise. Text SHALL have a contrast of at least 4.5:1 and icons and control borders at least 3:1, in light and dark mode. The Tab order SHALL equal the visual order, and the focus ring SHALL be the `--focus-ring` color.

#### Scenario: Touch targets
- **WHEN** the row link, buy link, state toggle, brand chip, filter button, fields and reset button are measured at 390 px wide with touch emulation (`pointer: coarse`)
- **THEN** each has a height of at least 44 px (with a mouse the minimum is 24 px)

#### Scenario: Separate links
- **WHEN** a row is inspected
- **THEN** the row link and the buy link are separate elements (no link inside a link)

#### Scenario: State contrast
- **WHEN** the text and the icon of each of the four states are measured with `getComputedStyle` in light and dark mode
- **THEN** the text reaches 4.5:1 on its background and the icon 3:1 (design measures on the pill: 7.22, 6.28, 7.92 and 5.70:1; the round mark of the list tile, measured in the browser from rendered colours at 1280 px: icon on disc 10.24, 8.90, 11.24 and 8.09:1 in light mode and 7.22, 9.09, 6.62 and 10.22:1 in dark mode for supported, community, partially and unsupported; in dark mode the mark has an opaque `slate-900` backing, disc against the photo box 6.37, 8.03, 5.84 and 9.03:1, backing against the box 14.46:1)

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
