# Design

Issue: #213 "Home page: show the product in the first viewport" (P1). This is a specification only. No code is written by this change.

## Context

### What the home page is today

Source: `app/[lng]/page.tsx` at `origin/latest` (c2e2962, 2026-12-23 after PR #236; the page, `home.json`, `public/img/` and `HacsInstallBadge.tsx` are unchanged since f34942c). Page is a statically exported Next.js route (`output: "export"`, `images.unoptimized: true`), so there is no on-the-fly image resizing: every image is served as the file in `public/`.

Order of sections inside `<div className="space-y-16">` (64 px between sections):

1. Hero (`pt-8 pb-12`, centered, `max-w-4xl`): `h1` "Versatile Thermostat"; a row of five `next/image` badges from `img.shields.io` (GitHub stars, "Current instances" from Home Assistant analytics, total downloads, latest release, stable release `9.3.*` hard-coded in the file, already stale: the latest release is 13.0.1); subtitle `t('subtitle')` in `text-xl md:text-2xl` with `py-5`; `HacsInstallBadge` (the `my.home-assistant.io` SVG, 297x40 in the markup, measured 297x47 as a link box, English text, opens the repository in the visitor's HACS). A `<link rel="preconnect" href="https://img.shields.io">` serves the badges.
2. Heating types ("What is your heating system?", `home.heating.*`): a tinted panel (`p-6 md:p-10`) with four `HeatingTypeCard` links built from `QUICKSTART_PAGES`. This is the "quiz" of the issue. It is a set of four links, not a form.
3. VTherm Dashboard: two columns, text and `/img/vtherm-dashboard-${lng}.png` (1440x900).
4. Six feature cards, 5. "Why" and "Easy install" columns, 6. community tools, 7. press references (behind `FEATURE_PRESS_REFERENCES`), 8. closing call to action.

The shell around the page (`app/[lng]/layout.tsx`): sticky header `h-16` (64 px), fixed sidebar 247 px on desktop, `main > div.container px-6 py-8`.

### Measured first screen

Measured on https://staging.versatile-thermostat.org/fr/ on 2026-12-23 with a scripted browser (`getBoundingClientRect`, y in page pixels from the top). The staging build matches the code above. These are single runs, not Lighthouse runs. French is the reference column. The independent review measured German at 390x844 (heating title y 738-774, above the French position, so the title fits better in German); English was not measured and the desktop sizes were not measured in English or German. Among the available figures French is the worst case. Task 1.1 measures the three languages.

| Item | 1280x800 | 390x844 |
|---|---|---|
| `h1` | y 129-221 (1 line) | y 129-257 (2 lines) |
| Five badges | one row, y 222-240 | wrap to three rows, from y 257 |
| Subtitle | y 265-383 | y 353-556 |
| HACS badge | y 407-454 | y 580-627 |
| End of hero | y 509 | y 682 |
| Gap from HACS badge bottom to heating section top | 119 px (hero `pb-12` 48 + inline-block descender 7 + `space-y-16` 64) | 119 px (627 to 746) |
| Heating title | y 614-654, inside the screen | y 771-843, last pixel row of the screen (844) |
| Heating cards | y 714-1015: 86 px of the top visible | y 987-1991: not visible |
| Dashboard screenshot | y 1240-1508, drawn 428x268 from a 1440x900 file (30%) | y 2734-2908, drawn 277x174 (19%) |
| Layout shift | not measured | 0 |
| Largest paint element (one warm run) | the subtitle `<p>`, 460 ms | not measured |

Findings that differ from the wording of the issue:

- On desktop the heating title is already inside the first screen. What is cut is the cards (86 px visible). On mobile the title only just fits. The real problem is the 119 px band plus a hero that carries no product, not a quiz that is completely hidden.
- The "OPEN INTEGRATION ON MY" button is an external image (`my.home-assistant.io/badges/hacs_repository.svg`). Its text is in English in all three languages. It measures 297x47 px at both sizes (markup height 40, link box 47), so it already meets the 44 px mobile target used by PR #229.
- The screenshot is drawn at 19% to 30% of its size, so its text is not readable where it is shown today.
- All hero images, including the five badges and the HACS badge, are `loading="lazy"` (the `next/image` default). A hero image added without `loading="eager"` would be lazy too.

### Assets in `public/`

| File | Size | Use |
|---|---|---|
| `img/vtherm-dashboard-en.png` | 70,989 B, 1440x900 | home, dashboard section |
| `img/vtherm-dashboard-fr.png` | 73,802 B, 1440x900 | same |
| `img/vtherm-dashboard-de.png` | 75,060 B, 1440x900 | same |
| `logo.webp` / `logo-nav.webp` | 31,566 B / 17,238 B | logo, navigation |
| `opengraph-image.png` | 65,253 B | social card |
| `press/*` | 4 files (canaletto.jpg, hacf.jpg, pro-it-rocks.png, technikheim.svg) | press section |
| `img/*` (device photos) | 26 other files, 385 B to 298,899 B | device pages |

There is no TPI curve image and no room or temperature image in the repository. The Dashboard screenshot is the only product image. A TPI curve would be a new asset, either captured from the log analyzer (`/debugger/`, which draws temperatures, setpoints and triggers from a log; `tests/debugger/fixtures/*.log` are real logs of 46 to 62 KB) or taken from the integration's documentation images (`config-tpi.png` and `plotly-curves.png` exist in `jmcollin78/versatile_thermostat` under `documentation/en/images`; their content was not inspected, and `next.config.ts` allows that host only through `remotePatterns`, so a hero image from it would depend on another repository's `main` branch).

### Data for a proof line

The issue gives "4 829 active instances, 1.3k stars" as an example. That text is not in the repository (`README.md`, `README-DE.md`, `public/llms.txt`, `PRODUCT.md`, the `app/(nolang)/stats` code and the locale files hold no such figure). Treat it as an example only. Real sources, checked on 2026-12-23 15:53 UTC:

| Figure | Source | Value on that date | How the site reads it today |
|---|---|---|---|
| Instances that report to Home Assistant analytics | `https://analytics.home-assistant.io/custom_integrations.json`, key `versatile_thermostat.total` | 4,844 | build-time `fetch` in `app/(nolang)/stats/page.tsx`, and the shields.io "Current instances" badge in the hero |
| GitHub stars of `jmcollin78/versatile_thermostat` | GitHub REST API `stargazers_count` | 1,349 | `getRepoStars(slug)` in `lib/github.ts` (build time, returns `undefined` on failure), and the shields.io stars badge |

Limits:

- The analytics figure counts only instances that opted in to Home Assistant analytics. It is not the number of installations.
- `app/(nolang)/stats/page.tsx` falls back to `0` when the file has no entry (`?? 0`). A proof line must not copy that fallback.
- The `/stats/` page is outside the language routes, in French only, marked `noindex`, and outside the site shell (issues #206 and #212). A link to it from the home page goes to a French page for English and German visitors.
- `PRODUCT.md` says: "no user-count or download figures beyond what the site already states". The home page already states instances, stars and downloads through the badges, so a proof line built from the same two sources stays inside that rule. A download figure or any other figure would not.
- The release numbers of the integration (`9.3.*` hard-coded as `stable_release`) go stale. They are not proposed for the proof line.

### Product and design references

- `PRODUCT.md` (several statements are tagged "assumed: to confirm"): users are Home Assistant users who evaluate, set up or troubleshoot; principle 1 "start from the visitor's heating system", principle 2 "be accurate and factual", principle 3 "three languages as equals"; absences not to fabricate: testimonials, user counts beyond what the site states, benchmarks. Because the audience and the principles are unconfirmed, the choices below that rely on them are listed in Open Questions.
- Impeccable reference `.kiro/skills/impeccable/reference/new-work.md`: "The first viewport is a thesis, not a header", "Prove, don't claim: show the subject doing its job"; `mode-persuade.md`: the opening must make the offer intelligible, expose a clear action in its working form, and demonstrate something only this product can prove. `.kiro/steering/design-review.md`: any later `*.tsx` PR runs Impeccable `critique`, `audit` and `detect` on the touched files and reports them in the PR body.
- i18n: the home page reads the namespace `home` (`public/locales/{en,fr,de}/home.json`, 97 lines each, same keys today) and `common`. English is the reference. German strings are the longest.

## Goals / Non-Goals

**Goals**

- A visitor sees the product (a real screenshot) and where to start, in the first viewport at 1280x800.
- At 390x844, the visitor sees the title, one proof line, the primary action and the heating-type title without scrolling.
- Replace five third-party badges by one sourced proof line.
- Keep the first screen within a stated loading and stability budget, so the change does not make the page slower.
- Everything in three languages.

**Non-Goals**

- No redesign of the colour palette, type scale, button component or header (issues #212, #214).
- No reduction of the lower sections (feature cards, "Why", tools, press, call to action): issue #215.
- No change to the heating-type cards themselves, to `QUICKSTART_PAGES`, or to the quick-start pages.
- No new dependency, no client-side data fetch, no carousel or animation.
- No change to the `/stats/` page (issues #206 and #212 own it).
- No new TPI curve unless the owner chooses that image (Open Question 1).
- Not a fix for the pre-existing English-only text inside the HACS badge image.

## Options

All options remove the five-badge row and the empty band. They differ in what the hero shows.

| | A. Text-only hero, tightened | B. Two-column hero with cropped Dashboard screenshot (recommended) | C. B plus a TPI curve image | D. Interactive demo in the hero |
|---|---|---|---|---|
| First viewport at 1280x800 | h1, subtitle, proof line, action, whole heating section (cards visible) | h1, subtitle, proof line, action on the left, screenshot on the right, heating title and the top of the cards below | as B, with two images or a tabbed image | live widget |
| Shows the product | no | yes, a real screen | yes, plus the regulation result | yes |
| New asset | none | 3 cropped files (en, fr, de) from the existing screenshots | 3 cropped files plus 1 to 3 curve captures | large |
| LCP risk | none (text) | image becomes the LCP element: needs eager loading with high fetch priority, reserved size, at most 100 KB | two images | high (JavaScript) |
| Work and review size | smallest | medium | medium-large, depends on the owner's choice of curve | large |
| Fit with issue #213 | removes badges and band, ignores "show the product" | all three ideas of the issue | all three ideas, more than asked | beyond the issue |
| Main risk | still "a header, not a thesis" (Impeccable) | cropped screenshot may not read at 470 px wide; Dashboard is a plugin, not the core integration | a curve without context may mislead; new asset to maintain in three languages | maintenance, accessibility, bundle size |

Recommendation: **B**. It covers the three ideas of the issue with the one product image the repository already owns. A is the fallback if the owner does not want a screenshot in the hero. C and D are not proposed now: they add assets or code the issue does not ask for, and the owner has not chosen a curve.

### Desktop height of option B

Estimate from the independent review of this spec, not a measurement (option B is not built). In a two-column hero the text column is about 460 px wide at 1280x800. In that column the `h1` (`text-5xl md:text-6xl`) wraps to about 152 px and the subtitle (`text-xl md:text-2xl`) to about 196 px, so the hero grows from about 412 px to about 576 px (+164 px). The heating title then ends near y 731 and the cards start near y 791: about 9 px of the cards are above y=800. Today 86 px show, and the first version of this spec asked for 120 px. The 120 px criterion and option B cannot both hold with the current hero text size.

The estimate of about 9 px holds only if the proof line takes ONE line in the text column, like today's badge row (y 222-240). The independent review measured on staging that, in a 460 px column, the cards start at about y 790 for one line. Plausible proof-line texts, with the label "reported to Home Assistant analytics", wrap to TWO lines even at 14 px. A second line adds about 20 px and puts the cards at about y 810, past 800. Even with one line the margin is about 10 px, so this criterion is fragile.

The spec therefore asks for the proof line on ONE line at 1280x800 (all three languages), the heating title fully inside the viewport and the top edge of each first-row card above y=800. This is the default of Open Question 10. If the owner prefers not to constrain the wording of the proof line, the alternative is to drop the card-edge criterion: the title fully inside, and the card depth measured and reported in the PR. Ways to get more card depth, also in Open Question 10: smaller hero text in the two-column layout (a standard `h1` and a `text-lg` subtitle, which depends on #238 O2), a wider text column with a narrower image (less legible), or option A (text-only hero, where 120 px holds). Task 3.2 passes with the single-column hero; task 4.2 repeats the check with the image column.

Mobile (all options): single column, order h1, subtitle, proof line, action, then the heating section. Because 780 px of the screen remain after the sticky header and the hero text already takes about 530 px (title top to HACS badge bottom, measured), removing the empty band puts the heating title at about y 684-756 (estimate). Any hero image of at least about 174 px placed before the heating section moves the title past y 844. So the default for B is that, on mobile, the hero image sits AFTER the heating-type section (visual order, for example CSS `order` in a flex column wrapper; the DOM position is decided at implementation). It is not hidden and not removed on mobile. The alternative, in Open Question 6, is the image above the heating title, which leaves the title below the first screen. In the default, the "last in-flow element of the hero" that the "No empty band" scenario measures from is: on mobile, the last element of the hero that precedes the heating section (the install action; the image is no longer part of that flow); on desktop, the lower of the two columns (the text column, or the image if it is taller). Spec: "Heating-type title stays in the first viewport on mobile"; Open Question 6.

## Decisions

1. **Proof line instead of badges**, two figures, text, built at build time from the two sources above. Why: text is readable by a screen reader (the badges are images with generic alt text), needs no third-party request, and a missing figure can be left out. Alternative: keep the badges but reduce them to two: rejected, they stay third-party images with a visible loading step and a fixed width of 90 and 162 px.
2. **Build-time data, no client fetch.** The site is a static export; a client fetch would shift the layout and add a request on the critical path. The stats page already does the same fetch at build time. Cost: the figures are as old as the last deployment. `production.yml` runs on push to `stable` and on a daily cron at 13:15 UTC; `staging.yml` runs on each push to `latest`. The figures are therefore at most about 24 h old. The proof line may show the build date or link to the live figure (Open Question 3).
3. **Screenshot: crop, do not reuse the full 1440x900 file.** Drawn in a half-width column (about 470 px at 1280), the full file is shown at about 33%. Ship a purpose-made crop per language, at 1.5x to 2x of its drawn width (about 700 to 940 px), WebP or PNG, at most 100 KB. Because `images.unoptimized` is true, the file in `public/` is the file served. Alternative: reuse `vtherm-dashboard-${lng}.png` and let CSS shrink it: rejected, unreadable and 71 to 75 KB for no readable gain.
4. **Hero image uses `next/image` with `loading="eager"` and `fetchPriority="high"`, explicit `width`/`height`, `sizes`. No `priority`, no `preload`.** The site runs Next.js 16.4.6, where `priority` is deprecated, and the Next.js docs advise against `preload` when the LCP image depends on the viewport. Here it does: on desktop the image is in the first screen and may be the LCP element, on mobile it sits below the first screen and the text is the LCP element. `eager` removes lazy loading, `fetchPriority="high"` asks for the request early, and the reserved size avoids layout shift. React may still emit its own preload hint for an eager image: tasks 1.2 and 5.1 check the mobile LCP against the baseline, and if it regresses, the fallback is to drop `fetchPriority` (or serve the image only from a desktop-only element), not to add a preload.
5. **Take the empty band out in the hero and the page wrapper, not in the global layout.** Reduce the hero bottom padding and the gap above the heating section on this page only (the `space-y-16` wrapper also separates every later section, which stay as they are). The spec states the measurable result (gap at most 32 px), not the class names.
6. **The heating section stays a boxed panel in this change.** #215 decides whether it is the one boxed element of the page. This change only moves it up.
7. **The lower Dashboard section keeps its text and link, and loses its image only if the hero image is the Dashboard.** Showing the same screenshot twice within 1,200 px wastes weight. The final shape of that section is #215's decision; until then this change leaves it as is if the hero uses a different image or a visibly different crop, and removes the image from it if not (Open Question 5).
8. **The HACS badge is kept as the install action, as one secondary action, not restyled here.** Replacing the external SVG by a translated local button is better for languages and touch size but changes the Home Assistant convention (the official badge), and the primary-button style belongs to #212 (spec PR #238). The badge already measures 297x47, so touch size is not an argument for replacing it. A third reason to replace it later: it is the only English-only text of the hero. Open Question 4.
9. **Spec stays at behavior level.** Class names, component names and file names are in this design and in `tasks.md`, not in the spec.

## Impacted files

| File | Change |
|---|---|
| `app/[lng]/page.tsx` | hero markup (two columns, proof line, image), spacing above the heating section, remove the five shields.io badges and the `preconnect`, remove `stable_release` if unused |
| `components/` (one new file, name decided at implementation) | small server component for the proof line, so `page.tsx` stays readable |
| `lib/github.ts` | none expected: `getRepoStars` is reused. The Home Assistant analytics read is small and may live in the new component or in a helper next to `getRepoStars` |
| `public/locales/en/home.json`, `fr/home.json`, `de/home.json` | new keys under a `hero` group (proof line labels, image alt, action wording), same keys in the three files |
| `public/img/` | 3 new cropped screenshots (names decided at implementation), if option B is chosen |
| `components/HacsInstallBadge.tsx` | only if the owner decides to change the badge (Open Question 4) |
| `tests/` | one small test that the three `home.json` have the same keys; optionally a test of the proof-line formatter |
| `app/[lng]/page.tsx` lower sections, `app/globals.css`, `components/layout/*`, `components/ui/*` | not touched |

## Dependencies and conflicts

State on 2026-12-23 (after 16:00 UTC), read from GitHub. `latest` is at c2e2962.

Merged today into `latest`, none touches the home page files: #227 (device filters, DropZone, PagefindSearch, locale `devices.json`), #228 (`CoffeeWidget.tsx`, locale `common.json`), #230 (`Construction.tsx`, `devices/[slug]/page.tsx`, `plugins/modal.tsx`, `globals.css`, `Header.tsx`, `Sidebar.tsx`, `BackToTop.tsx`), #234 (focus and selection colors, rename `--color-foreground`), #236 (placeholder contrast and small text size).

Open pull requests:

| PR | State | Files and overlap |
|---|---|---|
| #229 Enlarge mobile touch targets and shorten search placeholder (issue #207) | open, draft, conflicts resolved | `app/[lng]/devices/ListDevices.tsx`, `app/[lng]/plugins/table.tsx`, `components/layout/{Footer,Header,LanguageLinks,Sidebar}.tsx`, `components/search/PagefindSearch.tsx`, `components/search/pagefind.css`, `components/ui/Breadcrumbs.tsx`. No file conflict. Behavioral overlap: it sets a 44 px minimum height on mobile (`min-h-11 md:min-h-0`); the hero action must follow the same rule if its markup changes |
| #238 Spec: unify the visual system (issue #212) | open, draft, spec only | Moves `/stats/` to `app/[lng]/stats/` (its task 5), defines the h1 scale, the `Button` and the callouts (its tasks 2 to 4). Its open question O2 asks whether the home `h1` keeps `text-5xl md:text-6xl`. High overlap: see the table of issues below |
| #240 Spec: reduce stacked panels and repeated blocks on home (issue #215, change `home-reduce-panels`; created 2026-12-23 16:09Z) | open, draft, spec only | Files: `openspec/changes/home-reduce-panels/*` only. Code overlap: HIGH on `app/[lng]/page.tsx` (it edits every section below the hero). Its order is consistent with this one: #213 steps 3 and 4 first, then #215. Note: its page-height limits assume a hero at most 150 px taller than today's, while option B estimates +164 px (412 to 576 px): the limits need a re-check against option B, or against the owner's answer to Open Question 10 |
| #241 Add OpenSpec change: color palette logic and dark-mode header (issue #214, change `palette-logic`; created 2026-12-23 16:11Z) | open, draft, spec only | Files: `openspec/changes/palette-logic/*` only. No file conflict. Its home-page step 6 (task 6.2, `app/[lng]/page.tsx` colors) waits for #213 (and #215) |
| #243 chore: initialize OpenSpec with Kiro skills (issue #242) | open, draft | Adds `openspec/config.yaml`, `openspec/specs/.gitkeep`, `openspec/changes/archive/.gitkeep` and the OpenSpec skills (`.agents/skills/`, `.kiro/skills/`). No file conflict. Re-run `openspec validate home-first-viewport --strict` after #243 merges (a new `config.yaml` may change the validation context) |
| #245 Sort devices and add data-sort steering rule | open | `devicesdb/devices.json` and `.kiro/steering/data-sort.md` only. No overlap |
| #237 this change | open, draft | spec only |

Result: no file conflict with any open PR, #245 included (none of them touches `app/[lng]/page.tsx`, `home.json` or `public/img/`). #234 renamed the token to `--color-foreground` and fixed the focus colour in `globals.css`; the hero must not add its own focus style.

The specs for #214 (PR #241) and #215 (PR #240, same page) are open as draft pull requests; re-read them before task 3.1.

Open issues:

| Issue | Files it will likely touch | Conflict with this change |
|---|---|---|
| #212 Unify the visual system (h1/h2 scale, one button, callouts, `/stats/` in the shell); spec PR #238 | `app/globals.css`, `components/ui/Button.tsx`, `app/[lng]/page.tsx` (the h1 and the call-to-action buttons), `app/(nolang)/stats/*` moved to `app/[lng]/stats/` | High on `page.tsx` (the h1 class list and `Button`). The h1 size answers O2 of #238 and changes the hero height (see "Desktop height of option B"). The proof line links to `/stats/` only after task 5 of #238 has landed: until then `/stats/` is outside the shell and French only. Even after, its text stays French (`lang="fr"` block) unless its task 7.1 (translation) is done. Order: #213 first, or both authors rebase; the hero uses the shared `Button` and h1 style once #212 defines them |
| #214 Palette and dark-mode header | `app/globals.css`, `components/layout/Header.tsx`, hero colour classes | Medium: the hero colours (`text-vtherm-dark`, grey text, panel colours) change with the palette, and the dark-mode look of the hero image (requirement "Hero image holds up in dark mode") depends on the page background. Use existing tokens only, add none. Spec: PR #241 (its home-page task 6.2 waits for #213) |
| #215 Reduce stacked tinted panels on the home page | `app/[lng]/page.tsx` (heating panel, Dashboard section, feature cards, "Why" and "Install" columns), `home.json` | High, same file and same sections. This change must land before #215 or be merged with it in one plan; #215 owns the Dashboard section and the fate of the heating panel's box. Spec: PR #240; its page-height limits assume a hero at most 150 px taller than today's, option B estimates +164 px (see the row of #240 above) |
| #216 Devices page support state | `app/[lng]/devices/*` | None |
| #217 Design-system hygiene | `app/globals.css`, `Construction.tsx`, `NotFoundContent.tsx`, `devices/[slug]/page.tsx` | None. #217 closed (PR #234); the font is tracked in #233 (open) |
| #207 Mobile touch targets | see PR #229 | None on the files; same 44 px rule |
| #210 contrast | PR #236 merged | None. Partly done: the remaining hard-coded colors and 12 px text are tracked in #235 (open); the hero must use tokens, not new hard-coded colors |
| #204, #205, #208, #209, #211 | merged (#228, #227, #225, #226, #230) | None |
| #233 Choose and load a brand font | not checked (font loading and `globals.css`) | Low: a new font changes text widths and may change the hero height; re-measure after it lands |

Branches on the remote that touch the home page: only `feat/promote-vtherm-dashboard`, which was squash-merged as PR #200 (stale branch).

## Risks / Trade-offs

- [The screenshot is the Dashboard plugin, not the core integration] A visitor may read it as the product itself. → Caption or alt text names it "VTherm Dashboard"; open question 1 asks whether a curve or another view is preferred.
- [Image becomes the LCP and slows the page] → `loading="eager"`, `fetchPriority="high"`, reserved size, at most 100 KB, check with Lighthouse on staging before the PR leaves draft; text-only fallback (option A) if the budget fails.
- [Build-time figures go stale or the source is down] → leave out a missing figure, never show 0; show the date or link to the live stats; build must not fail.
- [Home Assistant analytics counts opted-in instances only] → the label says so (spec scenario "Wording does not overstate").
- [Removing the badges loses the release and download figures] → the release number moves to the installation section or the footer only if the owner wants it (Open Question 2). Not silently dropped without a decision.
- [German text is longer] → test `de` at 390x844 (spec scenario "German fits").
- [Conflict with #212 and #215 on `page.tsx`] → fixed order of merge (below), small PR-sized steps, rebase before each push.
- [No automated layout test exists in the repo] The acceptance numbers are checked by a scripted browser run and Lighthouse on staging, not by CI. → Task 1 records the baseline with the same script; the PR body quotes before and after numbers. A Playwright check in CI is out of scope (new dependency).
- [Two-column hero is taller than the single-column one] The estimate is that only about 9 px of the heating cards show at 1280x800 with option B, and only if the proof line takes one line (two lines put the cards at about y 810). → The spec asks for a one-line proof line and the top edge of the cards, not 120 px; task 4.2 re-measures; Open Question 10 gives the alternative (drop the card-edge criterion, report the measured depth) and the ways to get more depth.
- [Dark mode] The screenshot is a light UI and the site has a dark mode (`PRODUCT.md`). A white image on a dark page glares and loses its edge. → Spec requirement "Hero image holds up in dark mode"; default is a frame, not new files; Open Question 12.
- [Real data in the screenshot] The screenshot may show real room or entity names. → Task 4.1 checks it; Open Question 11.
- [Mobile: image below the fold] The issue wants the product in the first screen for everyone. → On mobile the quiz entry has priority (principle 1 of `PRODUCT.md`, assumed), so the image sits after the heating-type section; Open Question 6 asks the owner to confirm. An image placed before the heating title would push the title past y 844 by construction.

## Migration Plan

Small steps, one PR each, each leaves the site working. Details and checks are in `tasks.md`.

1. Baseline measurement script and numbers (no code change in the app).
2. Proof line: build-time data helper, component, three-language keys, tests. Not yet used in the hero.
3. Hero: replace the badges by the proof line, remove the `preconnect`, tighten spacing, quiz entry in the first viewport on both sizes.
4. Hero image: new cropped assets, two-column layout on desktop, eager loading with high fetch priority and reserved size.
5. Lower Dashboard section adjustment (only what step 4 requires).
6. Final measurement against the acceptance numbers, Impeccable review, PR body evidence.

Rollback: each step is a separate commit range in its own PR. Reverting step 4 returns to a text-only hero (option A); reverting step 3 restores the badges.

Merge order with the other work: #213 step 3 and 4 before #215; coordinate with #212 (spec PR #238) on the h1 and button style (whoever lands second rebases). The proof line link to `/stats/` waits for task 5 of #238. Steps 1 and 2 are independent of both.

## Open Questions for the owner

These are decisions the author cannot make. Each one changes what is built or measured. Until the owner answers, the spec and the tasks apply the default named in each question; the spec says so in the requirement that depends on it.

1. **Which image in the hero?** Default: a crop of the existing VTherm Dashboard screenshot (`vtherm-dashboard-<lng>.png`), per language. Alternatives: a TPI curve captured from the log analyzer with a fixture log, or a curve from the integration's documentation. Does the owner supply or approve the capture, and in which language set? The spec only requires a real capture of the product, legible at the drawn size; it does not require a thermostat name or a temperature, so a curve stays possible.
2. **Which proof numbers, and the wording?** Default: instances reported to Home Assistant analytics and GitHub stars, both read at build time. Do you accept "instances" with the "reported to Home Assistant analytics" qualifier, or prefer another wording? Do you want downloads, release or stable release kept anywhere (footer, install section), or dropped? The issue's "4 829 and 1.3k" is not sourced in the repository; the sources gave 4,844 and 1,349 on 2026-12-23. The spec requires that the label does not present the figure as all installations, and (default of Open Question 10) that the whole proof line fits on one line in the 460 px text column at 1280x800 in the three languages, so the wording must stay short (German is the longest).
3. **Stale figures and link of the instances figure.** Default: no build date, the stars figure links to GitHub, and the instances figure is plain text until `/stats/` is inside the site shell (task 5 of #238), then links to it. `/stats/` stays French only after that unless the translation task (7.1 of #238) is done: an English or German visitor lands on a French page. Alternatives: show the build date next to the figures, link to the analytics source, or no link at all.
4. **Which badges stay?** Default: none of the five shields.io badges in the hero; the Home Assistant "open repository" badge stays as the install action. The badge already measures 297x47, so the touch size does not decide it. Replacing it by a translated local button would fix its English-only text (German and French) but moves away from the official Home Assistant badge. Also: removing the hard-coded `stable_release = "9.3.*"` along with the badge row drops a figure that is already stale (latest release 13.0.1), which is a point in favour of dropping the badge row.
5. **Dashboard section lower on the page.** If the hero uses the Dashboard screenshot, remove the image from the lower section, keep it, or merge the section into the hero? #215 may also decide this.
6. **Mobile image.** Default: on 390x844 the heating-type title has priority over the image: the image sits after the heating-type section (visual order), so it never pushes the title down. It is not hidden. Alternative: the image above the heating title (after the proof line and the action), accepting that the title moves down and leaves the first screen (estimate: title at about y 684-756 without an image, past y 844 with an image of at least about 174 px). With that alternative the spec scenario "Quiz entry wins over the image on mobile" does not hold and must be reworded.
7. **Primary action.** Default: install (HACS badge) is the one action and the heating title is the visual next step, because the quiz is already visible. Alternative: primary = "pick your heating" (anchor to the quiz) with install as the secondary action.
8. **Budgets.** Are LCP at most 2.5 s (Lighthouse mobile), CLS at most 0.05 and a hero image of at most 100 KB the right limits? They are proposed from the Core Web Vitals "good" thresholds and the current image sizes, not from a measured Lighthouse baseline.
9. **Audience and principles in `PRODUCT.md` are tagged "assumed: to confirm".** The recommendation to lead with the visitor's heating system relies on principle 1. Please confirm or correct it.
10. **How much of the heating cards must show at 1280x800 with option B, and must the proof line be one line?** With the two-column hero the estimate is about 9 px if the proof line takes one line (see "Desktop height of option B"); two lines put the cards at about y 810, past 800. Today 86 px show. Default (spec): the proof line on ONE line at 1280x800 in the three languages, the title fully inside and the top edge of each card above y=800 (margin about 10 px, so the criterion is fragile). The cost is that the wording of the proof line is constrained and the cards are barely visible on desktop. Alternative: reword the criterion to "heating title fully inside, card depth measured and reported in the PR", with no constraint on the number of proof-line lines. Ways to get more card depth, on top of either choice: (a) smaller hero text in the two-column layout (a standard `h1` and a smaller subtitle) to reach about 120 px, which overlaps #238 O2 and changes the look of the home hero; (b) option A, a text-only hero, where 120 px holds but the product is not shown; (c) a wider text column and a narrower image, which makes the screenshot less legible. Recommendation: keep the default and re-measure after task 4.2, then pick (a) if the owner wants more of the cards.
11. **Does the screenshot show real entity and room names?** Impeccable asks that demonstration data be labelled as synthetic. If the Dashboard screenshot shows names from a real home, confirm that they may be public, or replace them with labelled demonstration data in the crop. Task 4.1 checks the three files.
12. **Dark mode for the hero image.** The screenshot is a light UI and the site has a dark mode. Default: the same image in both modes, framed (border or ring) so that its edge reads on a dark page. Alternative: dark screenshots, three more files (six in all) and a size budget per file.

## Not checked

- No Lighthouse run and no dev server or build were run for this change (spec only). The measured values come from a scripted browser on the staging site. English and the desktop sizes of German were not measured.
- The desktop height of option B (about 9 px of cards, with a one-line proof line) is an estimate from the independent review, not a measurement; so is the mobile title position (about y 684-756 without an image).
- The content of the two documentation images in `jmcollin78/versatile_thermostat` (`config-tpi.png`, `plotly-curves.png`) was not inspected.
- The mobile layout figures for the proposed hero are estimates until step 3 and 4 are built.
