# Proposal

## Why

Issue #235 is the follow-up of #210 (contrast and small text). #210 fixed the worst cases. What remains is a list of 11 items about hard-coded colors, 12 px text and low-contrast muted text. Measured on `latest` at `b2c4283` (Tailwind 4.1.18 colors read from `node_modules/tailwindcss/theme.css`):

- 12 px text: 44 lines with `text-xs` (37 in `app/[lng]/debugger/**`), 2 lines with `text-[11px]` and 1 with `text-[0.6875rem]` (11 px). No rule says which of them is body text.
- Muted text under 4.5:1: plugin filter count 2.63:1 (1.55:1 when the count is 0, because of `opacity-50`), log line numbers 2.63:1 (2.16:1 on a picked row), the two device filter placeholders 1.95:1 (light) and 2.18:1 (dark), the dashboard link on the dark home card 2.60:1, the clear icon of the plugin search 2.63:1 (UI graphics need 3:1), and the `BackToTop` link 3.92:1 on the dark page (no `dark:` class).
- 116 hex literals outside `app/globals.css` (counter H of `palette-logic`; 121 at `8a576dc`, 116 at `b2c4283` after #254 removed the 5 of `Button.tsx`). All 116 are owned by `palette-logic` (issue #214): its steps 2, 4, 6 and 7 name every file, step 7.4 covers the remaining hex in `components/ui/*` (`Breadcrumbs`, `PageHeader`, `BackToTop`, `Input`, `SearchBar`), step 6.1 names the 404 and press cards (`NotFoundContent`, `PressReferenceCard`), and step 9.1 requires H = 0 outside `lib/chart-colors.ts`. Two changes editing the same files would conflict, so this change leaves them. No file is left without an owner.

The issue says four hex values have no token: `#3a3a3a`, `#1f1f23`, `#00D9FF`, `#7CFC00`. None needs a new token: `palette-logic` task 1.1 defines the roles they map to, or removes them (see `design.md`). `#3a3a3a` has 9 uses, `#1f1f23` 2, `#00D9FF` 2 and `#7CFC00` 9 on `b2c4283`.

## What Changes

- Define the 12 px rule: readable text is at least 14 px (`text-sm`); 12 px (`text-xs`) stays only for badges, counters, code or log cells and chart labels; nothing is 11 px. Of the 42 `text-xs` lines that render text, 12 move to `text-sm` and 30 stay at 12 px (listed in `design.md`); 2 more lines render nothing (a comment and an empty paragraph in `Sidebar.tsx`). The 3 lines at 11 px move to `text-xs`.
- Fix the low-contrast muted text of items 4, 5, 6, 9 and 10 with measured values, the `BackToTop` dark class, the kept 12 px lines that measure under 4.5:1, and the Pagefind clear button (12.6 px, item 8).
- Leave all hex work to `palette-logic`. This change edits no hex literal. It owns the 12 px rule, the contrast fixes with slate classes, the check that the four "no token" values are covered, and the 12 px guard.
- Add guard tests (`tests/design/`) so the 12 px count only goes down.

## Out of scope

- Writing application code in this pull request. The pull request is a draft spec. The code is added to the same branch later, when the owner comments or adds the label `ready` to the pull request.
- Every hex literal, the palette values, the dark header and the chart colors (`palette-logic`), headings, `Button` and callouts (`unify-visual-system`), the home layout (`home-reduce-panels`, `home-first-viewport`), the device list layout (`devices-support-first`).

## Capabilities

### New Capabilities
- `small-text-rule`: which text may be 12 px, and the target size of the rest.
- `muted-text-contrast`: minimum contrast of muted text, placeholders and UI icons, with the measured fixes.
- `hex-color-inventory`: the split of the remaining hex literals between this change and `palette-logic`, and the guard.

### Modified Capabilities
- None. `openspec/specs/` is empty on `latest`.

## Impact

- Files (implementation, later): `app/[lng]/debugger/components/*.tsx`, `app/[lng]/debugger/debugger.tsx`, `app/[lng]/plugins/{table,modal}.tsx`, `components/ui/BackToTop.tsx`, `components/search/pagefind.css`, `tests/design/`. The hex files are not edited here.
- Overlap and order: see `design.md`, "Split with palette-logic" and "Order of work". #254 (Button) is merged (`b2c4283`). #253 (stats page) was closed without merging: the owner keeps `/stats/` as a special non-localized page, and this change does not touch it.
- No `.tsx` file changes in this pull request, so no Impeccable review is needed now. The implementation steps that edit `.tsx` follow `.kiro/steering/design-review.md`.

Issue: #235 (reference only; the keyword that links the issue is chosen when the implementation is added).
