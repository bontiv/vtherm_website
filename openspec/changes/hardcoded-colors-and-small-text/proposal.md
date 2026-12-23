# Proposal

## Why

Issue #235 is the follow-up of #210 (contrast and small text). #210 fixed the worst cases. What remains is a list of 11 items about hard-coded colors, 12 px text and low-contrast muted text. Measured on `latest` at `8a576dc` (Tailwind 4.1.18 colors read from `node_modules/tailwindcss/theme.css`):

- 12 px text: 44 lines with `text-xs` (37 in `app/[lng]/debugger/**`), 2 lines with `text-[11px]` and 1 with `text-[0.6875rem]` (11 px). No rule says which of them is body text.
- Muted text under 4.5:1: plugin filter count 2.63:1 (1.55:1 when the count is 0, because of `opacity-50`), log line numbers 2.63:1 (2.16:1 on a picked row), sidebar footer text 2.97:1 (light) and 2.87:1 (dark), the two device filter placeholders 1.95:1 (light) and 2.18:1 (dark), the dashboard link on the dark home card 2.60:1, the clear icon of the plugin search 2.63:1 (UI graphics need 3:1).
- 121 hex literals outside `app/globals.css` (counter H of `palette-logic`, still 121 at `8a576dc`). Most are already owned by `palette-logic` (issue #214). Some files are owned by no step: `components/ui/Breadcrumbs.tsx`, `PageHeader.tsx`, `BackToTop.tsx`, `components/NotFoundContent.tsx`, `components/PressReferenceCard.tsx`.

The issue says four hex values have no token: `#3a3a3a`, `#1f1f23`, `#00D9FF`, `#7CFC00`. None needs a new token: `palette-logic` task 1.1 defines the roles they map to, or removes them (see `design.md`).

## What Changes

- Define the 12 px rule: readable text is at least 14 px (`text-sm`); 12 px (`text-xs`) stays only for badges, counters, code or log cells and chart labels; nothing is 11 px. Of the 43 live `text-xs` lines, 13 move to `text-sm`, 30 stay at 12 px (listed in `design.md`). The 3 lines at 11 px move to `text-xs`.
- Fix the low-contrast muted text of items 4, 5, 6, 9 and 10 with measured values, and the Pagefind clear button (12.6 px, item 8).
- Split the hex work with `palette-logic`: this change does not repeat its step 7. It owns the inventory, the files no palette step names, the guard that proves the counters, and the 12 px text.
- Add guard tests (`tests/design/`) so the counts only go down.

## Out of scope

- Writing application code in this pull request. The pull request is a draft spec. The code is added to the same branch later, when the owner comments or adds the label `ready` to the pull request.
- The palette values, the dark header and the chart colors (`palette-logic`), headings, `Button` and callouts (`unify-visual-system`), the home layout (`home-reduce-panels`, `home-first-viewport`), the device list layout (`devices-support-first`).

## Capabilities

### New Capabilities
- `small-text-rule`: which text may be 12 px, and the target size of the rest.
- `muted-text-contrast`: minimum contrast of muted text, placeholders and UI icons, with the measured fixes.
- `hex-color-inventory`: the split of the remaining hex literals between this change and `palette-logic`, and the guard.

### Modified Capabilities
- None. `openspec/specs/` is empty on `latest`.

## Impact

- Files (implementation, later): `app/[lng]/debugger/components/*.tsx`, `app/[lng]/debugger/debugger.tsx`, `app/[lng]/plugins/{card,modal,table}.tsx`, `components/layout/Sidebar.tsx`, `components/search/pagefind.css`, `components/ui/{Breadcrumbs,PageHeader,BackToTop,Input,SearchBar}.tsx`, `components/{NotFoundContent,PressReferenceCard}.tsx`, `tests/design/`.
- Overlap and order: see `design.md`, "Split with palette-logic" and "Order of work". Open code pull requests #253 (stats page, step 5 of #212) and #254 (Button, step 3 of #212) are read, not changed: #254 removes the hex of `Button.tsx`; #253 moves `statsPageDetails.tsx`.
- No `.tsx` file changes in this pull request, so no Impeccable review is needed now. The implementation steps that edit `.tsx` follow `.kiro/steering/design-review.md`.

Issue: #235 (reference only; the keyword that links the issue is chosen when the implementation is added).
