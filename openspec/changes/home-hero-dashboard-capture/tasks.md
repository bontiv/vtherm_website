# Tasks

## 1. Images and markup

- [x] 1.1 Copy `assets/screenshots/<lng>/dashboard.png` and `thermostat.png` of `bontiv/vtherm_dashboard` (`master`) to `public/img/vtherm-hero-<lng>.png` and `public/img/vtherm-dashboard-<lng>.png` for `en`, `fr`, `de`. Verify: all six are 1440x900 PNG, hero files at most 100 KB, Dashboard files at most 150 KB.
- [x] 1.2 In `app/[lng]/page.tsx`, draw the hero image at `width={1440} height={900}`, `sizes="(min-width: 1024px) 50vw, 100vw"`, without the 372 px cap, still eager and high priority. Verify: at 1280x800 the image top is above y=800 and fully visible; at 390x844 the heating-type title stays in the first viewport and there is no horizontal scroll.
- [x] 1.3 Update `hero.alt` and `dashboard.alt` in `en`, `fr`, `de`. Verify: the key-parity test passes.

## 2. Guards

- [x] 2.1 Update `tests/home/hero-image.test.ts` to the new sizes and markup. Verify: `npm test` passes.
- [x] 2.2 Measure Lighthouse (mobile and desktop) on `/fr/` and `/en/`. Verify: CLS 0, accessibility score unchanged, numbers in the PR body.
