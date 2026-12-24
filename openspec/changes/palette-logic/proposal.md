# Proposal

## Why

Color on the site carries no meaning, and the dark-mode header looks like an error.

- The shell uses three unrelated blues and a charcoal: a sky-blue header (`#3EB0F2`), a blue-400 footer (`#60A5FA`) and a near-black sidebar (`#121214` at 90%). Content adds a rust-orange h2 (`#B9471E`), a maroon h1 (`#800000`), navy callouts (`sky-950`), a cyan "MY" badge, a lawn-green hover (`#7CFC00`) and a yellow coffee button (`#FFDD00`).
- The logo is a blue half (`#4BBFF8` to `#3055E1`) and an orange half (`#FF9918` to `#FD5314`). Only the logo uses that pair. Maroon `#800000` is not in the logo.
- In dark mode the header background is `#800000` (class `dark:bg-vtherm-primary` in `components/layout/Header.tsx`). On staging it reads as an error bar on a dark blue page.
- 787 Tailwind palette classes and 134 hex literals (121 outside `app/globals.css`) sit next to 139 uses of the `vtherm-*` tokens. Color is chosen per file, not per role.

Issue: #214 (P2). This change is the specification. No code is written here.

## What Changes

- Define color **roles** as `@theme` tokens, derived from the logo: cool blue for chrome (header, footer, sidebar, links, focus), brand blue for actions, warm orange for heat, four status colors, and the neutral text and surface roles. Light and dark values are defined together, with a computed contrast ratio for every text and background pair. The choices (four status colors, navy sidebar, blue primary button, dark surface and others) are defaults that the owner can change through the open questions in `design.md`.
- Fix the dark-mode header: same blue family as the light header, not maroon (recommended: deep blue `#17305C`, white text 11.96:1; alternatives in `design.md`).
- Remove `#800000` and the unused `--color-primary` and `--color-secondary` aliases. Their only users are six lines in `app/[lng]/plugins/table.tsx`. Two of them (the "reset filters" buttons, l.316 and l.341) are maroon text on the dark page today (1.73:1).
- Migrate palette classes and hex literals to the tokens in small ordered pull requests, and guard the result with a test that fails on new off-token colors.
- **No code in this change.** Implementation follows `tasks.md` after the owner answers the open questions in `design.md` (each step lists the questions it needs; every question has a default).

## Capabilities

### New Capabilities

- `color-palette`: the roles, the token values, the contrast rules and the rule that colors outside the roles are not used.
- `dark-mode-header`: what the header (and footer and sidebar) look like in dark mode, and the rule that dark mode may not turn chrome red.

### Modified Capabilities

None. The repository has no `openspec/specs/` yet.

## Impact

- Code: `app/globals.css`, `components/layout/{Header,Footer,Sidebar}.tsx`, `components/ui/*`, `components/*.tsx`, every page under `app/[lng]/` (quick-start, versus, devices, plugins, home, debugger), `app/(nolang)/stats/*`, `components/search/pagefind.css`, `lib/plugindb.ts`. About 50 files carry palette classes.
- Tests: one new Vitest file (token contrast and an off-token guard). The repo has Vitest and no browser test runner.
- Build: no new dependency.
- Overlap: #212 (tokens, Button, Callout), #213 and #215 (home page), #235 (hex colors, same work as step 7), #216 and #239 (state colors, dark surface). Open PRs: #229 (same shell files) and #240 (spec, no file overlap). Merged: #237 and #238 (specs, no file overlap; #238 token names are not reconciled yet, a mapping is proposed), #243 (OpenSpec config) and #245 (data only). Details in `design.md`, "Dependencies and conflicts".
- Not affected: routes, copy, translations, search index, documentation rendering, `devicesdb`, `pluginsdb` data.
