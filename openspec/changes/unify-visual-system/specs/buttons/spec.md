## ADDED Requirements

### Requirement: One Button component
Every call to action SHALL be rendered by `components/ui/Button.tsx`. With an `href` prop the component SHALL render one link element (locale-aware through `LinkLocale`, or a plain `<a>` with `target` and `rel` for external URLs). Without `href` it SHALL render a `<button>` element with `type="button"` unless another type is given. It SHALL NOT render a `<div>`.

#### Scenario: Link button
- **WHEN** `<Button href="/quick-start/">` is rendered
- **THEN** the HTML contains a single `<a>` carrying the button classes, and no `<button>` or `<div>` inside it

#### Scenario: Action button
- **WHEN** `<Button onClick={fn}>` is rendered
- **THEN** the HTML contains a `<button type="button">`, reachable and activated with Tab, Enter and Space

#### Scenario: No nesting
- **WHEN** `git grep -nE '<Button[^>]*>\s*<a|<a[^>]*>\s*<Button|<(Link|LinkLocale)[^>]*>\s*<Button' -- app components` is run
- **THEN** it returns no match

### Requirement: Two variants, three sizes, tokens only
The component SHALL offer the variants `primary` and `secondary` and the sizes `sm`, `md` and `lg`. It SHALL NOT contain hex color literals, an `outline` variant or a hover scale transform. Colors SHALL come from `@theme` tokens, so that the palette decided in #214 changes in one place.

#### Scenario: Source check
- **WHEN** `components/ui/Button.tsx` is searched for `#[0-9a-fA-F]{3,8}` and `hover:scale`
- **THEN** there is no match

#### Scenario: Primary contrast
- **WHEN** the primary button label and its background are measured in the browser, in light and dark mode, on the page background and inside a `Callout`
- **THEN** the label contrast is at least 4.5:1 and the button fill or edge against its surroundings is at least 3:1

### Requirement: Same primary button on every page
The primary button of the home page, quick-start pages, versus pages, 404 page, devices page and log analyzer SHALL have identical computed `background-color` (or `background-image`), `color`, `border-radius`, `font-size`, `font-weight` and `padding` for a given size.

#### Scenario: Debugger primary action
- **WHEN** the "choose a file" button of `/fr/debugger/` and a primary button of `/fr/` (same size) are compared
- **THEN** their computed styles listed above are equal

### Requirement: Focus, target size and reduced motion
Every `Button` SHALL show a visible focus ring (the `--focus-ring` color introduced by #234, at least 3:1 against the surrounding color), SHALL be at least 44 px high below the `md` breakpoint and at least 24 px high from `md` up, and SHALL NOT animate when `prefers-reduced-motion: reduce` is set.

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
