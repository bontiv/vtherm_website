# Spec Delta

## Purpose

Divides the 121 remaining hex literals of issue #235 between this change and `palette-logic` (issue #214, its step 7 and its question 9a), records that the four values the issue calls tokenless need no new token, and adds a guard so the counter only goes down. It does not define palette values.

## ADDED Requirements

### Requirement: This change does not repeat palette step 7
The hex work of `palette-logic` (tasks 2, 4, 6, 7 and 8) SHALL NOT be duplicated here. This change SHALL change only the hex literals of `components/ui/Breadcrumbs.tsx`, `components/ui/PageHeader.tsx`, `components/ui/BackToTop.tsx`, `components/NotFoundContent.tsx` and `components/PressReferenceCard.tsx` (10 literals), and delete `components/ui/Input.tsx` and `components/ui/SearchBar.tsx` if the owner agrees (10 literals).

#### Scenario: Split holds
- **WHEN** the table "Hex literals per file" of `design.md` is summed
- **THEN** it equals 121, the value of counter H (`git grep -I -ohE "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b" -- app components lib ':!app/globals.css' | wc -l`)
- **AND** each file has exactly one owner

#### Scenario: Owner answers no to question 9a of palette-logic
- **WHEN** the owner answers that #235 keeps the hex work
- **THEN** this change adds the roles of the next requirement in the `@theme` block of `app/globals.css` itself, and `palette-logic` task 7 drops the files this change takes

### Requirement: The four tokenless values map to roles or disappear
`#3a3a3a`, `#1f1f23`, `#00D9FF` and `#7CFC00` MUST NOT get a token of their own. `#3a3a3a` becomes the `border` role or a `chrome-*` border; `#1f1f23` becomes the `surface` role (or the file is deleted); `#00D9FF` becomes the focus ring color; `#7CFC00` is removed and replaced by an underline hover.

#### Scenario: No new token
- **WHEN** the diff of the implementation is read
- **THEN** `app/globals.css` gains no token named after `3a3a3a`, `1f1f23`, `00D9FF` or `7CFC00`

#### Scenario: Lawn green is gone
- **WHEN** `git grep -n "7CFC00" -- app components lib` is run after `palette-logic` tasks 2 and 4
- **THEN** it returns no line (11 occurrences on 5 files at the time of writing: Footer 4, LanguageLinks 1, NavAccordion 4 in a comment, Button 2; #254 removes the Button ones)

#### Scenario: Dark border
- **WHEN** `#3a3a3a` is measured as a border on the sidebar
- **THEN** it is 1.26:1 on the light sidebar and 1.22:1 on the dark one, so the replacement is a role that reaches 3:1 where the border is the only edge

### Requirement: Muted text hex is replaced by a role
The values `#52525b`, `#71717a` and `#a1a1aa` used as muted text MUST be replaced by the `foreground-muted` role of `palette-logic` task 1.1, or by `text-slate-600 dark:text-slate-400` until that role exists. Contrast MUST NOT drop below today's (`#52525b` 7.73:1 and `#71717a` 4.83:1 on white, `#a1a1aa` 7.38:1 on `#0d1117`).

#### Scenario: Five files
- **WHEN** `git grep -nE "#[0-9a-fA-F]{6}" -- components/ui/Breadcrumbs.tsx components/ui/PageHeader.tsx components/ui/BackToTop.tsx components/NotFoundContent.tsx components/PressReferenceCard.tsx` is run after step 4 of `tasks.md`
- **THEN** it returns no line

### Requirement: Counters only go down
`tests/design/small-text.test.ts` SHALL print counters H and X and fail when X grows. Counter H is enforced by the allow-list of `palette-logic` task 1.4, not by a second list.

#### Scenario: Count check
- **WHEN** a pull request adds a hex literal or a `text-xs` line in a file outside the allow-lists
- **THEN** `npm test` fails and names the file
