# hex-color-inventory Specification

## Purpose

Records who owns each of the 116 remaining hex literals of issue #235 (all of them `palette-logic`, issue #214, its steps 2, 4, 6 and 7 and its question 9a), so that this change and `palette-logic` never edit the same line. It also records that the four values the issue calls tokenless need no new token. It defines no palette value and edits no hex literal.

## Requirements

### Requirement: Every hex literal has one owner, and it is palette-logic
Each hex literal outside `app/globals.css` SHALL be owned by exactly one step of `palette-logic`. This change SHALL NOT edit a hex literal, SHALL NOT add a step that does, and SHALL only read counter H.

#### Scenario: Split holds
- **WHEN** the table "Hex literals per file" of `design.md` is summed
- **THEN** it equals 116, the value of counter H on `b2c4283` (`git grep -I -ohE "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' | wc -l`)
- **AND** each file has exactly one owner, a step of `palette-logic`

#### Scenario: UI components and cards are covered
- **WHEN** the owner of `components/ui/Breadcrumbs.tsx`, `PageHeader.tsx`, `BackToTop.tsx`, `NotFoundContent.tsx` and `PressReferenceCard.tsx` is looked up
- **THEN** the first three are owned by `palette-logic` 7.4 (`Breadcrumbs` and `PageHeader` are also in its file table), the last two by 6.1 and by 9.1 (H = 0)
- **AND** no step of this change edits them

#### Scenario: Owner answers no to question 9a of palette-logic
- **WHEN** the owner answers that #235 keeps the hex work
- **THEN** this change is revised first (spec and tasks), adds the roles of the next requirement in the `@theme` block of `app/globals.css`, and `palette-logic` task 7 drops the files this change takes

### Requirement: The four tokenless values map to roles or disappear
`#3a3a3a`, `#1f1f23`, `#00D9FF` and `#7CFC00` MUST NOT get a token of their own. `#3a3a3a` becomes the `border` role or a `chrome-*` border; `#1f1f23` becomes the `surface` role (or the file is deleted); `#00D9FF` becomes the focus ring color; `#7CFC00` is removed and replaced by an underline hover. The replacement is made by `palette-logic`, not by this change.

#### Scenario: No new token
- **WHEN** the diff of the implementation is read
- **THEN** `app/globals.css` gains no token named after `3a3a3a`, `1f1f23`, `00D9FF` or `7CFC00`

#### Scenario: Lawn green is gone
- **WHEN** `git grep -n "7CFC00" -- app components lib` is run after `palette-logic` tasks 2.3 and 6.3
- **THEN** it returns no line (9 occurrences on 4 files on `b2c4283`: Footer 4, LanguageLinks 1, NavAccordion 4 in a comment; the 2 of `Button.tsx` went with #254)

#### Scenario: Dark border
- **WHEN** `#3a3a3a` is measured as a border on the sidebar
- **THEN** it is 1.26:1 on the light sidebar and 1.22:1 on the dark one, so the replacement is a role that reaches 3:1 where the border is the only edge

### Requirement: This change reads the hex counter, it does not enforce it
Counter H SHALL be enforced only by the allow-list of `palette-logic` task 1.4 (`tests/design/palette-allowlist.json`), not by a second list. Counter X (`text-xs` lines) is enforced by the allow-list of the `small-text-rule` capability.

#### Scenario: One list per counter
- **WHEN** the tests under `tests/design/` are read after the implementation
- **THEN** hex literals are counted only through `palette-allowlist.json`
- **AND** `text-xs` lines are counted only by the small-text block of `tests/design/visual-system.test.ts`
