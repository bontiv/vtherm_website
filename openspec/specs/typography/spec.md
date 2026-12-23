# typography Specification

## Purpose

Defines one type scale in the global stylesheet for headings, small headings, body, lead and small text, so page titles and headings keep the same size, weight and contrast on every page.

## Requirements

### Requirement: Headings are defined once
The site SHALL define the size, weight, color and line height of `h1`, `h2`, `h3` and the small-heading role `heading-sm` in one place, `app/globals.css`, through semantic tokens. No page or component SHALL set a font size, font weight, line height or text color on a heading element, except by adding the class `heading-sm`. There is no `h4` style until a page uses a fourth level.

#### Scenario: Proposed values
- **WHEN** the owner has answered O1, O2 and O12 with the proposed defaults
- **THEN** h1 is `text-4xl md:text-5xl`, h2 `text-2xl md:text-3xl`, h3 `text-xl` and `heading-sm` `text-base`, all `font-semibold`, color `foreground`; other answers replace these values in `globals.css` only

#### Scenario: Same h1 on every page
- **WHEN** the h1 of `/` (the language redirect page), `/fr/quick-start/`, `/fr/versus/`, `/fr/plugins/`, `/fr/debugger/`, `/fr/stats/` and the 404 page is read with `getComputedStyle` at a 1280 px viewport
- **THEN** `font-size`, `font-weight`, `color` and `line-height` are identical on all of them, in light mode and in dark mode

#### Scenario: Home h1
- **WHEN** the h1 of `/en/` is read at 1280 px
- **THEN** it equals the h1 above, unless the owner answered O2 with a hero exception; in that case it equals the one named hero class and no other page uses that class

#### Scenario: Same h1 on a narrow screen
- **WHEN** the same pages (and `/en/`, `/de/`) are read at a 390 px viewport
- **THEN** the h1 `font-size` is the base value of the scale on all of them (or the hero class of O2 on `/en/`) and no heading overflows the viewport width

#### Scenario: No override in the source
- **WHEN** the whole-file scan of design.md (verification step 2, `grep -Pz` over `git ls-files`) or the guard test `tests/design/visual-system.test.ts` is run
- **THEN** it returns no match for any `<h1>` to `<h4>` tag, in either quote style, carrying a `text-*` size or color (including `text-white` and `text-transparent`), a `font-*` weight or a `leading-*` utility, even when the tag spans several lines, except entries listed with a reason in the allow-list of the test. On `latest` at `c2e2962` the scan returns 74 matches in 30 files (7 h1, 51 h2, 16 h3), including the plugins h1 (`className='p-0 mb-4 text-orange-500'`) and the `Construction.tsx` headline.

#### Scenario: Allowed classes on a heading
- **WHEN** a heading element carries classes
- **THEN** they are limited to `heading-sm`, spacing (`m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ml-*`, `mr-*`, `p-*`, `px-*`, `py-*`; 23 headings use `py-0` today), `sr-only`, layout (`flex`, `items-*`, `gap-*`, `text-center`, `truncate`, `line-clamp-*`), `scroll-mt-*`, `id` and `data-*`

### Requirement: Small headings have one role
Card, panel and note titles that are deliberately smaller than `h3` SHALL use the class `heading-sm` on the heading element that matches their place in the outline (`h2` or `h3`). The role SHALL have one size, one weight and one color, defined in `app/globals.css`. Today 20 headings are 14 to 18 px: 11 `h2` (7 at `text-lg`, 4 at `text-base` in the debugger: `FeatureTimeline:115`, `LogGraph:169`, `LogViewer:255`, `PercentGraph:99`) and 9 `h3` (6 at `text-sm`/`text-base`, 3 at `text-lg`).

#### Scenario: Same small title everywhere
- **WHEN** the title of a plugin card, a debugger panel and a quick-start note is read with `getComputedStyle`
- **THEN** `font-size`, `font-weight` and `color` are identical

#### Scenario: Role is a class, not a level
- **WHEN** a heading carries `heading-sm`
- **THEN** its element level and text are the same as before the change

### Requirement: Heading contrast
Every heading color in light and dark mode SHALL reach a contrast ratio of at least 4.5:1, or 3:1 for large text, against its background, measured in the browser (the working accessibility target is WCAG 2.1 AA, see design.md O9).

#### Scenario: Heading on the CTA block
- **WHEN** the h2 of a `CtaSection` is measured against both ends of its gradient, in light and dark mode
- **THEN** the ratio is at least 3:1 (large text); the default `foreground` gives 8.1:1 and 11.0:1 in light, 4.4:1 and 3.2:1 in dark (read from tokens, to be measured in the browser)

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
The site SHALL use three named text roles outside headings: body (16 px), lead (`text-lg`, 18 px, regular weight, the intro under a page title; it does not grow at `md`, so it stays below `h3` at 20 px) and small (`text-sm`, 14 px minimum for readable text). Text smaller than 14 px SHALL only be used for badges, counters and code or log cells.

#### Scenario: Page intro
- **WHEN** the intro paragraph under the h1 of two different pages is read
- **THEN** both have the same computed `font-size` and `line-height`

#### Scenario: No small body text
- **WHEN** `git grep -nE 'text-xs' -- app components` is run (44 matches in 13 files on `c2e2962`, 37 of them in the debugger)
- **THEN** every match is a badge, a counter or a code/log cell, listed in the allow-list with a reason. Which 12 px text counts as body text is decided with #235, which has the same question for the debugger and the plugin cards

### Requirement: Markdown content is out of scope
Headings inside `.markdown-body` (docs, device README, plugin modal) SHALL keep their current style until the owner decides otherwise (design.md O7).

#### Scenario: Docs page unchanged
- **WHEN** a docs page is rendered after the change
- **THEN** the computed style of headings inside `.markdown-body` is the same as before the change
