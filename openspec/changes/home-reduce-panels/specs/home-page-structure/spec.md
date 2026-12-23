# Spec Delta

## Purpose

Defines how many boxed elements the home page has, the order and number of its sections, its heading order, a page-height budget at 1280x800 and 390x844, and what must stay reachable in English, French and German, so that the heating-type chooser reads as the main element and the rest of the page is lighter.

Terms used below, with the measuring rules in `design.md` ("Measuring script"):

- **Tinted panel**: a `section` with a non-transparent background colour or a background image and a border radius of at least 12 px.
- **Content box**: an element inside `main` with a visible border or a non-transparent fill, a border radius of at least 8 px and a height above 40 px, other than an `img`, an `svg` descendant or a `button`.
- **Hero**: the first section of the page. Its content is specified by the change `home-first-viewport` and is excluded from the counts below.

## ADDED Requirements

### Requirement: One boxed element
Below the hero, the home page SHALL contain exactly one tinted panel, the heating-type chooser, and no other content box. The tiles inside that panel SHALL NOT be content boxes.

#### Scenario: Count of tinted panels
- **WHEN** the page `/<lng>/` is loaded in `en`, `fr` and `de`, at 1280x800 and at 390x844, in light and in dark mode
- **THEN** exactly one tinted panel is found below the hero
- **AND** it is the section that contains the `h2` of the heating-type chooser

#### Scenario: Count of content boxes
- **WHEN** content boxes are counted below the hero with the measuring script
- **THEN** the count is 1
- **AND** the baseline measured on staging on 2026-12-23 was 20 (3 panels, 4 heating tiles, 6 feature cards, 2 tool tiles, 5 press cards)

#### Scenario: No card in a card
- **WHEN** the heating-type panel is inspected
- **THEN** none of its four links has its own border or its own filled background
- **AND** each link keeps a visible hover state and a visible keyboard focus indicator

#### Scenario: Quick-start tiles are not changed by this requirement
- **WHEN** the page `/<lng>/quick-start/` is loaded
- **THEN** its four heating-type tiles keep their border and background

### Requirement: Section order
The home page SHALL render its sections in this order: hero, heating types, VTherm Dashboard, main features, why and installation, community tools, press references, back to top. The press references section SHALL be rendered only when it is rendered today (feature flag). The page SHALL NOT render a closing call-to-action block.

#### Scenario: Order in the three languages
- **WHEN** the `h2` elements of `/en/`, `/fr/` and `/de/` are listed in document order
- **THEN** they are, in that order: heating types, VTherm Dashboard, main features, why and installation, community tools and, when the flag is on, press references
- **AND** there are 5 `h2` without the press section and 6 with it (baseline: 8)

#### Scenario: No closing panel
- **WHEN** the home page is loaded
- **THEN** no `CtaSection` is rendered on it
- **AND** `CtaSection` is still rendered on the four quick-start tutorials and the three comparison pages

### Requirement: Dashboard section without a box
The VTherm Dashboard section SHALL keep its heading, its text, its link to `/plugins/#bontiv/vtherm_dashboard` and its localized screenshot with alternative text, and SHALL NOT be a tinted panel or a content box.

#### Scenario: Dashboard section content
- **WHEN** the Dashboard section is inspected in `en`, `fr` and `de`
- **THEN** it has one `h2`, one paragraph, one link and one image with a non-empty `alt`
- **AND** the section has a transparent background and no border

### Requirement: Three feature rows
The main features section SHALL present the six documented features as three text rows, without box, without icon chip and without a grid of equal cards. Each row SHALL have one `h3`, one paragraph and exactly two links, each to the documentation page that the corresponding card links to today.

#### Scenario: Rows and links
- **WHEN** the main features section is inspected
- **THEN** it contains three `h3` and no more
- **AND** its links include `/docs/algorithms/`, `/docs/feature-window/`, `/docs/feature-presence/`, `/docs/feature-power/`, `/docs/feature-central-boiler/` and `/docs/feature-heating-failure-detection/`, each once, plus `/versus/`
- **AND** the link label "Learn more" is not repeated six times; each link label names its target

#### Scenario: No fact lost
- **WHEN** the three row paragraphs are compared with the six card descriptions of the baseline in the same language
- **THEN** every behaviour stated in a baseline description (for example "Auto-TPI learns each room's coefficients", "detected by a sensor or by a sudden temperature drop", "switched off by priority", "an alert flags heating that does not heat") appears in a row
- **AND** the owner has approved the English text of the three rows

#### Scenario: Shorter section
- **WHEN** the height of the main features section is measured at 390x844
- **THEN** it is at most 40% of its baseline in the same language (baseline `/fr/` 2,416 px, `/en/` 2,222 px, `/de/` 2,406 px)

### Requirement: Why and installation in one column
The home page SHALL present "Why use Versatile Thermostat?" and "Easy Installation" in one column inside one section, under one `h2`, with the installation heading as an `h3`. The section SHALL link to `/docs/creation/` and to `/docs/installation/`.

#### Scenario: One column, one h2
- **WHEN** the section is inspected at 1280x800
- **THEN** its text content is in one column
- **AND** it contains one `h2` and one `h3`, and both texts (`why-explain`, `easy-install-explain`) are present

#### Scenario: Installation guide still reachable
- **WHEN** the internal links of the page are listed
- **THEN** `/docs/installation/` and `/docs/creation/` are each present

### Requirement: Tools and press without boxes
The community tools section and the press references section SHALL present their items as plain rows that are not content boxes. Each row SHALL remain a link with a visible link affordance (arrow icon or link colour), a visible keyboard focus indicator and, at 390x844, a clickable height of at least 44 px.

#### Scenario: Plain rows
- **WHEN** the two sections are inspected
- **THEN** none of their items is a content box
- **AND** each item is an `a` element with accessible text, whose height at 390x844 is at least 44 px

#### Scenario: Press section unchanged in content
- **WHEN** the press section is rendered (flag on)
- **THEN** each reference keeps its logo (with empty `alt` as today), type label, title, source and date
- **AND** the "In other languages" `details` element still opens and closes by keyboard

### Requirement: No repeated install path or Dashboard block
The home page SHALL offer the installation path at most twice (the install action of the hero, and the installation link of the "Why and installation" section) and SHALL render the VTherm Dashboard block at most once.

#### Scenario: Install links
- **WHEN** links to `/quick-start/`, `/docs/installation/`, `/docs/creation/` and the HACS badge are counted outside the four heating-type tiles
- **THEN** there are at most 2 install actions (the hero badge and the installation guide link), and no button duplicating them
- **AND** the baseline had 4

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
The page height SHALL stay within these limits in `en`, `fr` and `de`, measured with `document.documentElement.scrollHeight`, with the press section on and with it off. The limits assume the hero of `home-first-viewport` is not larger than today's hero by more than 150 px.

| Size | Limit | Baseline `/fr/` | Baseline `/en/` | Baseline `/de/` |
|---|---|---|---|---|
| 390x844 | at most 6,000 px | 8,584 | 7,968 | 8,362 |
| 1280x800 | at most 3,800 px | 4,566 | 4,310 | 4,419 |

#### Scenario: Mobile budget
- **WHEN** the page is measured at 390x844 in the three languages
- **THEN** each height is at most 6,000 px

#### Scenario: Desktop budget
- **WHEN** the page is measured at 1280x800 in the three languages
- **THEN** each height is at most 3,800 px

### Requirement: No loss of content or links in the three languages
Every internal link target of the baseline home page SHALL still be reachable from the new home page or from the site navigation, and the three `home.json` files SHALL hold the same set of keys. Strings removed from `home.json` SHALL be limited to those the owner approved in `design.md` (Open Question 10).

#### Scenario: Link targets
- **WHEN** the internal link targets of the baseline are compared with those of the new page
- **THEN** each of `/quick-start/trv/`, `/quick-start/pilot-wire/`, `/quick-start/heat-pump/`, `/quick-start/pellet-stove/`, `/plugins/#bontiv/vtherm_dashboard`, the six `/docs/` pages of the features, `/versus/`, `/docs/creation/`, `/docs/installation/`, `/debugger/` and `/plugins/` is present on the new page
- **AND** `/quick-start/` is reachable from the site navigation (the sidebar entry "Quick start")

#### Scenario: Same keys in three languages
- **WHEN** `public/locales/en/home.json`, `public/locales/fr/home.json` and `public/locales/de/home.json` are compared
- **THEN** they hold exactly the same set of keys
- **AND** no key used by `app/[lng]/page.tsx` is missing in any of them

#### Scenario: German fits
- **WHEN** `/de/` is loaded at 390x844
- **THEN** no text of the changed sections is cut off, overlaps another element or needs horizontal scrolling

### Requirement: Guard against panels coming back
The repository SHALL keep a Vitest check that fails when `app/[lng]/page.tsx` imports `CtaSection` or contains more than one `rounded-2xl` panel with a background tint class.

#### Scenario: A second panel is added
- **WHEN** a second `rounded-2xl` element with a `bg-` tint class is added to `app/[lng]/page.tsx`
- **THEN** `npm test` fails and names the file

### Requirement: No new colour, dependency or script
The change SHALL use the existing colour tokens and classes, SHALL add no dependency and SHALL add no client-side JavaScript to the home page.

#### Scenario: Dependencies
- **WHEN** `package.json` and `package-lock.json` are compared with `origin/latest` after the last step
- **THEN** they are identical
