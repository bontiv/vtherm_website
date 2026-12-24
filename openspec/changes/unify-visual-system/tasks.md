## 0. Before any code

- [ ] 0.1 Owner answers the open questions in design.md (at least O1 to O6, O12 and O13; O8 is answered by default). Update the specs if an answer differs from the proposed default.
- [ ] 0.2 Rebase on `latest` (#227, #228, #230, #234 and #236 are merged; #229 is the only open code PR, so no task waits for another PR except where named below). Capture the "before" evidence once: computed styles of h1, h2, h3, primary button and callouts, and screenshots at 390 px and 1280 px, light and dark, for `/en/`, `/fr/quick-start/`, `/fr/quick-start/trv/`, `/fr/versus/better-thermostat/`, `/fr/plugins/`, `/fr/debugger/`, `/fr/devices/`, `/stats/`, a 404. Store them in the first code PR description, not in the repository.

Order of the pull requests: 1, 3, 5, then 2, then 4, then 6 to 8 (design.md, Dependencies). Every task below is one pull request unless it says otherwise. Each one that edits `*.tsx` follows `.kiro/steering/design-review.md` (Impeccable `critique`, `audit`, `detect`, with an `Impeccable review` section in the PR body). Each PR carries before/after computed styles and screenshots (390 px and 1280 px, light and dark) for the pages it touches.

## 1. Tokens and guard (no visible change)

- [x] 1.1 In `app/globals.css` add semantic tokens in `@theme` for heading color, callout tones (`info`, `warning`: background, border, text, icon) and button (`primary`, `secondary`). Where a value exists today as one color, use it (`--color-foreground` from #234 for headings; the callout colors of the inventory in design.md D3). The button gradient has no single value: it needs two stop tokens, or none if the flat default of O3 is taken in task 3.1. Add only the tokens that the later tasks use; do not change a rendered color. Do the hex-color part of `Button.tsx` here only if #235 has not done it.
- [ ] 1.2 Check: build passes, screenshots equal to the "before" set (pixel-identical except for noise).
- [x] 1.3 Add `tests/design/visual-system.test.ts` (whole-file scan, see design.md D6) with the heading check and an allow-list that names the 30 files with an override today. The test passes on `latest`; each later task removes its files from the list; the list is empty at the end of task 2.

## 2. Headings

- [ ] 2.1 Define `h1`..`h3` and `.heading-sm` once in `app/globals.css` with the scale decided in O1, O2 and O12; keep the vertical spacing rule. The change is visible only on headings that have no override today (stats h1, `devices/[slug]` h1). No `h4`.
- [ ] 2.2 Shared components (one PR): remove size, weight and color utilities from headings in `PageHeader`, `CtaSection` (h2, see O2), `MandatorySections`, `DashboardSection`, `TutorialSteps`, `NotFoundContent`, `HeatingTypeCard`, `PressReferenceCard`, `components/versus/*`; add `heading-sm` where the role applies. Delete `app/[lng]/devices/Construction.tsx` (imported nowhere) or allow-list it with a reason. Remove the files from the guard allow-list.
- [ ] 2.3 Pages (one PR per area, in this order): home (`app/[lng]/page.tsx`, keep the hero exception only if O2 says so, as one named class) and `app/(nolang)/page.tsx` (h1 `text-3xl`); quick-start and versus pages; devices (`ListDevices.tsx:37`). Remove each file from the allow-list.
- [ ] 2.4 Tools (one PR per area): debugger (`app/[lng]/debugger/*`: h1, h2, h3 to `heading-sm`) and plugins (`app/[lng]/plugins/*`: h1 `text-orange-500`, card and modal titles). The plugins PR rebases on #229 if it is still open (`plugins/table.tsx`). The allow-list is empty after this task; the guard fails on any new override.

## 3. Button

- [x] 3.1 Rework `components/ui/Button.tsx`: `href` renders `LinkLocale` or `<a>`, no `href` renders `<button type="button">`; variants `primary` and `secondary`; tokens only; focus ring; 44 px minimum on coarse pointers (`pointer-coarse:`); no hover scale. Measure the label contrast on the real backgrounds (CTA block in light and dark, 404 page, `sky-100` banner, page background); today's failures are listed in design.md D2. The secondary variant cannot reach 4.5:1 on the CTA gradient with today's label: `Button` picks a darker existing label token for it (no new hue, #214 owns hue values). If no existing token reaches 4.5:1 on both ends of the gradient in both modes, the scenario "Contrast on the CTA block" of the buttons spec waits for #214 or #215 (the CTA background) and the rest of task 3 does not wait. All callers are migrated in task 3.2, in the same PR if it stays reviewable, otherwise 3.1 keeps a temporary compatible signature.
- [x] 3.2 Migrate the 15 call sites (home 2 only if #215 has not removed the home CTA, if it has skip them; 4 quick-start tutorials, 3 versus pages with 2 each, `NotFoundContent` 2, `ListDevices.tsx:144`): drop the wrapping `LinkLocale`/`<a>` and pass `href`. Remove the `-mx-6 -my-3` hack of #229 if it is merged; rebase on #229 for `ListDevices.tsx` if it is still open. For `ListDevices` do it after #216 or in the same PR.
- [x] 3.3 Migrate the debugger primary action (`DropZone.tsx:58`) to `Button`. Leave toggles, chips and icon buttons.
- [x] 3.4 Extend the guard test: no nested `<Button>` and links, no hex in `Button.tsx`, no filled text `<button>` outside the allow-list.

## 4. Callout

- [ ] 4.1 Add `components/ui/Callout.tsx` (`tone`, `size` `note`/`section`/`compact` per O13, optional icon and role) using the tokens from task 1. Migrate `HacsDownloadAlert`, `MandatorySections` (both exports) and the quick-start `aside` and quirks blocks. Depends on #215 for the quick-start and home panels (do not migrate a block that #215 removes).
- [ ] 4.2 Migrate the remaining panels of the inventory in design.md D3: home Dashboard block, `DashboardSection`, `NotFoundContent`, the 5 debugger notes (`ConfigPanel`, `ParsingProgress`, `ThermostatSummary`; or an allow-list entry if O13 says so) and the `ListDevices.tsx:139` banner (after #216). Move the colors of `CtaSection` to tokens (its h2 was handled in task 2.2).
- [ ] 4.3 Extend the guard test: the 21 palette combinations of the inventory live only in `Callout.tsx` (patterns in design.md, verification step 2).

## 5. /stats/ in the site shell

- [ ] 5.1 Move `app/(nolang)/stats/{page,statsPageDetails}.tsx` to `app/[lng]/stats/`, remove the page's own header, `main` and footer, keep `noindex` and the data fetching, keep the `/stats/ha_stats.json` SWR key unchanged. Fetch the analytics and GitHub data once for the three languages (shared cached module), not once per language. Keep the French text and add `lang="fr"` on the content block.
- [ ] 5.2 Add `app/(nolang)/stats/page.tsx` as a server page that exports the `noindex` metadata and renders (a) visible links to `/fr/stats/`, `/en/stats/` and `/de/stats/`, as `app/(nolang)/page.tsx` does for the site root, and (b) a small client component that redirects to `/<lng>/stats/` with the same language detection. `public/llms.txt:75` keeps linking `/stats/`.
- [ ] 5.3 Style the two tables like `ComparisonTable` (rounded container, header tint, `scope="col"`, right-aligned numbers, `overflow-x-auto`), drop `border={1}`; show the fetch error in a `Callout` (`warning`) if task 4.1 has landed, otherwise keep it and let task 4.2 migrate it; use theme-aware chart colors with enough contrast.
- [ ] 5.4 Check build with `output: "export"`: `out/stats/index.html` and `out/fr/stats/index.html` exist; `out/stats/index.html` contains the three language links and the `noindex` meta without running JavaScript; language switch and search work on `/fr/stats/`; `/stats/ha_stats.json` still loads from `/fr/stats/`; the build time before and after is recorded in the PR.

## 6. Documentation

- [ ] 6.1 Add a short "Visual system" section to `CONTRIBUTING.md`: use the global headings, `Button` and `Callout`; no color, size or weight utilities on headings; where the guard test is.
- [ ] 6.2 Record the decisions (scale, button, callouts, shell) where the owner wants them: `PRODUCT.md` marks visual identity as not recorded. Optional: generate `DESIGN.md` with the Impeccable `document` command. Remove the "assumed: to confirm" tag only on statements the owner confirmed (O9).

## 7. Optional: translate /stats/

- [ ] 7.1 Move the strings of the stats page to a `stats` i18n namespace in `public/locales/{en,fr,de}/` (about 25 strings, number formats from the active locale). Remove the `lang="fr"` workaround. Only if O10 says yes.

## 8. Close-out

- [ ] 8.1 Re-run the verification plan of design.md on `latest`, compare with the "before" set, and attach the result to the last PR. Close #212 with that PR (its body carries the closing keyword for #212); earlier PRs use `Refs #212`.
- [ ] 8.2 Archive this change with `openspec archive` once the code tasks are merged (`openspec/` exists on `latest` since #243).
