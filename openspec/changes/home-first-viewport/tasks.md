# Tasks

Each task is one reviewable PR-sized step, in order. Do not start task group 2 or later before the owner answers the Open Questions in `design.md` that the group names. Every PR touching a `*.tsx` file also runs the Impeccable review of `.kiro/steering/design-review.md` and reports it in the PR body. Every PR links the issue with `Refs #213` until the last one, which uses `Fixes #213`.

## 1. Baseline (needs no decision)

- [ ] 1.1 Write a small measurement script (kept outside the shipped code, for example under `scripts/`) that loads `/<lng>/` at 1280x800 and 390x844 and prints the y-positions of the `h1`, the hero image, the proof line, the action, the heating title and the first card row, the gap between the hero and the heating section, and the layout shift. Verify: run it against staging and compare with the "Measured first screen" table in `design.md`.
- [ ] 1.2 Run Lighthouse (mobile and desktop presets) on staging `/fr/` and record LCP, CLS, total transfer size and the LCP element (per preset) in the PR body. Verify: the numbers are in the PR; they are the baseline for the budgets of the spec (Open Question 8).

## 2. Proof line (after Open Questions 2 and 3)

- [ ] 2.1 Add a build-time helper that reads `versatile_thermostat.total` from the Home Assistant analytics file and reuses `getRepoStars`, returns `undefined` for a figure it cannot read (never `0`), and never throws. The analytics file is about 782 KB and the fetch in `app/(nolang)/stats/page.tsx` has no timeout and no try/catch, so the helper does not copy it: it sets a timeout (for example `AbortSignal.timeout(10000)`), `cache: 'force-cache'` (the page is a static export) and a try/catch around the fetch and the JSON parse; check whether `getRepoStars` has a timeout and add one if not. Verify: a unit test with a mocked `fetch` covers both sources answering, one failing, one timing out, both failing.
- [ ] 2.2 Add a server component that renders the proof line from the helper: text only, numbers formatted with the page language, the stars figure linked to the GitHub repository, the instances figure linked as decided in Open Question 3 (plain text until #238 task 5 has landed), label qualified as decided in Open Question 2, nothing rendered when no figure is available. Verify: a unit test of the formatting in `en`, `fr`, `de`; the spec scenarios "Both sources answer", "One source fails", "Both sources fail".
- [ ] 2.3 Add the `hero` keys to `public/locales/{en,fr,de}/home.json`, and a test that the three files have the same key set. Verify: the test passes and fails when a key is removed from one file.

## 3. Hero text and quiz entry (after Open Questions 2, 4, 6 and 7)

- [ ] 3.1 In `app/[lng]/page.tsx`, replace the five shields.io badges by the proof line, remove the `preconnect` to `img.shields.io` and the unused `stable_release` constant. Verify: no request to `img.shields.io` on the page (browser network log), `npm run lint` and `npm test` pass.
- [ ] 3.2 Remove the empty band: reduce the hero bottom spacing and the gap above the heating section on this page only. Verify: with the task 1.1 script, the gap is at most 32 px at both sizes, the heating title is inside the viewport at both sizes, and the top edge of each first-row card is above y=800 at 1280x800. This check passes with the single-column hero of this step; task 4.2 repeats it with the two-column hero, where the visible card height shrinks (see Open Question 10).
- [ ] 3.3 No-regression check on the Home Assistant install action: the badge measures 297x47 px at both sizes today (the image markup says height 40, the clickable `<a>` box is 47), already above 44 px. Keep that height (use the `min-h-11 md:min-h-0` rule of PR #229 only if the markup changes). Verify: the script reports an action height of at least 44 px at 390x844, same as the baseline.

## 4. Hero image (after Open Questions 1, 5 and 6)

- [ ] 4.1 Create the three cropped screenshots (`en`, `fr`, `de`) of the chosen view, 1.5x to 2x of the drawn width, at most 100 KB each, and add them under `public/img/`. Check the content of the screenshot first: if it shows real entity or room names, ask the owner to confirm they may be public or replace them by labelled demonstration data (Open Question 11). Check how the file looks on the dark page background (Open Question 12). Verify: file sizes and pixel sizes listed in the PR body; at the drawn size (file height scaled to the rendered width), the smallest text that carries information is at least 10 CSS px high in each of the three files (measure it on the drawn image, not on the file).
- [ ] 4.2 Add the image to the hero as a second column on desktop and below the proof line on mobile, with `loading="eager"` and `fetchPriority="high"` (`priority` is deprecated since Next.js 16, and `preload` is not used: Next.js advises against it when the LCP image depends on the viewport, and here the image is below the first screen on mobile), explicit `width` and `height`, `sizes`, and the localized `alt` from `home.json`. Verify: the script shows at least 50% of the image inside 1280x800, the heating title still inside 390x844, and the image has a non-empty `alt` in the three languages. Repeat the task 3.2 checks (heating title inside the viewport at both sizes, gap at most 32 px, top edge of each first-row card above y=800 at 1280x800): the two-column hero is taller than the single-column one, so this is where the card depth can fail. If it does, apply the owner's answer to Open Question 10 and report the measured card depth in the PR body. Run the dark-mode check of the spec (Open Question 12).
- [ ] 4.3 Apply the decision of Open Question 5 to the lower Dashboard section (remove its image, keep it, or merge). Verify: the page does not load the same image file twice at two places unless the owner chose to.

## 5. Final check

- [ ] 5.1 Run Lighthouse (mobile and desktop) and the task 1.1 script on the staging build of the last PR, in `en`, `fr` and `de`. Verify against the spec: LCP at most 2.5 s (and at most 10% above the task 1.2 baseline on mobile), CLS at most 0.05, the first-viewport scenarios at both sizes (title inside, top edge of the cards above y=800), the dark-mode scenario, no text cut in `de` at 390x844, one `h1`. Also check in the staging HTML that the hero image has no `rel=preload` link that delays the mobile LCP. Put before and after numbers in the PR body, with `Fixes #213`.
- [ ] 5.2 Run Impeccable `critique`, `audit` and `detect` on the touched `*.tsx` files, fix every P0 and P1, and list what is left in the PR body. Verify: the "Impeccable review" section of the PR body is complete.

## Workflow follow-up

- Review the spec with the owner and get the answers to the Open Questions before starting group 2.
- Merge order with other work: groups 3 and 4 land before issue #215; coordinate with issue #212 (spec PR #238) on the `h1` and button style (the second to land rebases). Before task 3.1, read the answer to Open Question O2 of #238 (does the home `h1` keep `text-5xl md:text-6xl`?): it changes the hero height measured in task 3.2.
- Do not link the instances figure to `/stats/` before task 5 of #238 (`/stats/` moves into `app/[lng]/stats/`) has landed; until then task 2.2 renders the figure as plain text.
- A spec for #214 (palette) and one for #215 (home stacked panels, same page) are in progress: re-read them before task 3.1.
- Archive this change after the last PR is merged.
