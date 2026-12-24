# Tasks

Implementation follows after the owner answers the open questions of `design.md` (each has a default). The change is one pull request (owner rule): one branch, one commit per group. The PR body links the issue with `Fixes #216`, or `Refs #216` while the PR is a draft that must not close it. Every PR that edits a `.tsx` file runs the Impeccable review of `.kiro/steering/design-review.md`. A PR that edits `devicesdb/devices.json` runs `npm run sort-devices` first.

## 0. Before any code

- [x] 0.1 Merge #229 (touch targets) or agree to rebase on it; it edits `ListDevices.tsx`. Done: #229 is merged (commit `719c8d7`) and this branch is on `latest`.
- [x] 0.2 Record the "before" values on staging in the first implementation PR: devices fully visible in the first screen at 390x844 and 1280x800 (today 0 cards at 390x844 and 0 at the 657 px tall desktop viewport), page height (23,731 px mobile, 8,649 px desktop at 657 px tall), Lighthouse CLS, LCP and total weight for `/fr/devices/` (no baseline exists), image weight of the 68 photos.
  - Measured offline on `latest` (`b49d529`): 68 devices (13 supported, 20 community, 31 partially, 4 unsupported); 36 brands; 29 devices with a buy link; 26 photos are local files (2,280,505 bytes in total), 42 are remote URLs.
  - Measured 2026-12-24 with the Kiro headless browser on `https://staging.versatile-thermostat.org/fr/devices/` (baseline of `latest` on staging, not of this change; one load, cache state unknown, `js` with PerformanceObserver `buffered: true`):

    | Viewport | Cards fully visible | First card top / height | Page height | CLS | LCP |
    | --- | --- | --- | --- | --- | --- |
    | 390x844 | 0 of 68 | 683 / 333 px | 23,169 px | 0 | 524 ms (a `p`) |
    | 1280x800 | 3 of 68 | 345 / 357 px | 8,409 px | 0 | 408 ms (an `img`) |

    The 390 px load transferred 76,681 bytes counted by the page (`transferSize`; the lazy images and the cross-origin hosts report 0, so this is not the page weight). Lighthouse is not available: no Lighthouse score and no total weight are recorded.
  - Not measured (needs Chrome or a build, not run here): Lighthouse score and total weight of `/fr/devices/`, weight of the 42 remote photos (now local: 2,493,649 bytes for 40 files, see 4c). (Cards in the first screen, page height, CLS and LCP of `latest` are in the staging table of the PR body.) The values in the task text above come from the design and were not re-measured. They stay to be recorded in the first PR that has a build.
- [x] 0.3 Owner answers Q1 to Q12 (defaults in `design.md`). Q1, Q2, Q6, Q7, Q9 and Q12 gate step 3. Q3, Q4, Q5 and Q11 gate step 4. Q8 gates step 2. Done: the owner put the `ready` label on #216 and chose the defaults of Q1 to Q12.

## 1. Tests first (no UI)

- [x] 1.1 `tests/devices/order.test.ts` (vitest, node): `devicesdb/devices.json` is ordered by state (supported, community, partially, unsupported), then a to z by card name with the same comparison as `scripts/sort-devices.mjs` (`localeCompare`, `sensitivity: 'base'`; the script passes `undefined` as the locale, which follows the machine, so the test pins the locale `fr` and the limit is noted in a comment: `shortcut: pinned locale, same result only if the script runs under a French-compatible collation`); every `state` is one of the four.
- [x] 1.2 Add the missing German key: `public/locales/de/devices.json` has no `contributing` (checked on `latest` at `0afbbc0`: `en` and `fr` have it, 73 keys each side otherwise equal; `de` has 72). Add `"contributing": "Gerät hinzufügen"` (en: "Add a device", fr: "Ajouter un appareil"). Today the German page falls back to English for the notice button.
- [x] 1.3 `tests/devices/i18n.test.ts`: the key sets of `public/locales/{en,fr,de}/devices.json` are equal. It fails on `latest` today (only `contributing` is missing in `de`) and passes after 1.2; it then guards the new keys of step 3.
- [x] 1.4 A pure helper (for example `lib/devices-list.ts`) that groups a device array by state in the fixed order without sorting, counts devices per state, and lists the brands with at least 3 devices, case-insensitively. Tests: 13, 20, 31, 4 from the real file; six chips with Moes at 8.
- Check: `npm test` passes.

## 2. State component

- [x] 2.1 Add `components/devices/SupportState.tsx` (icon from Heroicons, word from `states.<state>`, color from `state-color.css` classes or, after #241, status tokens). Props: `state`, optional `quirk` label for the detail page (it uses `deviceStateLabel`).
- [x] 2.2 Use it in `app/[lng]/devices/[slug]/page.tsx` (lines 102 to 107) with no visual change other than the icon.
- Check: contrast of the four states measured in light and dark mode (4.5:1 text, 3:1 icon); grayscale screenshot shows four distinct states.

## 3. List, groups, photo box

- [x] 3.1 Rewrite the render part of `ListDevices.tsx`, and remove the existing `<h2 className="sr-only">{t('all-devices')}</h2>` (line 146) so the outline has only the four state `h2`: `section` per state with `h2`, count and description; `ul` of rows; row link with state, name, brand, type; separate buy link when `affiliate` exists for the language; photo box with `alt=""`; empty state and `role="status"` count. Keep `parseFilters`, `serializeFilters`, `updateFilters` and the 300 ms debounce unchanged.
- [x] 3.2 Move the notice below the list (Q6). Use `Button` with `href` and `Callout` if #238's tasks 3 and 4 have landed; otherwise keep the markup and leave the migration to them. Done: `Button` is used; `components/ui/Callout.tsx` does not exist on `latest`, so the notice keeps its markup.
- [x] 3.3 Add the new keys in `en`, `fr` and `de`.
- Check (superseded by 4b: measured 3 rows at 390x844 and 4 tiles at 1280x800; page height 8,418 px at 390 px with a 15 px classic scrollbar, cap 9,000 px): Lighthouse CLS at most 0.01; `?state=`, `?type=`, `?manufacturer=`, `?model=` links still work; the heading outline is `h1` then `h2`; targets at least 44 px with touch emulation (`pointer: coarse`) at 390 px.

## 4. Filters

- [x] 4.1 Four state toggles with counts replace the state select (Q3). Same `?state=` parameter.
- [x] 4.2 Brand chips from the helper of 1.4 (Q4, Q5); the chip sets `manufacturer`.
- [x] 4.3 Mobile disclosure for the secondary filters (Q11), with the count of active filters.
- Check: Tab and Space walk; `aria-pressed` follows the URL; fr, en and de labels at 390 px stay on at most 2 lines; the first-screen counts of step 3 still hold.

## 4b. Layout after owner feedback on #266 (2026-12-24)

- [x] 4b.1 Critique of the list at wide and narrow widths: Impeccable `critique` and `audit` were run with a real browser (the `browser` tool on `next dev` at localhost:3100, headless Chromium, single context) at head `c518b91`: design health 28/40 (estimate); critique 0 P0, 0 P1, 3 P2, 3 P3; audit 0, 0, 4, 3. Decision in `design.md` D6; the findings fixed by this step and those left are listed in the PR body section "Impeccable review". Verify: that section.
- [x] 4b.2 Implement one markup: rows below `md`, a 2, 3, 4, 5 column grid of tiles from `md`; 4:3 photo box, `object-contain`, `alt=""`, `width`, `height`, `sizes`; subgrid rows (photo, title, brand and type, buy); state icon mark on the photo from `md`, word `sr-only` after the name. Verify: `tests/devices/list-markup.test.ts` guards each rule; each guard was mutated and failed, then restored.
- [x] 4b.3 Measure with `next dev` on port 3100 and the Kiro browser: photo and title offsets of all grid rows at 1280 and 1920 px (aligned), tiles visible at 1280x800 (4; 5 at 1920x1080), rows at 390x844 (3), page height (8,418 px at 390 with a 15 px classic scrollbar, 8,638 px under touch emulation; 6,495 at 1280; 6,842 at 1390; 6,187 at 1920), tile 231x307 and photo 205x153 at 1280, tile 285x324 and photo 259x194 at 1920, mobile rows 97 to 141 px, no misaligned grid row at 1280 and 1920 (checked by script). CLS 0 and LCP 232 ms were measured on the first version (not re-measured). Verify: numbers in the spec scenarios.
- [x] 4b.4 Touch emulation at 390 px (tile links, buy links, buttons at least 44 px, the icon buy link 44x44) and dark mode (contrast of the state mark from rendered colours, with a `slate-900` backing from md) measured. Not measured, and left to 5.1 (after the merge, on staging): Lighthouse of the page, a production build, a visual pass in en and de, CLS and LCP after the rework.

## 4c. Remote photos copied locally (owner decision 2026-12-24)

- [x] 4c.1 Copy the 42 remote photos (40 distinct URLs, 5 hosts) unchanged to `public/img/devices/`, point their `img` field at them, run `npm run sort-devices`, and keep the original URL and host in `devicesdb/image-sources.json`. Check: `tests/devices/device-images.test.ts` (no `http` `img`, every file exists, every copy has a source; fails when one remote URL is put back).
- [x] 4c.2 In the browser at 390x844, all 68 list images load (`naturalWidth` above 0) and no request goes to the five photo hosts.

## 4d. Photos, filter contrast and skip link (owner decisions 2026-12-24)

- [x] 4d.1 Shrink the 40 photos of `public/img/devices` to at most 512 px on the long side with `scripts/resize-device-photos.mjs` (uses `sharp`, which Next.js installs; not added to `package.json`). 7 files were larger; 2,493,649 to 2,306,737 bytes for the folder; `devicesdb/image-sources.json` keeps the original `bytes` and adds `resized` for those 7. Verify: `tests/devices/device-images.test.ts` fails when `heatzy.webp` (2000 px) is restored.
- [x] 4d.2 Filter fields: the form uses `text-foreground` and the dark fields `bg-surface`, placeholders `text-foreground-muted`. Measured from rendered colors: text 4.62:1 to 13.97:1 in light, 4.50:1 to 16.03:1 in dark; placeholder 7.24:1 light, 7.89:1 dark.
- [x] 4d.3 A "skip to results" link at the top of the page content (`sr-only focus:not-sr-only`, 44 px under `pointer: coarse`) to `#devices-results` (the `role="status"` line, `tabIndex={-1}`); new key `skip_results` in en, fr and de. Verify: `tests/devices/a11y.test.ts` (each guard mutated and failed). Limit: the sidebar and header links come before the page content, so it is the 10th Tab stop, not the first (a first-stop link needs a change in `app/[lng]/layout.tsx`, not done). Owner decision (card, 2026-12-24): keep it as it is, no global skip link; the review noted the 10th stop bypasses nothing repeated (WCAG 2.4.1) and the owner accepted it. Review R1 fix: the results line has `scroll-mt-20`, so after Enter it sits at y 80, under the 65 px sticky header, not behind it.

## 5. Close-out

- [x] 5.1 Re-run the verification plan of `design.md` on `latest` and compare with the "before" set of 0.2; attach to this PR. Done 2026-12-24 on staging (commit `3f18d0d`, deploy finished 11:55Z) and on `next dev` for this branch; tables in the PR body. After vs before at `/fr/devices/`: 1280x800 4 tiles fully visible (3), page height 6,531 px (8,409), CLS 0 (0), LCP 404 ms IMG (408); 390x844 4 devices, shown as rows (0), 8,418 px (23,169), CLS 0, LCP 436 ms. Lighthouse (staging, headless Chromium 154): performance 100 and accessibility 96 to 97 in fr, en and de, mobile and desktop; the one failure is the "Add a device" button (4.19:1), left to the palette work (#267). Not done: screen reader pass (no NVDA or VoiceOver here).
- [x] 5.2 Tell #238 and #241 that `ListDevices.tsx` and the state colors are done. Done: both are closed and merged (checked 2026-12-24 with `gh api repos/bontiv/vtherm_website/pulls/238` and `/241`), so no comment was posted; #267 (open draft) edits `ListDevices.tsx` and will need a rebase onto this change.
- [x] 5.3 Archive this change with `openspec archive` once the code tasks are merged. Done in this pull request, after the code tasks (4d, 5.1, 5.2).
