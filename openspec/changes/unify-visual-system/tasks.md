## 0. Before any code

- [ ] 0.1 Owner answers the open questions in design.md (at least O1 to O6 and O8). Update the specs if an answer differs from the proposed default.
- [ ] 0.2 Check that #229, #234 and #236 are merged (or the owner accepts conflicts), then rebase on `latest`. Capture the "before" evidence once: computed styles of h1, h2, h3, primary button and callouts, and screenshots at 390 px and 1280 px, light and dark, for `/en/`, `/fr/quick-start/`, `/fr/quick-start/trv/`, `/fr/versus/better-thermostat/`, `/fr/plugins/`, `/fr/debugger/`, `/fr/devices/`, `/stats/`, a 404. Store them in the first code PR description, not in the repository.

Every task below is one pull request. Each one that edits `*.tsx` follows `.kiro/steering/design-review.md` (Impeccable `critique`, `audit`, `detect`, with an `Impeccable review` section in the PR body). Each PR carries before/after computed styles and screenshots (390 px and 1280 px, light and dark) for the pages it touches.

## 1. Tokens (no visible change)

- [ ] 1.1 In `app/globals.css` add semantic tokens in `@theme` for heading color, callout tones (`info`, `warning`: background, border, text, icon) and button (`primary`, `secondary`), set to the values used today. Use `--color-foreground` (after #234).
- [ ] 1.2 Check: build passes, screenshots equal to the "before" set (pixel-identical except for noise).

## 2. Headings

- [ ] 2.1 Define `h1`..`h4` once in `app/globals.css` with the scale decided in O1/O2; keep the vertical spacing rule. Remove size, weight and color utilities from headings in shared components: `PageHeader`, `CtaSection`, `MandatorySections`, `DashboardSection`, `TutorialSteps`, `NotFoundContent`, `HeatingTypeCard`, `PressReferenceCard`, `components/versus/*`.
- [ ] 2.2 Remove the overrides in pages: home (`app/[lng]/page.tsx`), quick-start, versus, devices. Keep the home hero exception only if O2 says so, as one named class.
- [ ] 2.3 Remove the overrides in `app/[lng]/plugins/*` (h1 `text-orange-500`) and `app/[lng]/debugger/*` (h1, h3). Depends on #229 and #236.
- [ ] 2.4 Add `tests/design/visual-system.test.ts`: scan `*.tsx` for heading overrides (typography spec, "No override in the source"), with an allow-list that names a reason per entry. The test fails on `latest` before 2.1 to 2.3 and passes after.

## 3. Button

- [ ] 3.1 Rework `components/ui/Button.tsx`: `href` renders `LinkLocale` or `<a>`, no `href` renders `<button type="button">`; variants `primary` and `secondary`; tokens only; focus ring; 44 px minimum below `md`; no hover scale. All callers are migrated in task 3.2, in the same PR if it stays reviewable, otherwise 3.1 keeps a temporary compatible signature.
- [ ] 3.2 Migrate the 15 call sites (home, 4 quick-start tutorials, 3 versus pages, `NotFoundContent`, `ListDevices.tsx:144`): drop the wrapping `LinkLocale`/`<a>` and pass `href`. Remove the `-mx-6 -my-3` hack of #229 if it is merged. Depends on #229, #234 and, for `ListDevices`, #216.
- [ ] 3.3 Migrate the debugger primary action (`DropZone.tsx:58`) to `Button`. Leave toggles, chips and icon buttons.
- [ ] 3.4 Extend the guard test: no nested `<Button>` and links, no hex in `Button.tsx`, no filled text `<button>` outside the allow-list.

## 4. Callout

- [ ] 4.1 Add `components/ui/Callout.tsx` (`tone`, `size`, optional icon and role) using the tokens from task 1. Migrate `HacsDownloadAlert`, `MandatorySections` (both exports) and the quick-start `aside` and quirks blocks. Depends on #215 for the quick-start and home panels (do not migrate a block that #215 removes).
- [ ] 4.2 Migrate the remaining panels: home Dashboard and quiz block, `DashboardSection`, `NotFoundContent`, debugger `ConfigPanel` and `ThermostatSummary` notes. Move the colors of `CtaSection` to tokens (no other change).
- [ ] 4.3 Extend the guard test: palette classes of the callout live only in `Callout.tsx`.

## 5. /stats/ in the site shell

- [ ] 5.1 Move `app/(nolang)/stats/{page,statsPageDetails}.tsx` to `app/[lng]/stats/`, remove the page's own header, `main` and footer, keep `noindex` and the data fetching. Add `generateStaticParams` through the existing `[lng]` layout. Keep the French text and add `lang="fr"` on the content block.
- [ ] 5.2 Add `app/(nolang)/stats/page.tsx` as a redirect to `/<lng>/stats/` (same detection as `app/(nolang)/page.tsx`), `noindex`.
- [ ] 5.3 Style the two tables like `ComparisonTable` (rounded container, header tint, `scope="col"`, right-aligned numbers, `overflow-x-auto`), drop `border={1}`; show the fetch error in a `Callout` (`warning`); use theme-aware chart colors with enough contrast.
- [ ] 5.4 Check build with `output: "export"`: `out/stats/index.html` and `out/fr/stats/index.html` exist; language switch and search work on `/fr/stats/`.

## 6. Documentation

- [ ] 6.1 Add a short "Visual system" section to `CONTRIBUTING.md`: use the global headings, `Button` and `Callout`; no color, size or weight utilities on headings; where the guard test is.
- [ ] 6.2 Record the decisions (scale, button, callouts, shell) where the owner wants them: `PRODUCT.md` marks visual identity as not recorded. Optional: generate `DESIGN.md` with the Impeccable `document` command. Remove the "assumed: to confirm" tag only on statements the owner confirmed (O9).

## 7. Optional: translate /stats/

- [ ] 7.1 Move the strings of the stats page to a `stats` i18n namespace in `public/locales/{en,fr,de}/` (about 25 strings, number formats from the active locale). Remove the `lang="fr"` workaround. Only if O10 says yes.

## 8. Close-out

- [ ] 8.1 Re-run the verification plan of design.md on `latest`, compare with the "before" set, and attach the result to the last PR. Close #212 with that PR (`Fixes #212`); earlier PRs use `Refs #212`.
- [ ] 8.2 Archive this change with `openspec archive` only after the owner has set up the OpenSpec folder in the repository (it does not exist yet).
