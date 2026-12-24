# Proposal

## Why

The home page does not show the product in its first viewport. At 1280x800 the visitor sees a title, five third-party badges, a two-line subtitle and the Home Assistant "open repository" badge. At 390x844 the five badges wrap to three rows and the "What is your heating system?" title sits on the last pixel row of the screen. The only product image (VTherm Dashboard) is 1,240 px down on desktop and 2,734 px down on mobile. A visitor who is deciding whether VTherm fits their heating sees no room, no temperature and no curve before scrolling. Source: issue #213 (P1, Impeccable design critique). Measurements are in `design.md`.

## What Changes

- Replace the five shields.io badges in the hero by one proof line made of real, sourced figures (active instances from Home Assistant analytics, GitHub stars).
- Put one real product image in the hero, next to the text, with a reserved size, eager loading and high fetch priority (no `priority`, deprecated in Next.js 16; no `preload`).
- Remove the empty band between the hero and the heating-type section so the entry to the quiz ("What is your heating system?") starts in the first viewport, on desktop and on mobile.
- Known limit: on mobile the default does not show the product in the first screen (Open Question 6). The image sits after the heating-type section, near y 2000 (2,734 today), so the expected result of issue #213 ("a visitor sees a result in the first viewport") holds on desktop only. Mobile shows the heating-type chooser and the proof line instead. The owner's option (image above the title) meets the expectation on mobile, at the cost of pushing the chooser down.
- Keep one primary action in the hero. The Home Assistant "open repository" badge stays reachable (placement decided by the owner, see Open Questions in `design.md`).
- Add the new strings in English, French and German, and the alt text of the new image in the three languages.
- Remove the `preconnect` to img.shields.io if no shields.io badge remains on the page, and the hard-coded `stable_release` (`9.3.*`, already stale: the latest release is 13.0.1).
- Choices that belong to the owner (image, wording, links, badge, mobile image placement, primary action, card depth on desktop, dark mode, demo data) are Open Questions in `design.md` with a default; the spec does not fix them.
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
- Overlap with other work (state on 2026-12-23, `latest` at c2e2962): spec PR #238 (issue #212: h1 scale, `Button`, `/stats/` stays a non-localized page outside the shell by owner decision; its question O2 is about the home `h1`), open draft PR #229 (issue #207, touch targets), spec PR #241 (issue #214, palette; no file conflict), spec PR #240 (issue #215, home stacked panels, same page; high overlap on `app/[lng]/page.tsx`), PR #243 (`openspec init`, issue #242; no file conflict), PR #245 (sort devices, `devicesdb/devices.json` and `.kiro/steering/data-sort.md` only; no overlap), and the open issues #233 (font) and #235 (remaining hard-coded colors). PRs #227, #228, #230, #234 and #236 are already merged, and none of them touches the home page files. Details in `design.md`, section "Dependencies and conflicts".
- Not affected: `devicesdb`, `pluginsdb`, documentation rendering, quick-start pages, the search index.
