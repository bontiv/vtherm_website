# buttons Specification

## Purpose

Defines the one shared Button component and its two variants and three sizes, so every call to action looks and behaves the same, meets WCAG contrast, and works as a real button or link.

## Requirements

### Requirement: One Button component
Every call to action SHALL be rendered by `components/ui/Button.tsx`. With an `href` prop the component SHALL render one link element (locale-aware through `LinkLocale`, or a plain `<a>` with `target` and `rel` for external URLs). Without `href` it SHALL render a `<button>` element with `type="button"` unless another type is given. It SHALL NOT render a `<div>`.

#### Scenario: Link button
- **WHEN** `<Button href="/quick-start/">` is rendered
- **THEN** the HTML contains a single `<a>` carrying the button classes, and no `<button>` or `<div>` inside it

#### Scenario: Action button
- **WHEN** `<Button onClick={fn}>` is rendered
- **THEN** the HTML contains a `<button type="button">`, reachable and activated with Tab, Enter and Space

#### Scenario: No nesting
- **WHEN** the whole-file scan `git ls-files -z -- app components | xargs -0 grep -Pzo '<Button\b[^>]*>\s*<a\b|<a\b[^>]*>\s*<Button\b|<(?:Link|LinkLocale)\b[^>]*>\s*<Button\b'` (design.md, verification step 2) or the guard test is run
- **THEN** it returns no match. On `latest` at `c2e2962` it returns 15 matches in 10 files: 12 `LinkLocale` wrappers, 2 `<a>` wrappers in `NotFoundContent.tsx` and `<Button><a>` at `ListDevices.tsx:144`. A one-line `git grep -E` finds only the last one, because 14 of the 15 wrappers span lines, so it is not used for this check

### Requirement: Two variants, three sizes, tokens only
The component SHALL offer the variants `primary` and `secondary` and the sizes `sm`, `md` and `lg`. It SHALL NOT contain hex color literals, an `outline` variant or a hover scale transform. Colors SHALL come from `@theme` tokens, so that the palette decided in #214 changes in one place.

#### Scenario: Source check
- **WHEN** `components/ui/Button.tsx` is searched for `#[0-9a-fA-F]{3,8}` and `hover:scale`
- **THEN** there is no match

#### Scenario: Primary contrast
- **WHEN** the primary button label and its background are measured in the browser, in light and dark mode, on the page background, inside a `Callout` and on the `CtaSection` background (both ends of its gradient)
- **THEN** the label contrast is at least 4.5:1 and the button fill or edge against its surroundings is at least 3:1

#### Scenario: Secondary contrast
- **WHEN** the secondary button label and border are measured in the same places and modes
- **THEN** the label contrast is at least 4.5:1 and the border contrast at least 3:1

#### Scenario: Contrast on the CTA block
- **WHEN** the buttons of the `CtaSection` blocks (7 blocks, 10 buttons: 4 quick-start and 3 versus pages; the home block is removed by #215) and of the 404 page are measured
- **THEN** they pass the two scenarios above. Today they do not (computed from the tokens, to be confirmed in the browser): the primary gradient at 80 % opacity gives white text 3.6 to 3.9:1 at the blue end and 4.1 to 4.5:1 at the orange end; the secondary label `#306BE5` gives 2.7:1 on `blue-300` and 3.6:1 on `sky-200`, and in dark mode the label `#E67249` gives 1.2 to 1.6:1 on the gradient. 12 of the 15 buttons are on that gradient, 2 on the 404 gradient, 1 on the `ListDevices` banner. The primary passes with the flat opaque tokens of O3. The secondary cannot reach 4.5:1 on the CTA gradient with today's label: `Button` picks a darker existing label token (no new hue), or this scenario waits for #214 or #215 (the CTA background); task 3 itself does not wait for either

### Requirement: Same primary button on every page
The primary button of the home page, quick-start pages, versus pages, 404 page, devices page and log analyzer SHALL have identical computed `background-color` (or `background-image`), `color`, `border-radius`, `font-size`, `font-weight` and `padding` for a given size.

#### Scenario: Debugger primary action
- **WHEN** the "choose a file" button of `/fr/debugger/` and a primary button of `/fr/` (same size) are compared
- **THEN** their computed styles listed above are equal

### Requirement: Focus, target size and reduced motion
Every `Button` SHALL show a visible focus ring (the `--focus-ring` color introduced by #234, at least 3:1 against the surrounding color), SHALL be at least 44 px high below the `md` breakpoint (the project rule of #229; it is also WCAG 2.5.5, level AAA) and at least 24 px high from `md` up (WCAG 2.2 SC 2.5.8, level AA; WCAG 2.1 AA has no target-size rule), and SHALL NOT animate when `prefers-reduced-motion: reduce` is set.

#### Scenario: Touch target
- **WHEN** a `Button` of size `md` is measured at a 390 px viewport
- **THEN** its height is at least 44 px

#### Scenario: Whole button is the link
- **WHEN** a link `Button` is clicked on its padding, away from the text
- **THEN** the navigation happens (the link covers the whole button, with no `-mx`/`-my` offset trick)

### Requirement: Scope of the migration
Native `<button>` elements that are not calls to action (segmented toggles, filter chips, menu items, icon buttons, accordion triggers, the search clear button) SHALL stay as they are. A `<button>` styled as a call to action (filled or outlined, with a text label) SHALL use `Button`.

#### Scenario: Call-to-action button elsewhere
- **WHEN** a native `<button>` with a filled background and a text label is found in `app/` or `components/` outside the allow-list of the guard test
- **THEN** the guard test fails and names the file and line
