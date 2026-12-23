# Spec Delta

## Purpose

Defines what the home page shows without scrolling, on a 1280x800 desktop and a 390x844 phone, and the loading and stability budget of that first screen, so that a visitor sees the product and the way to choose a heating type before any scroll.

## ADDED Requirements

### Requirement: Product image in the first viewport on desktop
At 1280x800 the home page SHALL show one real image of the VTherm product in the hero, with at least 50% of its height inside the first viewport.

#### Scenario: Image visible on desktop
- **WHEN** the page `/<lng>/` is loaded at a 1280x800 viewport and not scrolled
- **THEN** the hero image has its top edge above y=800
- **AND** at least 50% of the image height is above y=800
- **AND** the image is a screenshot of the real product, not an illustration or a mock

#### Scenario: Image is legible
- **WHEN** the hero image is displayed at 1280x800
- **THEN** its file width is between 1.5 and 2 times its rendered CSS width
- **AND** it shows at least one thermostat name and one temperature value, readable without zooming

### Requirement: Product image on mobile
At 390x844 the home page SHALL place the hero image after the proof line and before the heating-type section, and MAY keep it below the first viewport when that is needed to keep the quiz entry visible.

#### Scenario: Quiz entry wins over the image on mobile
- **WHEN** the page is loaded at 390x844 and not scrolled
- **THEN** the heating-type title is fully inside the viewport (its bottom edge is at or above y=844)
- **AND** the hero image does not push the heating-type title below y=844

### Requirement: Entry to the heating-type quiz in the first viewport
The home page SHALL start the heating-type section ("What is your heating system?") in the first viewport on both reference sizes, with no empty band between the hero and that section.

#### Scenario: Desktop quiz entry
- **WHEN** the page is loaded at 1280x800 and not scrolled
- **THEN** the heating-type title is fully inside the viewport
- **AND** the first 120 px of each card of the first row are inside the viewport

#### Scenario: Mobile quiz entry
- **WHEN** the page is loaded at 390x844 and not scrolled
- **THEN** the heating-type title is fully inside the viewport

#### Scenario: No empty band
- **WHEN** the layout is measured at 1280x800 and at 390x844
- **THEN** the vertical distance between the bottom of the last visible hero element and the top edge of the heating-type section is at most 32 px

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
Every figure in the proof line SHALL be read at build time from its source (active instances from the Home Assistant analytics file, stars from the GitHub repository API). A figure that cannot be read SHALL be left out, never shown as 0 or as a hard-coded value.

#### Scenario: Both sources answer
- **WHEN** the site is built and both sources answer
- **THEN** the proof line shows the two figures as returned by the sources, formatted for the page language
- **AND** each figure links to its source (the `/stats/` page for instances, the GitHub repository for stars)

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
- **THEN** its label says the figure counts instances reported to Home Assistant analytics, not all installations

### Requirement: One primary action in the hero
The hero SHALL offer one primary action and no more than one secondary action, each with a target of at least 44 px in height on mobile.

#### Scenario: Install action stays reachable
- **WHEN** the page is loaded at 1280x800 and at 390x844
- **THEN** the "open the repository in Home Assistant" action is present on the page
- **AND** its clickable area is at least 44 px high on 390x844

### Requirement: Loading budget of the first screen
The first screen SHALL load its main content without delaying the largest paint, and the hero image SHALL be loaded with priority.

#### Scenario: Largest Contentful Paint
- **WHEN** the page is measured with Lighthouse in the mobile preset on the staging site
- **THEN** the Largest Contentful Paint is at most 2.5 s
- **AND** if the largest element is the hero image, it is not lazy-loaded and is preloaded

#### Scenario: Hero image weight
- **WHEN** the hero image is requested
- **THEN** the transferred size is at most 100 KB per language
- **AND** the image has explicit width and height in the markup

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
