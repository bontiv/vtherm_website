# Design

Issue: #213 "Home page: show the product in the first viewport" (P1). This is a specification only. No code is written by this change.

## Context

### What the home page is today

Source: `app/[lng]/page.tsx` at `origin/latest` (f34942c). Page is a statically exported Next.js route (`output: "export"`, `images.unoptimized: true`), so there is no on-the-fly image resizing: every image is served as the file in `public/`.

Order of sections inside `<div className="space-y-16">` (64 px between sections):

1. Hero (`pt-8 pb-12`, centered, `max-w-4xl`): `h1` "Versatile Thermostat"; a row of five `next/image` badges from `img.shields.io` (GitHub stars, "Current instances" from Home Assistant analytics, total downloads, latest release, stable release `9.3.*` hard-coded in the file); subtitle `t('subtitle')` in `text-xl md:text-2xl` with `py-5`; `HacsInstallBadge` (the `my.home-assistant.io` SVG, 297x40, English text, opens the repository in the visitor's HACS). A `<link rel="preconnect" href="https://img.shields.io">` serves the badges.
2. Heating types ("What is your heating system?", `home.heating.*`): a tinted panel (`p-6 md:p-10`) with four `HeatingTypeCard` links built from `QUICKSTART_PAGES`. This is the "quiz" of the issue. It is a set of four links, not a form.
3. VTherm Dashboard: two columns, text and `/img/vtherm-dashboard-${lng}.png` (1440x900).
4. Six feature cards, 5. "Why" and "Easy install" columns, 6. community tools, 7. press references (behind `FEATURE_PRESS_REFERENCES`), 8. closing call to action.

The shell around the page (`app/[lng]/layout.tsx`): sticky header `h-16` (64 px), fixed sidebar 247 px on desktop, `main > div.container px-6 py-8`.

### Measured first screen

Measured on https://staging.versatile-thermostat.org/fr/ on 2026-12-23 with a scripted browser (`getBoundingClientRect`, y in page pixels from the top). The staging build matches the code above. These are single runs, not Lighthouse runs.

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
- The "OPEN INTEGRATION ON MY" button is an external image (`my.home-assistant.io/badges/hacs_repository.svg`). Its text is in English in all three languages, and it is 40 px high (below the 44 px mobile target used by PR #229).
- The screenshot is drawn at 19% to 30% of its size, so its text is not readable where it is shown today.
- All hero images, including the five badges and the HACS badge, are `loading="lazy"` (the `next/image` default). A hero image added without `priority` would be lazy too.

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
| LCP risk | none (text) | image becomes the LCP element: needs priority, reserved size, at most 100 KB | two images | high (JavaScript) |
| Work and review size | smallest | medium | medium-large, depends on the owner's choice of curve | large |
| Fit with issue #213 | removes badges and band, ignores "show the product" | all three ideas of the issue | all three ideas, more than asked | beyond the issue |
| Main risk | still "a header, not a thesis" (Impeccable) | cropped screenshot may not read at 470 px wide; Dashboard is a plugin, not the core integration | a curve without context may mislead; new asset to maintain in three languages | maintenance, accessibility, bundle size |

Recommendation: **B**. It covers the three ideas of the issue with the one product image the repository already owns. A is the fallback if the owner does not want a screenshot in the hero. C and D are not proposed now: they add assets or code the issue does not ask for, and the owner has not chosen a curve.

Mobile (all options): single column, order h1, subtitle, proof line, action, then (for B) the image, then the heating section. Because 780 px of the screen remain after the sticky header and the hero text already takes about 530 px (title top to HACS badge bottom, measured), the image is allowed to fall below the first screen on mobile so that the heating title stays visible (spec: "Product image on mobile"). The image is not hidden on mobile.

## Decisions

1. **Proof line instead of badges**, two figures, text, built at build time from the two sources above. Why: text is readable by a screen reader (the badges are images with generic alt text), needs no third-party request, and a missing figure can be left out. Alternative: keep the badges but reduce them to two: rejected, they stay third-party images with a visible loading step and a fixed width of 90 and 162 px.
2. **Build-time data, no client fetch.** The site is a static export; a client fetch would shift the layout and add a request on the critical path. The stats page already does the same fetch at build time. Cost: the figures are as old as the last deployment (the deployment schedule was not checked). The proof line shows the build date or links to `/stats/` for the live figure (Open Question 3).
3. **Screenshot: crop, do not reuse the full 1440x900 file.** Drawn in a half-width column (about 470 px at 1280), the full file is shown at about 33%. Ship a purpose-made crop per language, at 1.5x to 2x of its drawn width (about 700 to 940 px), WebP or PNG, at most 100 KB. Because `images.unoptimized` is true, the file in `public/` is the file served. Alternative: reuse `vtherm-dashboard-${lng}.png` and let CSS shrink it: rejected, unreadable and 71 to 75 KB for no readable gain.
4. **Hero image uses `next/image` with `priority`, explicit `width`/`height`, `sizes`.** It becomes the LCP element, so it must not be lazy. Reserved size avoids layout shift.
5. **Take the empty band out in the hero and the page wrapper, not in the global layout.** Reduce the hero bottom padding and the gap above the heating section on this page only (the `space-y-16` wrapper also separates every later section, which stay as they are). The spec states the measurable result (gap at most 32 px), not the class names.
6. **The heating section stays a boxed panel in this change.** #215 decides whether it is the one boxed element of the page. This change only moves it up.
7. **The lower Dashboard section keeps its text and link, and loses its image only if the hero image is the Dashboard.** Showing the same screenshot twice within 1,200 px wastes weight. The final shape of that section is #215's decision; until then this change leaves it as is if the hero uses a different image or a visibly different crop, and removes the image from it if not (Open Question 5).
8. **The HACS badge is kept as the install action, as one secondary action, not restyled here.** Replacing the external SVG by a translated local button is better for languages and touch size but changes the Home Assistant convention (the official badge), and the primary-button style belongs to #212. Open Question 4.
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

State on 2026-12-23, read from GitHub.

Open pull requests (none touches `app/[lng]/page.tsx`, `home.json` or `public/img/`):

| PR | State | Files |
|---|---|---|
| #229 Enlarge mobile touch targets and shorten search placeholder | open, draft | `app/[lng]/devices/ListDevices.tsx`, `app/[lng]/plugins/table.tsx`, `components/layout/{Footer,Header,LanguageLinks,Sidebar}.tsx`, `components/search/PagefindSearch.tsx`, `components/search/pagefind.css`, `components/ui/Breadcrumbs.tsx` |
| #234 Fix focus and selection colors, rename foreground token | open | `app/[lng]/devices/{Construction,ListDevices}.tsx`, `app/globals.css`, `components/layout/{Footer,Header,Sidebar}.tsx`, `components/ui/CtaSection.tsx` |
| #236 Raise placeholder contrast and small text size | open | `app/[lng]/plugins/{card,table}.tsx`, `components/layout/Footer.tsx`, `components/search/pagefind.css`, `components/ui/SearchBar.tsx` |
| #227, #228, #230 | already merged into `latest` (not open) | #227: devices filters, DropZone, PagefindSearch, locale `devices.json`; #228: `CoffeeWidget.tsx`, locale `common.json`; #230: `Construction.tsx`, `devices/[slug]/page.tsx`, `plugins/modal.tsx`, `globals.css`, `Header.tsx`, `Sidebar.tsx`, `BackToTop.tsx` |

Result: no file conflict with the open PRs. Behavioral overlap: #229 sets a 44 px minimum height on mobile (`min-h-11 md:min-h-0`); the hero action must follow the same rule (spec: "One primary action in the hero"). #234 renames the `--color-forground` token and fixes the focus colour in `globals.css`; the hero must not add its own focus style.

Open issues:

| Issue | Files it will likely touch | Conflict with this change |
|---|---|---|
| #212 Unify the visual system (h1/h2 scale, one button, callouts, `/stats/` in the shell) | `app/globals.css`, `components/ui/Button.tsx`, `app/[lng]/page.tsx` (the h1 and the call-to-action buttons), `app/(nolang)/stats/*` | High on `page.tsx` (the h1 class list and `Button`). Order: do #213 first, or have both authors rebase; the hero must use the shared `Button` and the h1 style once #212 defines them. #212 also decides whether `/stats/` sits in the shell, which affects the proof line link |
| #214 Palette and dark-mode header | `app/globals.css`, `components/layout/Header.tsx`, hero colour classes | Medium: the hero colours (`text-vtherm-dark`, grey text, panel colours) change with the palette. Use existing tokens only, add none |
| #215 Reduce stacked tinted panels on the home page | `app/[lng]/page.tsx` (heating panel, Dashboard section, feature cards, "Why" and "Install" columns), `home.json` | High, same file and same sections. This change must land before #215 or be merged with it in one plan; #215 owns the Dashboard section and the fate of the heating panel's box |
| #216 Devices page support state | `app/[lng]/devices/*` | None |
| #217 Design-system hygiene | `app/globals.css`, `Construction.tsx`, `NotFoundContent.tsx`, `devices/[slug]/page.tsx` | None (PR #234 is its PR) |
| #204 to #211 accessibility issues | various | #204, #205, #207, #210 and #211 are handled by #227 to #236. None touches the hero |

Branches on the remote that touch the home page: only `feat/promote-vtherm-dashboard`, which was squash-merged as PR #200 (stale branch).

## Risks / Trade-offs

- [The screenshot is the Dashboard plugin, not the core integration] A visitor may read it as the product itself. → Caption or alt text names it "VTherm Dashboard"; open question 1 asks whether a curve or another view is preferred.
- [Image becomes the LCP and slows the page] → `priority`, reserved size, at most 100 KB, check with Lighthouse on staging before the PR leaves draft; text-only fallback (option A) if the budget fails.
- [Build-time figures go stale or the source is down] → leave out a missing figure, never show 0; show the date or link to the live stats; build must not fail.
- [Home Assistant analytics counts opted-in instances only] → the label says so (spec scenario "Wording does not overstate").
- [Removing the badges loses the release and download figures] → the release number moves to the installation section or the footer only if the owner wants it (Open Question 2). Not silently dropped without a decision.
- [German text is longer] → test `de` at 390x844 (spec scenario "German fits").
- [Conflict with #212 and #215 on `page.tsx`] → fixed order of merge (below), small PR-sized steps, rebase before each push.
- [No automated layout test exists in the repo] The acceptance numbers are checked by a scripted browser run and Lighthouse on staging, not by CI. → Task 1 records the baseline with the same script; the PR body quotes before and after numbers. A Playwright check in CI is out of scope (new dependency).
- [Mobile: image below the fold] The issue wants the product in the first screen for everyone. → On mobile the quiz entry has priority (principle 1 of `PRODUCT.md`, assumed); Open Question 6 asks the owner to confirm.

## Migration Plan

Small steps, one PR each, each leaves the site working. Details and checks are in `tasks.md`.

1. Baseline measurement script and numbers (no code change in the app).
2. Proof line: build-time data helper, component, three-language keys, tests. Not yet used in the hero.
3. Hero: replace the badges by the proof line, remove the `preconnect`, tighten spacing, quiz entry in the first viewport on both sizes.
4. Hero image: new cropped assets, two-column layout on desktop, priority and reserved size.
5. Lower Dashboard section adjustment (only what step 4 requires).
6. Final measurement against the acceptance numbers, Impeccable review, PR body evidence.

Rollback: each step is a separate commit range in its own PR. Reverting step 4 returns to a text-only hero (option A); reverting step 3 restores the badges.

Merge order with the other work: #213 step 3 and 4 before #215; coordinate with #212 on the h1 and button style (whoever lands second rebases). Steps 1 and 2 are independent of both.

## Open Questions for the owner

These are decisions the author cannot make. Each one changes what is built or measured.

1. **Which image in the hero?** Recommended: a crop of the existing VTherm Dashboard screenshot (`vtherm-dashboard-<lng>.png`), per language. Alternatives: a TPI curve captured from the log analyzer with a fixture log, or a curve from the integration's documentation. Does the owner supply or approve the capture, and in which language set?
2. **Which proof numbers, and the wording?** Recommended: instances reported to Home Assistant analytics and GitHub stars, both read at build time. Do you accept "instances" with the "reported to Home Assistant analytics" qualifier, or prefer another wording? Do you want downloads, release or stable release kept anywhere (footer, install section), or dropped? The issue's "4 829 and 1.3k" is not sourced in the repository; the sources gave 4,844 and 1,349 on 2026-12-23.
3. **Stale figures.** Show the build date next to the figures, link to `/stats/` for the live figure, or neither? The `/stats/` page is French only and outside the site shell until #212 and #206 land. Should the link wait for them?
4. **Which badges stay?** Recommended: none of the five shields.io badges in the hero. Keep the Home Assistant "open repository" badge as the single install action, or replace it by a translated local button (better for German and French, 44 px target, but off the official Home Assistant badge)?
5. **Dashboard section lower on the page.** If the hero uses the Dashboard screenshot, remove the image from the lower section, keep it, or merge the section into the hero? #215 may also decide this.
6. **Mobile image.** Confirm that on 390x844 the heating-type title has priority over the image (image below the first screen), or ask for a small image above the heating title and accept that the title moves down.
7. **Primary action.** Primary = install (HACS badge) or primary = "pick your heating" (anchor to the quiz)? Recommended: the quiz is already visible, so the install badge is the only action and the heating title is the visual next step.
8. **Budgets.** Are LCP at most 2.5 s (Lighthouse mobile), CLS at most 0.05 and a hero image of at most 100 KB the right limits? They are proposed from the Core Web Vitals "good" thresholds and the current image sizes, not from a measured Lighthouse baseline.
9. **Audience and principles in `PRODUCT.md` are tagged "assumed: to confirm".** The recommendation to lead with the visitor's heating system relies on principle 1. Please confirm or correct it.

## Not checked

- No Lighthouse run and no dev server or build were run for this change (spec only). The measured values come from a scripted browser on the staging site.
- The content of the two documentation images in `jmcollin78/versatile_thermostat` (`config-tpi.png`, `plotly-curves.png`) was not inspected.
- The mobile layout figures for the proposed hero are estimates until step 3 and 4 are built.
