# home-first-viewport Specification

## Purpose

Defines what the home page shows without scrolling, on a 1280x800 desktop and a 390x844 phone, and the loading and stability budget of that first screen, so that a visitor sees the way to choose a heating type before any scroll, and, on desktop, the product too.

On mobile the default does not show the product in the first screen (Open Question 6): the image sits after the heating-type section, which puts it far below the fold (about y 2000 once the band is removed; 2,734 today). The expectation of issue #213 ("a visitor sees a result in the first viewport") therefore holds on desktop only. On mobile the first screen shows the heating-type chooser and the proof line instead. The owner can choose the alternative of Open Question 6 (image above the title) to meet the expectation on mobile, at the cost of pushing the chooser below the first screen.

Choices that belong to the owner are not fixed here. Each requirement that depends on one names the Open Question of `design.md` and states the default that applies until the owner answers.

## Requirements

### Requirement: Product image in the first viewport on desktop
At 1280x800 the home page SHALL show one real image of the VTherm product in the hero, with at least 50% of its height inside the first viewport. Which image it is (default: a crop of the VTherm Dashboard screenshot) is Open Question 1.

#### Scenario: Image visible on desktop
- **WHEN** the page `/<lng>/` is loaded at a 1280x800 viewport and not scrolled
- **THEN** the hero image has its top edge above y=800
- **AND** at least 50% of the image height is above y=800
- **AND** the image is a capture of the real product, not an illustration or a mock

#### Scenario: Image is legible
- **WHEN** the hero image is displayed at 1280x800
- **THEN** its file width is between 1.5 and 2 times its rendered CSS width
- **AND** the smallest text of the image that carries information is at least 10 CSS px high at the drawn size

### Requirement: Hero image holds up in dark mode
The hero image SHALL stay legible and visibly bounded when the visitor uses dark mode. Whether dark mode needs its own image files is Open Question 12 (default: the same image, framed).

#### Scenario: Image in dark mode
- **WHEN** the page is loaded at 1280x800 with the dark color scheme
- **THEN** the outer edge of the image (or of its frame) has a contrast ratio of at least 3:1 with the page background around it
- **AND** the text of the hero keeps a contrast ratio at or above its current dark-mode level

### Requirement: Heating-type title stays in the first viewport on mobile
At 390x844 the home page SHALL keep the heating-type title inside the first viewport. Where the hero image sits on mobile is Open Question 6 (default: after the heating-type section, so that it never pushes the title down; it is not hidden).

#### Scenario: Quiz entry wins over the image on mobile
- **WHEN** the page is loaded at 390x844 and not scrolled
- **THEN** the heating-type title is fully inside the viewport (its bottom edge is at or above y=844)
- **AND** the top edge of the hero image is below the bottom edge of the heating-type section, so the image does not push the heating-type title down

### Requirement: Entry to the heating-type quiz in the first viewport
The home page SHALL start the heating-type section ("What is your heating system?") in the first viewport on both reference sizes, with no empty band between the hero and that section. How much of the first card row shows on desktop, and whether the proof line must fit on one line, is Open Question 10 (default: one line, and the top edge of each card above y=800).

#### Scenario: Desktop quiz entry
- **WHEN** the page is loaded at 1280x800 and not scrolled
- **THEN** the proof line takes exactly one line (when it is rendered)
- **AND** the heating-type title is fully inside the viewport
- **AND** the top edge of each card of the first row is above y=800

#### Scenario: Mobile quiz entry
- **WHEN** the page is loaded at 390x844 and not scrolled
- **THEN** the heating-type title is fully inside the viewport

#### Scenario: No empty band
- **WHEN** the layout is measured at 1280x800 and at 390x844
- **THEN** the vertical distance between the bottom of the last in-flow element of the hero and the top edge of the heating-type section is at most 32 px
- **AND** that element is, on desktop, the lower of the two hero columns and, on mobile, the last hero element that precedes the heating-type section (with the default of Open Question 6 the image is not part of that flow)

### Requirement: One proof line replaces the badge row
The hero SHALL show at most one proof line, as text, in place of the five third-party badges, and the hero SHALL NOT load any image from shields.io.

#### Scenario: No badge row
- **WHEN** the page is loaded
- **THEN** no request is made to `img.shields.io`
- **AND** the proof line is a single text element that fits on at most two lines at 390x844

#### Scenario: Proof line is readable by a screen reader
- **WHEN** a screen reader reads the hero
- **THEN** the figures of the proof line are read as text, not as image alternatives

### Requirement: Proof figures come from a source and are never invented
Every figure in the proof line SHALL be read at build time from its source (active instances from the Home Assistant analytics file, stars from the GitHub repository API). A figure that cannot be read SHALL be left out, never shown as 0 or as a hard-coded value. Which figures are shown is Open Question 2.

#### Scenario: Both sources answer
- **WHEN** the site is built and both sources answer
- **THEN** the proof line shows the two figures as returned by the sources, formatted for the page language
- **AND** the stars figure links to the GitHub repository

#### Scenario: Link of the instances figure
- **WHEN** the instances figure is shown
- **THEN** it links to the page chosen in Open Question 3, or is plain text if the owner chooses no link
- **AND** until that page sits inside the site shell (task 5 of the change `unify-visual-system`, PR #238), the figure is not linked to `/stats/`

#### Scenario: One source fails
- **WHEN** the site is built and the GitHub API does not answer
- **THEN** the build succeeds
- **AND** the proof line shows only the instances figure

#### Scenario: Both sources fail
- **WHEN** the site is built and neither source answers
- **THEN** the build succeeds
- **AND** the proof line is not rendered
- **AND** the first-viewport requirements above still hold

#### Scenario: Wording does not overstate
- **WHEN** the proof line shows the instances figure
- **THEN** its label does not present the figure as the number of all installations, and says it counts instances that report to Home Assistant analytics (exact wording: Open Question 2)

### Requirement: One primary action in the hero
The hero SHALL offer one primary action and no more than one secondary action, each with a target of at least 44 px in height on mobile. Which action is primary is Open Question 7; the form of the install action is Open Question 4.

#### Scenario: Install action stays reachable
- **WHEN** the page is loaded at 1280x800 and at 390x844
- **THEN** the "open the repository in Home Assistant" action is present on the page, unless the owner removes it in Open Question 4 or 7
- **AND** its clickable area is at least 44 px high on 390x844

### Requirement: Loading budget of the first screen
The first screen SHALL load its main content without delaying the largest paint, and the hero image SHALL NOT be lazy-loaded and SHALL be requested with high fetch priority.

#### Scenario: Largest Contentful Paint
- **WHEN** the page is measured with Lighthouse in the mobile preset on the staging site
- **THEN** the Largest Contentful Paint is at most 2.5 s
- **AND** when the hero image is below the first screen on mobile, the Largest Contentful Paint is not more than 10% above the baseline recorded before the change (task 1.2), because the image is then not the largest element of that screen

#### Scenario: Image loading attributes
- **WHEN** the hero image is rendered
- **THEN** it is not lazy-loaded
- **AND** it has high fetch priority
- **AND** it has explicit width and height in the markup

#### Scenario: Hero image weight
- **WHEN** the hero image is requested
- **THEN** the transferred size is at most 100 KB per language

### Requirement: No layout shift in the first screen
The first screen SHALL NOT move after the first paint.

#### Scenario: Cumulative Layout Shift
- **WHEN** the page is measured with Lighthouse in the mobile preset and in the desktop preset
- **THEN** the Cumulative Layout Shift is at most 0.05
- **AND** no hero element (image, proof line, action) is listed among the layout-shift sources

#### Scenario: Space reserved for the image
- **WHEN** the hero image has not loaded yet
- **THEN** the space it will take is already reserved at the final size

### Requirement: Three languages
All new visible text of the first screen SHALL exist in English, French and German, with English as the reference, and SHALL fit at both reference sizes in all three languages.

#### Scenario: Same keys in three languages
- **WHEN** the files `public/locales/en/home.json`, `public/locales/fr/home.json` and `public/locales/de/home.json` are compared
- **THEN** they hold exactly the same set of keys

#### Scenario: Image alternative text
- **WHEN** the page is loaded in `en`, `fr` and `de`
- **THEN** the hero image has a non-empty `alt` in the page language
- **AND** the image file itself shows the interface in the page language, as `vtherm-dashboard-<lng>.png` does today

#### Scenario: German fits
- **WHEN** the page is loaded in `de` at 390x844
- **THEN** no text of the first screen is cut off, overlaps another element, or causes horizontal scrolling

### Requirement: Accessibility of the first screen is not reduced
The change SHALL keep one `h1` per page, keep the text contrast of the hero at or above the current level, and add no motion that ignores the reduced-motion preference.

#### Scenario: Heading structure
- **WHEN** the home page is loaded
- **THEN** it has exactly one `h1`, before any `h2`

#### Scenario: No new animation without a guard
- **WHEN** the hero contains an animation or a transition
- **THEN** it is disabled when the visitor prefers reduced motion
