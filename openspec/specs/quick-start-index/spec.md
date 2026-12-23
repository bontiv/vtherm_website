# quick-start-index Specification

## Purpose

Defines what the `/quick-start/` index shows, in which order, and that the VTherm Dashboard block is a link there and not a second copy, so that the visitor chooses a heating type first and reads the mandatory-sections explanation after.

A requirement that ends with "Default of Qn" follows the recommended answer to Open Question n of `design.md`. It is revised when the owner answers differently.

## Requirements

### Requirement: Heating-type choice comes first
The quick-start index SHALL show its four heating-type tiles before any other content block, and SHALL show the "mandatory sections" block after them.

#### Scenario: Order of blocks
- **WHEN** the children of the index content are listed in document order in `en`, `fr` and `de`
- **THEN** they are: page header, the four heating-type tiles, one Dashboard link line, the mandatory-sections block, the link to the documentation quick start
- **AND** the baseline order (header, tiles, Dashboard panel, mandatory sections, link) differs only by the Dashboard element

#### Scenario: Tiles inside the first viewport
- **WHEN** `/<lng>/quick-start/` is loaded at 1280x800 and at 390x844 and not scrolled
- **THEN** the title of the first heating-type tile is inside the viewport at both sizes

### Requirement: Dashboard is linked, not repeated
The quick-start index SHALL NOT render the Dashboard install block. It SHALL render one link to `/plugins/#bontiv/vtherm_dashboard`, labelled with the existing string `quickstart.common.dashboard.more`. The four tutorial pages SHALL keep their Dashboard install block unchanged. Default of Q7.

#### Scenario: Index has a link, not a panel
- **WHEN** the quick-start index is inspected in the three languages
- **THEN** the text `quickstart.common.dashboard.desc` does not occur on it
- **AND** exactly one link to `/plugins/#bontiv/vtherm_dashboard` is present, with the `more` label
- **AND** no `HacsInstallBadge` for `vtherm_dashboard` is rendered on the index

#### Scenario: Tutorials unchanged
- **WHEN** `/<lng>/quick-start/trv/`, `/pilot-wire/`, `/heat-pump/` and `/pellet-stove/` are loaded
- **THEN** each still renders the Dashboard install block with its three steps and its badge

### Requirement: Mandatory-sections block stays complete and reachable
The mandatory-sections block SHALL keep all its text, headings and its anchor `#mandatory-sections`. The link "See the mandatory sections" on each tutorial SHALL still lead to it. Default of Q7 (block unchanged).

#### Scenario: Anchor
- **WHEN** `/<lng>/quick-start/#mandatory-sections` is opened
- **THEN** the page scrolls to the block, and its headings (always required, required in some cases, not required, central configuration) are visible without any click

#### Scenario: No text lost
- **WHEN** the block text of the new page is compared with the baseline in the same language
- **THEN** all keys under `quickstart.common.mandatory` are still rendered

### Requirement: Index height budget
The quick-start index SHALL be at most 5,200 px tall at 390x844 and at most 2,500 px tall at 1280x800 in the three languages. Default of Q8.

The baselines, the estimate after the change (about 5,120 / 4,520 / 5,040 px at 390x844 in `fr` / `en` / `de`, a margin of only about 80 px in `fr`) and their arithmetic are in `design.md` ("Quick-start index"). The limit is checked on the built page, and Q8 asks whether to keep it.

#### Scenario: Budget
- **WHEN** `/fr/quick-start/` is measured with `document.documentElement.scrollHeight`
- **THEN** it is at most 5,200 px at 390x844 (baseline 6,217) and at most 2,500 px at 1280x800 (baseline 2,893)
- **AND** the same limits hold for `/en/quick-start/` (baselines 5,528 and 2,748) and `/de/quick-start/` (baselines 6,250 and 2,909)

### Requirement: Heading order on the index
The index SHALL have one `h1`, and no heading level SHALL be skipped.

#### Scenario: Outline
- **WHEN** the headings of the index are listed in document order
- **THEN** there is one `h1`, then the `h2` of the mandatory-sections block, then its `h3` headings
- **AND** the removed Dashboard `h2` is not in the list
