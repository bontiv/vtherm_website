# home-page-structure Specification

## Purpose

Defines how many boxed elements the home page has, the order and number of its sections, its heading order, a page-height budget at 1280x800 and 390x844, and what must stay reachable in English, French and German, so that the heating-type chooser reads as the main element and the rest of the page is lighter.

A requirement that ends with "Default of Qn" follows the recommended answer to Open Question n of `design.md`. It is revised when the owner answers differently. A requirement without that line does not depend on an open question.

Terms used below, with the measuring rules in `design.md` ("Measuring script"):

- **Tinted panel**: a `section` with a non-transparent background colour or a background image and a border radius of at least 12 px.
- **Content box**: an element inside `main` with a visible border or a non-transparent fill, a border radius of at least 8 px and a height above 40 px, other than an `img`, an `svg` descendant or a `button`, an icon chip (width and height both at most 48 px) or a button face (the only child of an `a`, as in the `Button` component).
- **Hero**: the first section of the page. Its content is specified by the change `home-first-viewport` and is excluded from the counts below.
- **Height below the hero**: `document.documentElement.scrollHeight` minus the height of the hero, and minus the height of any hero image block that `home-first-viewport` puts outside the hero on mobile (its measured height is reported in that change's PR).

## Requirements

### Requirement: One boxed element
Below the hero, the home page SHALL contain exactly one tinted panel, the heating-type chooser, and no other content box. The tiles inside that panel SHALL NOT be content boxes. Default of Q1.

#### Scenario: Count of tinted panels
- **WHEN** the page `/<lng>/` is loaded in `en`, `fr` and `de`, at 1280x800 and at 390x844, in light and in dark mode
- **THEN** exactly one tinted panel is found below the hero
- **AND** it is the section that contains the `h2` of the heating-type chooser

#### Scenario: Count of content boxes
- **WHEN** content boxes are counted below the hero with the measuring script
- **THEN** the count is 1
- **AND** the baseline measured on staging on 2026-12-23, with the press section on, was 18 in `fr` and 16 in `en` and `de` after the exclusions (3 panels, 4 heating tiles, 6 feature cards, 2 tool tiles, and the press cards of the page language: 3 in `fr`, 1 in `en` and `de`; the other press cards sit in a closed `details` and have no box) and 26 and 24 before them (plus 6 icon chips and 2 button faces)
- **AND** with the press section off (what production serves, `FEATURE_PRESS_REFERENCES=false`) the baseline is 15

#### Scenario: No card in a card
- **WHEN** the heating-type panel is inspected
- **THEN** none of its four links has its own border or its own filled background
- **AND** each link keeps a visible hover state and a visible keyboard focus indicator

#### Scenario: Quick-start tiles are not changed by this requirement
- **WHEN** the page `/<lng>/quick-start/` is loaded
- **THEN** its four heating-type tiles keep their border and background

### Requirement: Section order
The home page SHALL render its sections in this order: hero, heating types, VTherm Dashboard, main features, why and installation, community tools, press references, back to top. The press references section SHALL be rendered only when it is rendered today (feature flag). The page SHALL NOT render a closing call-to-action block. Default of Q3 (no closing block) and Q5 (Dashboard section kept).

#### Scenario: Order in the three languages
- **WHEN** the `h2` elements of `/en/`, `/fr/` and `/de/` are listed in document order
- **THEN** they are, in that order: heating types, VTherm Dashboard, main features, why and installation, community tools and, when the flag is on, press references
- **AND** there are 5 `h2` without the press section and 6 with it (baseline: 7 without, 8 with)

#### Scenario: No closing panel
- **WHEN** the home page is loaded
- **THEN** no `CtaSection` is rendered on it
- **AND** `CtaSection` is still rendered on the four quick-start tutorials and the three comparison pages

### Requirement: Dashboard section without a box
The VTherm Dashboard section SHALL keep its heading, its text, its link to `/plugins/#bontiv/vtherm_dashboard` and its localized screenshot with alternative text, and SHALL NOT be a tinted panel or a content box. Default of Q5.

#### Scenario: Dashboard section content
- **WHEN** the Dashboard section is inspected in `en`, `fr` and `de`
- **THEN** it has one `h2`, one paragraph, one link and one image with a non-empty `alt`
- **AND** the section has a transparent background and no border

### Requirement: Three feature rows
The main features section SHALL present the six documented features as three text rows, without box, without icon chip and without a grid of equal cards. Each row SHALL have one `h3`, one paragraph and exactly two links, each to the documentation page that the corresponding card links to today. At 390x844 each of these links, and the link to `/versus/`, SHALL have a clickable height of at least 44 px. Default of Q2.

#### Scenario: Rows and links
- **WHEN** the main features section is inspected
- **THEN** it contains three `h3` and no more
- **AND** its links include `/docs/algorithms/`, `/docs/feature-window/`, `/docs/feature-presence/`, `/docs/feature-power/`, `/docs/feature-central-boiler/` and `/docs/feature-heating-failure-detection/`, each once, plus `/versus/`
- **AND** the link label "Learn more" is not repeated six times; each link label names its target

#### Scenario: Touch targets of the rows
- **WHEN** the links of the main features section are measured at 390x844
- **THEN** each of the six documentation links and the `/versus/` link is at least 44 px tall

#### Scenario: No fact lost
- **WHEN** the three row paragraphs are compared with the six card descriptions of the baseline in the same language
- **THEN** every behaviour stated in a baseline description (for example "Auto-TPI learns each room's coefficients", "detected by a sensor or by a sudden temperature drop", "switched off by priority", "an alert flags heating that does not heat") appears in a row
- **AND** the owner has approved the English text of the three rows
- **AND** this scenario is dropped, and the limit of the next scenario changes, if the owner answers Q8 with the shortened rows

#### Scenario: Shorter section
- **WHEN** the height of the main features section is measured at 390x844
- **THEN** it is at most 65% of its baseline in the same language (baseline `/fr/` 2,416 px, `/en/` 2,222 px, `/de/` 2,406 px; limit 1,570, 1,444 and 1,563 px)
- **AND** the measured text heights behind this limit are in `design.md` ("Feature rows, measured")

### Requirement: Why and installation in one column
The home page SHALL present "Why use Versatile Thermostat?" and "Easy Installation" in one column inside one section, under one `h2`, with the installation heading as an `h3`. The section SHALL link to `/docs/creation/` (the configuration guide) and to `/docs/installation/` (the installation guide). Default of Q4 (both texts kept).

#### Scenario: One column, one h2
- **WHEN** the section is inspected at 1280x800
- **THEN** its text content is in one column
- **AND** it contains one `h2` and one `h3`, and both texts (`why-explain`, `easy-install-explain`) are present

#### Scenario: Installation guide still reachable
- **WHEN** the internal links of the page are listed
- **THEN** `/docs/installation/` and `/docs/creation/` are each present

### Requirement: Tools and press without boxes
The community tools section and the press references section SHALL present their items as plain rows that are not content boxes. Each row SHALL remain a link with a visible link affordance (arrow icon or link colour), a visible keyboard focus indicator and, at 390x844, a clickable height of at least 44 px. Default of Q6.

#### Scenario: Plain rows
- **WHEN** the two sections are inspected
- **THEN** none of their items is a content box
- **AND** each item is an `a` element with accessible text, whose height at 390x844 is at least 44 px

#### Scenario: Press section unchanged in content
- **WHEN** the press section is rendered (flag on)
- **THEN** each reference keeps its logo (with empty `alt` as today), type label, title, source and date
- **AND** the "In other languages" `details` element still opens and closes by keyboard

### Requirement: No repeated install path or Dashboard block
The home page SHALL offer an install action at most twice (the install badge of the hero and the link to `/docs/installation/`) and SHALL render the VTherm Dashboard block at most once. A link to `/docs/creation/` is a configuration guide, not an install action, and is not counted. Default of Q3 (the closing block, which held two of the install actions, is removed).

#### Scenario: Install links
- **WHEN** links to `/quick-start/`, `/docs/installation/` and the HACS badge are counted in `main`, outside the four heating-type tiles
- **THEN** there are at most 2 install actions (the hero badge and the installation guide link), and no button duplicating them
- **AND** the baseline had 3 (the hero badge, the closing "Quick start" button and the closing "Installation" button), plus the configuration guide link of "Easy Installation", which is not counted

#### Scenario: Dashboard block once
- **WHEN** the page text is searched for the `dashboard.desc` text of the language
- **THEN** it occurs once

### Requirement: Heading order
The home page SHALL have exactly one `h1`, and its headings SHALL never skip a level: every `h3` follows an `h2`, and there is no `h4` without an `h3`. Every section SHALL have exactly one `h2`, except the hero.

#### Scenario: Outline
- **WHEN** the headings `h1` to `h4` are listed in document order in `en`, `fr` and `de`
- **THEN** the first is the only `h1`
- **AND** no heading is more than one level deeper than the one before it
- **AND** the section "Why and installation" has one `h2` followed by one `h3`

### Requirement: Page height budget
The height below the hero SHALL stay within these limits in `en`, `fr` and `de`, with the press section on and with it off. Because the hero is subtracted, the limits do not depend on the hero of `home-first-viewport`. Default of Q8.

| Size | Limit below the hero | Baseline `/fr/` | Baseline `/en/` | Baseline `/de/` |
|---|---|---|---|---|
| 390x844 | at most 6,150 px | 7,999 | 7,416 | 7,810 |
| 1280x800 | at most 3,500 px | 4,154 | 3,898 | 4,007 |

#### Scenario: Mobile budget
- **WHEN** the height below the hero is measured at 390x844 in the three languages
- **THEN** each value is at most 6,150 px
- **AND** the estimate is about 6,050 / 5,625 / 5,940 px (a margin of about 100 px in `fr`) (`fr` / `en` / `de`)

#### Scenario: Desktop budget
- **WHEN** the height below the hero is measured at 1280x800 in the three languages
- **THEN** each value is at most 3,500 px
- **AND** the estimate is about 3,380 / 3,210 / 3,320 px (rough: arithmetic estimates, not measurements; there is no desktop table like the mobile one)

#### Scenario: Where the baselines come from
- **WHEN** a baseline of the table is recomputed
- **THEN** it is the staging `scrollHeight` (390x844: 8,584, 7,968, 8,362; 1280x800: 4,566, 4,310, 4,419) minus the hero (390x844: 585, 552, 552; 1280x800: 412), with the press section on
- **AND** the hero of `home-first-viewport` is estimated at +164 px at 1280x800 (412 to 576 px) by its review and may add an image block after the heating section on mobile, both subtracted by the definition of "height below the hero"

### Requirement: No loss of content or links in the three languages
Every internal link target of the baseline home page SHALL still be reachable from the new home page or from the site navigation, and the three `home.json` files SHALL hold the same set of keys. Strings removed from `home.json` SHALL be limited to those the owner approved in `design.md` (Open Question 10). Default of Q10.

#### Scenario: Link targets
- **WHEN** the internal link targets of the baseline are compared with those of the new page
- **THEN** each of `/quick-start/trv/`, `/quick-start/pilot-wire/`, `/quick-start/heat-pump/`, `/quick-start/pellet-stove/`, `/plugins/#bontiv/vtherm_dashboard`, the six `/docs/` pages of the features, `/versus/`, `/docs/creation/`, `/docs/installation/`, `/debugger/` and `/plugins/` is present on the new page
- **AND** `/quick-start/` is reachable from the site navigation (the sidebar entry "Quick start")

#### Scenario: Same keys in three languages
- **WHEN** `public/locales/en/home.json`, `public/locales/fr/home.json` and `public/locales/de/home.json` are compared
- **THEN** they hold exactly the same set of keys

#### Scenario: No missing key
- **WHEN** a Vitest check reads `app/[lng]/page.tsx`, takes every `t('<key>')` call of the `home` namespace (not `common_t`) and looks the key up in the three `home.json` files
- **THEN** it fails and names the key and the file when a key is missing
- **AND** for a template key such as `` t(`heating.${page.key}.title`) `` it checks the part after the placeholder for every child object of the prefix (`heating`)
- **AND** this check replaces "lint finds no missing key": ESLint has no i18n rule, and a missing key renders as the key text instead of failing the build

#### Scenario: German fits
- **WHEN** `/de/` is loaded at 390x844
- **THEN** no text of the changed sections is cut off, overlaps another element or needs horizontal scrolling

### Requirement: Guard against panels coming back
The repository SHALL keep a Vitest check that fails when `app/[lng]/page.tsx` imports `CtaSection` or, in the text from the `{/* Heating types */}` comment to the end of the file, contains more than one `rounded-2xl` panel with a background tint class. The scan starts at the heating-types comment so that the hero of `home-first-viewport` cannot trip it.

#### Scenario: A second panel is added
- **WHEN** a second `rounded-2xl` element with a `bg-` tint class is added below the heating-types comment of `app/[lng]/page.tsx`
- **THEN** `npm test` fails and names the file

#### Scenario: The panel moves into a shared component
- **WHEN** the change `unify-visual-system` (#212, task 4) moves the heating panel into the `Callout` component
- **THEN** the scan is changed in the same PR to count `<Callout` elements in the same part of the file, with the same limit of one

### Requirement: No new colour, dependency or script
The change SHALL use the existing colour tokens and classes, SHALL add no dependency and SHALL add no client-side JavaScript to the home page.

#### Scenario: Dependencies
- **WHEN** `package.json` and `package-lock.json` are compared with `origin/latest` after the last step
- **THEN** they are identical
