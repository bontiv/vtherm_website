# Tasks

Each task is one reviewable PR-sized step, in order. Do not start a group before the owner answers the Open Questions of `design.md` that the group names. Every PR that touches a `*.tsx` file also runs the Impeccable review of `.kiro/steering/design-review.md` (`critique`, `audit`, `detect` on the touched files) and reports it in the PR body. Every PR links the issue with `Refs #215` until the last one, which uses `Fixes #215`. Every PR that changes `home.json` changes `en`, `fr` and `de` together.

## 1. Baseline and guards (needs no decision)

- [x] 1.1 Write the measuring script described in `design.md` ("Measuring script"), kept outside the shipped code (for example under `scripts/`). It prints, for `/<lng>/` and `/<lng>/quick-start/` at 1280x800 and 390x844: section list with top and height, page height, height below the hero, number of tinted panels, number of content boxes (with the icon chip and button face exclusions), the heading outline. Verify: run it on staging in `en`, `fr`, `de` and reproduce the tables of `design.md`: 26 raw and 18 content boxes in `fr` (24 raw and 16 in `en` and `de`: the press cards in a closed `details` have no box; 15 with the press section off), 8 `h2`, page heights 8,584 / 7,968 / 8,362 (390x844) and 4,566 / 4,310 / 4,419 (1280x800) on the home page.
- [x] 1.2 Add two Vitest tests: the three `public/locales/*/home.json` hold the same key set; and every `t('<key>')` call of the `home` namespace in `app/[lng]/page.tsx` (not `common_t`) exists in the three files, a template key such as `` t(`heating.${page.key}.title`) `` being checked for every child object of its prefix. Verify: both pass, the first fails when one key is removed from one file, the second fails when a key is removed from all three or a `t('...')` call names an unknown key.
- [x] 1.3 Read the current state of #213 (PR #237), #212 (PR #238), #214 (PR #241), #233 and #235 (`gh pr list`, `gh issue view`). Rebase on `origin/latest`. Verify: the order of `design.md` ("Dependencies and conflicts") still holds, or update the task order with the owner. If #233 (font) or #213 (hero) merged, run task 1.1 again and update the baselines and the limits of the specs before going on.

## 2. Quick-start index (after Open Question 7)

- [x] 2.1 In `app/[lng]/quick-start/page.tsx`, replace `<DashboardSection>` by one link line to `/plugins/#bontiv/vtherm_dashboard` using `quickstart.common.dashboard.more`. Put `id="dashboard"` on that line (the index loses the one of `DashboardSection`). Keep `DashboardSection` and the four tutorials unchanged. Verify: the script shows one Dashboard link and no `dashboard.desc` text on the index, the tutorials still render the block, the index is at most 5,200 px at 390x844 and 2,500 px at 1280x800, the tiles are in the first viewport, `npm run lint` and `npm test` pass.

## 3. Why and installation in one column (after Open Question 4)

- [x] 3.1 In `app/[lng]/page.tsx`, merge the two columns into one section: `h2` `why`, its paragraph, `h3` `easy-install`, its paragraph, then the `config-guide` link and the `install-guide` link (`/docs/installation/`). No key change. Verify: the section has one `h2` and one `h3`, both texts present, both links present, no text cut in `de` at 390x844. Measured 2026-12-24 (localhost:3101, en/fr/de, 1280x800 and 390x844): 1 `h2` and 1 `h3`, links `/docs/creation/` and `/docs/installation/` present, 44 px targets at 390x844, no horizontal overflow in `de` (page 375 px wide in a 390 px window).

## 4. Remove the closing call to action (after Open Questions 3 and 10; needs task 3)

- [x] 4.1 Remove the `CtaSection` block and its import from `app/[lng]/page.tsx`. Keep the component and its other uses. If the owner chose a plain closing line (Open Question 3), render it without a box. Verify: `git grep -n CtaSection -- app` still lists the four tutorials and the three comparison pages and no longer the home page; `/docs/installation/` is still linked from the home page.
- [x] 4.2 Remove `cta.*` from the three `home.json` once nothing reads it (`git grep -n "cta\." -- app components` for the `home` namespace). Verify: the key-parity test and the `t()` key test of task 1.2 pass (`npm run lint` cannot find a missing key: a missing key renders as the key text), and the built `/en/`, `/fr/` and `/de/` pages hold no raw key text such as `cta.title`. Measured: no raw key text in the six cells (en, fr, de at both sizes); the test of 1.2 passes.

## 5. Dashboard section without a box (after Open Question 5; coordinate with #213)

- [x] 5.1 Remove the panel classes (tint, border, padding, radius) from the Dashboard section in `app/[lng]/page.tsx`. Keep the text, the link, the localized screenshot and its frame. If #213 changed this section, apply Open Question 5 instead. Verify: the section is not a tinted panel or a content box in the script output, the image keeps its `alt` in the three languages, and the section order is unchanged. Measured: Dashboard section transparent, border 0, radius 0, 1 `h2`, 1 `p`, 1 link, image `alt` non-empty (100 to 112 characters) in en, fr, de; order unchanged.

## 6. Three feature rows (after Open Questions 2 and 10)

- [x] 6.1 (the owner approved the English text of the three rows, titles and paragraphs, in the chat of 2026-12-24) Write the English text of the three rows (title, paragraph merged from the two descriptions, two link labels), reusing the existing sentences and adding no claim. Verify: the owner approves the text in the PR; a table in the PR body maps every baseline sentence to the row that carries it.
- [x] 6.2 Add the three rows to `en`, `fr` and `de` `home.json`. Verify: the key-parity test passes.
- [x] 6.3 In `app/[lng]/page.tsx`, replace `FEATURES` and `FeatureCard` by the three rows (no box, no icon chip, one `h3`, one paragraph, two links), keep the "See the comparisons" link, remove the unused icon imports. Verify: six docs links and `/versus/` present, three `h3`, the six docs links and the `/versus/` link with a 44 px target at 390x844 with touch emulation (`pointer: coarse`), the section is at most 65% of its baseline height (1,570 / 1,444 / 1,563 px in `fr` / `en` / `de`; Question 8). Measured at 390x844 with touch emulation: 1,338 / 1,232 / 1,338 px (55% / 55% / 56%); 3 `h3`; six docs links and `/versus/` all 44 px tall.
- [x] 6.4 Remove `cards.*` and `learn-more` from the three `home.json` if the owner agreed (Open Question 10). Verify: the key-parity test and the `t()` key test of task 1.2 pass.

## 7. Tools and press as plain rows (after Open Question 6)

- [x] 7.1 Make the two tool links plain rows (no tint) in `app/[lng]/page.tsx`. Verify: no content box in the section, link affordance and focus indicator visible, 44 px target at 390x844 with touch emulation (`pointer: coarse`). Measured: tool rows 126 to 152 px tall, 0 content boxes in the section, keyboard focus outline 2 px solid on each link.
- [x] 7.2 Make `PressReferenceCard` a plain row (no border, no fill, same props and content). Verify: with `FEATURE_PRESS_REFERENCES=true` the section has no content box, the `details` for other languages opens by keyboard, the logo `alt` stays empty as before. Production has the flag off (Question 6): this step is the last of group 7, checked on a staging build with the flag on (same PR as the other groups: one PR per change), and the height limits are measured with the flag off and on. Measured with the flag on (dev server, `FEATURE_PRESS_REFERENCES=true`): 1 content box in total, `details` opens with Enter, logo `alt` empty, summary 44 px at 390x844; heights in 9.1.

## 8. Flat heating tiles in the one panel (after Open Question 1 and after #213 moved the section)

- [x] 8.1 Add the optional flat prop to `components/HeatingTypeCard.tsx` (default unchanged) and use it on the home page. If the owner chose to drop the panel instead (Open Question 1), remove the panel classes and keep the tiles boxed. Verify: on the home page the panel is the only content box and the tiles are not boxes; on `/quick-start/` the tiles keep their box; hover and keyboard focus are visible on each tile. Measured: home panel is the only content box (1), the 4 tiles have border 0 and a transparent fill; `/fr/quick-start/` tiles keep 1 px border and a white fill. Keyboard focus outline 2 px. Hover is read from the code only (`hover:bg-white/60`, scale, arrow): the test browser has no `(hover: hover)`.
- [x] 8.2 Add the Vitest text scan: `app/[lng]/page.tsx` does not import `CtaSection` and, from the `{/* Heating types */}` comment to the end of the file, holds at most one `rounded-2xl` element with a `bg-` tint class (the hero of #213 is above the comment and cannot trip it). Verify: the scan passes, and fails when a second panel is added below the comment. If #212 task 4 has already moved the panel into `Callout` (Question 12), count `<Callout` elements instead.

## 9. Final check

- [x] 9.1 Run the script on the staging build of the last PR in `en`, `fr` and `de`, at both sizes, with the press section on and off if the flag allows it. Verify against the specs: one tinted panel, one content box, section order, `h2` count (5 without press, 6 with), heading outline without skipped levels, heights below the hero within budget at both sizes, content boxes 1 (15 baseline with the press section off), link targets of the baseline still present. Put baseline and final numbers in the PR body with `Fixes #215`. Measured 2026-12-24 on `next dev` at localhost:3101 (the owner counts it as staging): tables in the PR body.
- [x] 9.2 Run Impeccable `critique`, `audit` and `detect` on the touched `*.tsx` files, fix every P0 and P1, and list what is left in the PR body. Verify: the "Impeccable review" section of the PR body is complete. Done: `detect` returns `[]` on the three touched `.tsx`; critique and audit with browser and screenshots found no P0 or P1.
- [x] 9.3 Check light and dark mode, keyboard order (Tab through the page), and `prefers-reduced-motion`, on `/fr/` at both sizes. Verify: screenshots or notes in the PR body. Done: notes in the PR body.

## Workflow follow-up

- Review the specs with the owner and get the answers to the Open Questions before starting group 3.
- Merge order with other work: #213 steps 3 and 4 before group 5 and group 8; #212 tasks 2.2, 2.3 and 3.2 run before this change (rebase); this change before #212 task 4, before the `page.tsx` part of #235 and before the recolouring of #214. Measure again after #233 (font) merges.
- Archive this change after the last PR is merged.
