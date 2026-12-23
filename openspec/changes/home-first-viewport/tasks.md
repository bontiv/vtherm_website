# Tasks

Each task is one reviewable PR-sized step, in order. Do not start task group 2 or later before the owner answers the Open Questions in `design.md` that the group names. Every PR touching a `*.tsx` file also runs the Impeccable review of `.kiro/steering/design-review.md` and reports it in the PR body. Every PR links the issue with `Refs #213` until the last one, which uses `Fixes #213`.

## 1. Baseline (needs no decision)

- [ ] 1.1 Write a small measurement script (kept outside the shipped code, for example under `scripts/`) that loads `/<lng>/` at 1280x800 and 390x844 and prints the y-positions of the `h1`, the hero image, the proof line, the action, the heating title and the first card row, the gap between the hero and the heating section, and the layout shift. Verify: run it against staging and compare with the "Measured first screen" table in `design.md`.
- [ ] 1.2 Run Lighthouse (mobile and desktop presets) on staging `/fr/` and record LCP, CLS, total transfer size and the LCP element in the PR body. Verify: the numbers are in the PR; they are the baseline for the budgets of the spec (Open Question 8).

## 2. Proof line (after Open Questions 2 and 3)

- [ ] 2.1 Add a build-time helper that reads `versatile_thermostat.total` from the Home Assistant analytics file and reuses `getRepoStars`, returns `undefined` for a figure it cannot read (never `0`), and never throws. Verify: a unit test with a mocked `fetch` covers both sources answering, one failing, both failing.
- [ ] 2.2 Add a server component that renders the proof line from the helper: text only, numbers formatted with the page language, each figure linked to its source, label qualified as decided in Open Question 2, nothing rendered when no figure is available. Verify: a unit test of the formatting in `en`, `fr`, `de`; the spec scenarios "Both sources answer", "One source fails", "Both sources fail".
- [ ] 2.3 Add the `hero` keys to `public/locales/{en,fr,de}/home.json`, and a test that the three files have the same key set. Verify: the test passes and fails when a key is removed from one file.

## 3. Hero text and quiz entry (after Open Questions 2, 4, 6 and 7)

- [ ] 3.1 In `app/[lng]/page.tsx`, replace the five shields.io badges by the proof line, remove the `preconnect` to `img.shields.io` and the unused `stable_release` constant. Verify: no request to `img.shields.io` on the page (browser network log), `npm run lint` and `npm test` pass.
- [ ] 3.2 Remove the empty band: reduce the hero bottom spacing and the gap above the heating section on this page only. Verify: with the task 1.1 script, the gap is at most 32 px at both sizes, the heating title is inside the viewport at both sizes, and 120 px of each first-row card is inside the viewport at 1280x800.
- [ ] 3.3 Keep the Home Assistant install action reachable with a clickable area of at least 44 px on mobile, using the same `min-h-11 md:min-h-0` rule as PR #229. Verify: the script reports the action height at 390x844.

## 4. Hero image (after Open Questions 1, 5 and 6)

- [ ] 4.1 Create the three cropped screenshots (`en`, `fr`, `de`) of the chosen view, 1.5x to 2x of the drawn width, at most 100 KB each, and add them under `public/img/`. Verify: file sizes and pixel sizes listed in the PR body; the thermostat name and a temperature are readable in each.
- [ ] 4.2 Add the image to the hero as a second column on desktop and below the proof line on mobile, with `priority`, explicit `width` and `height`, `sizes`, and the localized `alt` from `home.json`. Verify: the script shows at least 50% of the image inside 1280x800, the heating title still inside 390x844, and the image has a non-empty `alt` in the three languages.
- [ ] 4.3 Apply the decision of Open Question 5 to the lower Dashboard section (remove its image, keep it, or merge). Verify: the page does not load the same image file twice at two places unless the owner chose to.

## 5. Final check

- [ ] 5.1 Run Lighthouse (mobile and desktop) and the task 1.1 script on the staging build of the last PR, in `en`, `fr` and `de`. Verify against the spec: LCP at most 2.5 s, CLS at most 0.05, the first-viewport scenarios at both sizes, no text cut in `de` at 390x844, one `h1`. Put before and after numbers in the PR body, with `Fixes #213`.
- [ ] 5.2 Run Impeccable `critique`, `audit` and `detect` on the touched `*.tsx` files, fix every P0 and P1, and list what is left in the PR body. Verify: the "Impeccable review" section of the PR body is complete.

## Workflow follow-up

- Review the spec with the owner and get the answers to the Open Questions before starting group 2.
- Merge order with other work: groups 3 and 4 land before issue #215; coordinate with issue #212 on the `h1` and button style (the second to land rebases).
- Archive this change after the last PR is merged.
