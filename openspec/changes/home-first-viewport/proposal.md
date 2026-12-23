# Proposal

## Why

The home page does not show the product in its first viewport. At 1280x800 the visitor sees a title, five third-party badges, a one-line subtitle and the Home Assistant "open repository" badge. At 390x844 the five badges wrap to three rows and the "What is your heating system?" title sits on the last pixel row of the screen. The only product image (VTherm Dashboard) is 1,240 px down on desktop and 2,734 px down on mobile. A visitor who is deciding whether VTherm fits their heating sees no room, no temperature and no curve before scrolling. Source: issue #213 (P1, Impeccable design critique). Measurements are in `design.md`.

## What Changes

- Replace the five shields.io badges in the hero by one proof line made of real, sourced figures (active instances from Home Assistant analytics, GitHub stars).
- Put one real product image in the hero, next to the text, with a reserved size and priority loading.
- Remove the empty band between the hero and the heating-type section so the entry to the quiz ("What is your heating system?") starts in the first viewport, on desktop and on mobile.
- Keep one primary action in the hero. The Home Assistant "open repository" badge stays reachable (placement decided by the owner, see Open Questions in `design.md`).
- Add the new strings in English, French and German, and the alt text of the new image in the three languages.
- Remove the `preconnect` to img.shields.io if no shields.io badge remains on the page.
- **No code in this change.** This change is the specification. Implementation follows in the PR-sized steps of `tasks.md`, after the owner answers the open questions.

## Capabilities

### New Capabilities

- `home-first-viewport`: what the home page shows without scrolling at 1280x800 and 390x844: product image, proof line, one primary action, the entry to the heating-type quiz, plus the loading and stability budget of that first screen and the three-language requirement.

### Modified Capabilities

None. The repository has no `openspec/specs/` yet, so there is no existing capability to modify.

## Impact

- Code: `app/[lng]/page.tsx` (hero and heating section), possibly one new component under `components/` for the proof line, `components/HacsInstallBadge.tsx` (only if its placement or size changes).
- Content: `public/locales/{en,fr,de}/home.json` (new keys, three languages), possibly a new image under `public/img/`.
- Build: a build-time fetch of the Home Assistant analytics file and the GitHub stars (both already fetched by `app/(nolang)/stats/page.tsx` and `lib/github.ts`). No new dependency.
- Overlap with other work: issues #212, #214, #215 and open PRs #229, #234, #236. Details in `design.md`, section "Dependencies and conflicts".
- Not affected: `devicesdb`, `pluginsdb`, documentation rendering, quick-start pages, the search index.
