## ADDED Requirements

### Requirement: Headings are defined once
The site SHALL define the size, weight, color and line height of `h1`, `h2`, `h3` and `h4` in one place, `app/globals.css`, through semantic tokens. No page or component SHALL set a font size, font weight or text color on a heading element. The values are the ones decided in design.md questions O1 and O2; the proposed default is h1 `text-4xl md:text-5xl`, h2 `text-2xl md:text-3xl`, h3 `text-xl`, h4 `text-lg`, all `font-semibold`, color `foreground`.

#### Scenario: Same h1 on every page
- **WHEN** the h1 of `/en/`, `/fr/quick-start/`, `/fr/versus/`, `/fr/plugins/`, `/fr/debugger/`, `/fr/stats/` and the 404 page is read with `getComputedStyle` at a 1280 px viewport
- **THEN** `font-size`, `font-weight`, `color` and `line-height` are identical on all of them, in light mode and in dark mode

#### Scenario: Same h1 on a narrow screen
- **WHEN** the same pages are read at a 390 px viewport
- **THEN** the h1 `font-size` is the base value of the scale on all of them and no heading overflows the viewport width

#### Scenario: No override in the source
- **WHEN** `git grep -nE '<h[1-4][^>]*className="[^"]*(text-(xs|sm|base|lg|xl|[2-9]xl)|font-(thin|light|normal|medium|semibold|bold|black)|text-(orange|slate|red|blue|vtherm|cyan))' -- app components` is run
- **THEN** it returns no match, except entries listed with a reason in the allow-list of `tests/design/visual-system.test.ts`

#### Scenario: Allowed classes on a heading
- **WHEN** a heading element carries classes
- **THEN** they are limited to spacing (`m-*`, `p-*`), `sr-only`, layout (`flex`, `items-*`, `gap-*`, `text-center`) and `scroll-mt-*`

### Requirement: Heading contrast
Every heading color in light and dark mode SHALL reach a contrast ratio of at least 4.5:1 against its background, measured in the browser (the working accessibility target is WCAG 2.1 AA, see design.md O9).

#### Scenario: Plugins title
- **WHEN** the h1 of `/fr/plugins/` is measured in light mode
- **THEN** its contrast ratio is at least 4.5:1 (it is 2.8:1 with `text-orange-500` before this change)

#### Scenario: Dark mode
- **WHEN** the h1, h2 and h3 of `/en/` are measured in dark mode
- **THEN** each has a contrast ratio of at least 4.5:1 against the page background

### Requirement: Heading level and text are unchanged
Changing heading styles SHALL NOT change the heading level of any element, its text, or its `id`. A visual size is chosen by the level, never the reverse.

#### Scenario: Outline unchanged
- **WHEN** the list of `h1`..`h4` elements (level and text) of each page is extracted before and after the change
- **THEN** the two lists are identical

### Requirement: Body, lead and small text roles
The site SHALL use three named text roles outside headings: body (16 px), lead (`text-lg md:text-xl`, the intro under a page title) and small (`text-sm`, 14 px minimum for readable text). Text smaller than 14 px SHALL only be used for badges, counters and code or log cells.

#### Scenario: Page intro
- **WHEN** the intro paragraph under the h1 of two different pages is read
- **THEN** both have the same computed `font-size` and `line-height`

#### Scenario: No small body text
- **WHEN** `git grep -nE 'text-xs' -- app components` is run
- **THEN** every match is a badge, a counter or a code/log cell, listed in the allow-list with a reason

### Requirement: Markdown content is out of scope
Headings inside `.markdown-body` (docs, device README, plugin modal) SHALL keep their current style until the owner decides otherwise (design.md O7).

#### Scenario: Docs page unchanged
- **WHEN** a docs page is rendered after the change
- **THEN** the computed style of headings inside `.markdown-body` is the same as before the change
