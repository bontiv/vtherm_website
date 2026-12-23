# Design

Issue: #215 "Home page: reduce stacked tinted panels and repeated blocks" (P2). This is a specification only. No code is written by this change.

## Context

### What the home page is today

Source: `app/[lng]/page.tsx` at `origin/latest` (396bdfd). The section structure and class names below match what staging serves (checked with the measurements below). The page is a statically exported Next.js route. Sections sit in `<div className="space-y-16">` (64 px between sections). The order, with what each section looks like and where its text comes from:

| # | Section | Look (classes) | i18n keys (`public/locales/*/home.json`) | Links |
|---|---|---|---|---|
| 1 | Hero | no box; `pt-8 pb-12`, centered | `subtitle` | GitHub, `HacsInstallBadge` (external) |
| 2 | Heating types (the "quiz") | **tinted panel**: `rounded-2xl p-6 md:p-10 bg-blue-50 dark:bg-sky-950/60 border border-blue-200`; inside it four `HeatingTypeCard` tiles, each **a second box** (`bg-white border border-blue-200 rounded-xl p-6`) | `heating.title`, `heating.desc`, `heating.{trv,pilot_wire,heat_pump,pellet_stove}.{title,desc}` | `/quick-start/{trv,pilot-wire,heat-pump,pellet-stove}/` |
| 3 | VTherm Dashboard | **tinted panel**: `rounded-2xl p-6 md:p-10 bg-vtherm-quaternary/30 border border-vtherm-secondary/40`, two columns, text and a framed screenshot | `dashboard.{title,desc,cta,alt}` | `/plugins/#bontiv/vtherm_dashboard` |
| 4 | Main features | no box on the section; **six bordered cards** (`FeatureCard`: `rounded-xl p-6 border`, a filled icon chip, `h3`, text, "Learn more" link) in a 3-column grid, then a "See the comparisons" link | `main-features`, `main-features-desc`, `cards.{tpi,window,presence,power,central,safety}.{title,desc}`, `learn-more`, `versus-link` | six `/docs/...` pages, `/versus/` |
| 5 | Why / Easy install | no box; two `h2` in two columns | `why`, `why-explain`, `easy-install`, `easy-install-explain`, `config-guide` | `/docs/creation/` |
| 6 | Community tools | no box on the section; **two filled tiles** (`bg-vtherm-quaternary/30 rounded-xl p-5`) | `tools.{title,desc}`, `tools.{debugger,plugins}.{title,desc}` | `/debugger/`, `/plugins/` |
| 7 | Press references (only when `FEATURE_PRESS_REFERENCES === 'true'`) | no box on the section; **bordered cards** (`PressReferenceCard`: `rounded-xl p-5 border`), cards for the page language, the other languages in a `details` | `press.*` | external articles |
| 8 | Closing call to action | **tinted panel**: `CtaSection`, gradient `from-blue-300 to-sky-200`, `rounded-2xl p-8 md:p-12`, border | `cta.{title,desc,quickstart}`, `install-guide` | `/quick-start/`, `/docs/installation/` |
| 9 | Back to top | no box | none (component) | none |

The quick-start index (`app/[lng]/quick-start/page.tsx`) shows, in this order: page header, four `HeatingTypeCard` tiles (the same component as on the home page, with other copy from `quickstart.json`), `DashboardSection` (blue panel, the same block that sits on the four tutorials), `MandatorySections` (amber panel), a link to the documentation quick start.

### Measured on staging

Measured on https://staging.versatile-thermostat.org on 2026-12-23 with a scripted browser (`getBoundingClientRect`, `scrollHeight`), one run per cell, home page `<main>` children only. Section heights in px.

**Home, 1280x800**

| Section | `/fr/` | `/en/` | `/de/` |
|---|---|---|---|
| Hero | 412 | 412 | 412 |
| Heating types (panel 1) | 483 | 460 | 529 |
| Dashboard (panel 2) | 510 | 510 | 470 |
| Main features (six cards) | 994 | 942 | 968 |
| Why / Easy install | 268 | 238 | 268 |
| Community tools | 276 | 250 | 276 |
| Press references | 368 | 262 | 262 |
| Closing call to action (panel 3) | 386 | 346 | 346 |
| **Page height (`scrollHeight`)** | **4,566** | **4,310** | **4,419** |

The sections sum to 3,697 / 3,420 / 3,531. The rest (gaps, top offset, footer) is 869 / 890 / 888 px. The `/fr/` figure is about 20 px lower than the other two, so one `/fr/` cell is probably about 20 px too high. It was not measured again.

**Home, 390x844**

| Section | `/fr/` | `/en/` | `/de/` |
|---|---|---|---|
| Hero | 585 | 552 | 552 |
| Heating types (panel 1) | 1,271 | 1,294 | 1,308 |
| Dashboard (panel 2) | 852 | 823 | 852 |
| Main features (six cards) | 2,416 | 2,222 | 2,406 |
| Why / Easy install | 724 | 630 | 753 |
| Community tools | 562 | 526 | 562 |
| Press references | 638 | 386 | 364 |
| Closing call to action (panel 3) | 514 | 514 | 542 |
| **Page height (`scrollHeight`)** | **8,584** | **7,968** | **8,362** |

What the numbers say:

- Panels 1 and 2 are 64 px apart and both have the same shape (`rounded-2xl`, tint, thin border). Between them and the third panel there is no calm stretch longer than the feature grid. At 390 px the three panels plus the whole feature section (heading, description, six cards, comparison link) take 5,053 of 8,584 px (59%) on `/fr/`.
- Boxed content, counted with the rule of "Measuring script" below: 20 content boxes if all 5 press cards are counted, but the press section shows only the cards in the page language (`lib/press.ts`: 3 `fr`, 1 `en`, 1 `de`) and puts the others in a closed `details`, where they have no box (height 0). So the script count is 18 in `/fr/` and 16 in `/en/` and `/de/` (3 panels, 4 heating tiles, 6 feature cards, 2 tool tiles, 3 or 1 press cards), at both sizes. The section heights below (638 / 386 / 364 px at 390x844) match a closed `details`; the box count itself was not re-measured with the script, and task 1.1 must reproduce 18 / 16 / 16. The rule has two exclusions: icon chips (width and height at most 48 px) and button faces (the only child of an `a`). Without them the same elements give 26 raw in `fr` and 24 in `en` and `de`, because the 6 feature icon chips (44x44 px, filled, rounded) and the 2 button faces of the closing block (257x60 and 168x64 px) also pass the border or fill, radius and height tests.
- Eight `h2` on one page with the press section on, seven with it off (heating, dashboard, features, why, easy install, tools, press, closing block).
- The issue says no section reads as the main message. On the page, the first `h2` ("What is your heating system?") is the only one that leads to a task, and the Dashboard panel directly under it has the same size and the same visual weight.

### Feature rows, measured

The first version of this design assumed about 220 px per feature row. That holds for a wide column and short text, not for a 327 px column. Measured on staging at 390x844 (section 327 px wide, text 16 px with a 26 px line height, 2026-12-23), the paragraph of each row is the two card descriptions merged (Regulation = TPI + safety, Comfort = window + presence, Energy and boiler = power + central boiler), set in a hidden element of the same width and classes:

| 390x844 | `/fr/` | `/en/` | `/de/` |
|---|---|---|---|
| Baseline section (heading 164 / 128 / 128, six cards, link) | 2,416 | 2,222 | 2,406 |
| Merged paragraph: Regulation / Comfort / Energy | 260 / 208 / 208 | 234 / 182 / 182 | 286 / 234 / 208 |
| Row = `h3` 28 + paragraph + two links 2 x 44 + three gaps 3 x 12 | 412 / 360 / 360 | 386 / 334 / 334 | 438 / 386 / 360 |
| Section = heading + 32 + rows + 2 x 32 + 32 + comparison link 28 | 1,452 | 1,338 | 1,468 |
| Share of the baseline | 60% | 60% | 61% |

The review measured the same `fr` text at 342 px (260, 182 and 208 px). The section is 327 px wide, so the Comfort paragraph wraps to 208 px, not 182. If a row title wraps to two lines the section grows by 28 px per row (at most 84 px, 64% in `fr`). So a limit of 40% (966 px in `fr`) cannot hold while the six descriptions are kept: the three paragraphs alone take 676 px. Two ways out, both asked in Question 8: raise the limit to 65% (1,570 / 1,444 / 1,563 px, recommended, keeps every fact), or shorten each row to at most four lines (about 150 characters, 104 px) and drop the "no fact lost" scenario for rows: the section is then about 1,090 px in `fr` (45%), and the dropped facts stay on the documentation pages the two links reach.

At 1280x800 the section is 970 px wide. The merged paragraphs are 104 / 78 / 78 px (`fr`, `de`) and 78 / 78 / 78 px (`en`), a row is about 174 to 200 px with the two links on one line, and the section is about 770 px in `fr` (baseline 994, 77%), 740 in `en` and 770 in `de`.

### Page height after the change

Arithmetic from the measured section heights, `/fr/`, 390x844, press section on, today's hero. The "after" values are estimates, not renders.

| Part | Baseline | After | Basis |
|---|---|---|---|
| Hero | 585 | 585 | not changed here; subtracted from the budget |
| Heating panel | 1,271 | about 1,070 | four flat tiles lose 24 px padding top and bottom and the border (about 50 px each) |
| Dashboard | 852 | about 800 | panel padding and border removed |
| Main features | 2,416 | 1,452 | table above |
| Why and installation | 724 | about 770 | two `h2` become `h2` + `h3` (about -10), the installation link is added (+44 px target) |
| Community tools | 562 | about 480 | two tiles lose their 20 px padding |
| Press references | 638 | about 520 | the 3 cards of the page language lose their 20 px padding top and bottom (120 px); the other 2 are in a closed `details`. `en`: 386 to about 346 (1 card), `de`: 364 to about 324 (1 card) |
| Closing call to action | 514 | 0 | removed |
| Back to top | 52 | 52 | |
| Gaps between sections | 8 x 64 = 512 | 7 x 64 = 448 | |
| Top offset and footer | 458 | 458 | |
| **Page height** | **8,584** | **about 6,630** | below the hero: 7,999 before, about 6,050 after |

The first draft said about 5,800 because it counted about 220 px per feature row. The same arithmetic gives about 5,625 below the hero in `en` and about 5,940 in `de` at 390x844, and about 3,380, 3,210 and 3,320 px below the hero at 1280x800 (rough: arithmetic estimates, not measurements, and without a table like the mobile one; the 770 px feature section and the row heights are rounded to about 10 px, so read them as +/- 100 px) (`fr`, `en`, `de`; the press saving is redone with 2, 1 and 1 rows of cards). The spec limits are 6,150 and 3,500 px below the hero, so the margin at 390x844 is about 100 px in `fr` (525 in `en`, 210 in `de`). With the press section off the page is about 520 + 64 px shorter in `fr`. An earlier version counted five cards in every language and gave 5,970 / 5,580 / 5,890 px, which was too low. Question 8 asks whether the owner agrees.

### Production and the press section

`.env.production` sets `FEATURE_PRESS_REFERENCES=false` and `.github/workflows/production.yml` has no override (the flag appears only in the `.env.*` files and in `app/[lng]/page.tsx`). `.env.staging` and `.env.development` set it to `true`. Production therefore has no press section, and every baseline above is a staging baseline with the press section on. On the code of `origin/latest` with the flag off, the home page has 7 `h2` and 15 content boxes, and `/fr/` is 7,882 px tall at 390x844 and 4,134 px at 1280x800 (staging minus the press section, 638 px and 368 px, minus one 64 px gap; derived from the tables, not measured).

Production itself (https://versatile-thermostat.org/fr/, measured on 2026-12-23) serves an older build: it has no Dashboard section either. It has 6 `h2` and 14 content boxes (2 panels, 4 tiles, 6 cards, 2 tools; 22 raw), and is 6,933 px tall at 390x844 and 3,556 px at 1280x800. The sections it shares with staging have the same heights (hero 585, heating 1,271, features 2,416, why 724, tools 562, closing block 514). So task 5.1 (Dashboard) and task 7.2 (press rows) change sections that production does not show today. See Question 6.

**Quick-start index `/fr/quick-start/`**

| Block | 1280x800 | 390x844 |
|---|---|---|
| Page header | y 141, 257 px | y 141, 370 px |
| Four heating-type tiles | y 446, 278 px | y 559, 982 px |
| Dashboard panel | y 772, 514 px | y 1,589, 1,124 px |
| "Sections obligatoires" panel | y 1,335, 1,277 px | y 2,761, 2,950 px |
| Link to the documentation | y 2,660, 24 px | y 5,760, 96 px |
| **Page height** | **2,893** | **6,217** |

The same page in the other languages (staging, 2026-12-23):

| Block | `/en/` 1280x800 | `/en/` 390x844 | `/de/` 1280x800 | `/de/` 390x844 |
|---|---|---|---|---|
| Page header | 257 | 301 | 257 | 330 |
| Four heating-type tiles | 273 | 982 | 301 | 1,033 |
| Dashboard panel | 488 | 1,033 | 514 | 1,235 |
| "Mandatory sections" panel | 1,144 | 2,471 | 1,251 | 2,862 |
| **Page height** | **2,748** | **5,528** | **2,909** | **6,250** |

After removing the Dashboard panel and adding one link line of about 28 px, the estimate at 390x844 is about 5,120 in `fr` (limit 5,200, margin about 80 px), 4,520 in `en` and 5,040 in `de`; at 1280x800 about 2,410, 2,290 and 2,420 (limit 2,500).

Findings that differ from the wording of the issue:

- The issue says the quick-start index opens with a long "Sections obligatoires" block before the visitor has chosen a heating type. On the current build, the four heating-type tiles come first (y 446) and the mandatory block comes last (y 1,335). Moving it "below the heating-type choice" is already true. What remains is its size: 1,277 px at 1280x800 and 2,950 px at 390x844, which is 47% of the page on a phone.
- The issue says the quick-start index repeats the Dashboard block. That is true: `DashboardSection` is rendered on the index and on each of the four tutorials, so the same block exists on five quick-start pages, and a sixth, shorter version on the home page (`home.dashboard.*`).
- The "quiz" is not a form. It is four links (`HeatingTypeCard`). The same four destinations are offered on the home page and on the quick-start index, with different copy (`home.heating.*` and `quickstart.<key>.tagline`).

### Repeated content on the home page

| Repeated thing | Where | Count |
|---|---|---|
| Install action | HACS badge (hero); closing "Quick start" button; closing "Installation" button. The "Easy Installation" paragraph with its "Configuration guide" link (`/docs/creation/`) is a configuration guide, not an install action, and is not counted | 3 |
| Way to the heating tutorials | four tiles of section 2; closing "Quick start" button (index of the same four) | 2 |
| VTherm Dashboard | home section 3; tool tile "Plugins" (the plugin directory that lists it); `/quick-start/` panel; four tutorial panels | 3 on the home page and the index, 6 pages in all |
| "Learn more" link text | six feature cards, same label | 6 |
| Generic reassurance | subtitle (hero), "Why use Versatile Thermostat?", closing call-to-action description ("Join thousands of users...") | 3 |

The closing description "Join thousands of users who have already optimized their comfort and energy consumption" makes a claim with no source on the site. The Home Assistant analytics file reported 4,844 instances on 2026-12-23 (figure taken from the `home-first-viewport` change), which supports "thousands" of instances but not "optimized their energy consumption". `PRODUCT.md` says: "no user-count or download figures beyond what the site already states". Rewording the claim is outside the goals of this change; removing the block removes it. See Open Question 3.

### Product and design references

- `PRODUCT.md` (statements tagged "assumed: to confirm"): principle 1 "start from the visitor's heating system", principle 2 "be accurate and factual", principle 3 "three languages as equals". "Absences future work must not fabricate": no testimonials, no user counts beyond what the site states, no benchmarks. This limits what "one proof each" can mean for the feature rows (Decision 4).
- Impeccable `.kiro/skills/impeccable/reference/distill.md`: "Flatten structure: reduce nesting, remove unnecessary containers; never nest cards inside cards". `craft-floor.md`: "Same-size icon+heading+text card grids as page structure; nested cards are always wrong". `layout.md`: "Keep distinct content visually distinct without turning every group into an isolated component"; "Group by meaning. Use proximity before adding containers or decoration"; "Do tight and generous intervals create a deliberate cadence, or is one spacing value repeated until everything has equal weight?" The home page matches the three negative cases: a six-card icon/heading/text grid, tiles inside a panel, and one spacing value (`space-y-16`) between all eight sections.
- `.kiro/steering/design-review.md`: any `*.tsx` PR runs Impeccable `critique`, `audit` and `detect` on the touched files. This change adds no `*.tsx` file, so the rule does not apply to this PR. It applies to every implementation PR of `tasks.md`.
- i18n: the home page reads `home` and `common`. `home.json` has 55 leaf keys in each of `en`, `fr` and `de` (same key set today). English is the reference. German strings are the longest.

## Goals / Non-Goals

**Goals**

- One boxed element on the home page: the heating-type chooser. Everything else is plain text, rows and one image, separated by spacing and headings.
- No repeated install path and no repeated Dashboard block on one page.
- Fewer, shorter sections: the feature grid and the closing panel stop taking one third of the scroll length.
- No loss of useful content or of a link target in `en`, `fr` and `de`. What is removed is listed and approved by the owner.
- Testable numbers for the result (boxes, sections, page height, heading order), measured the same way as the baseline.

**Non-Goals**

- No new hero, image or proof line: issue #213 (`openspec/changes/home-first-viewport`, PR #237). This change leaves section 1 alone.
- No change of palette, heading scale, `Button` or `Callout` component: issues #214 and #212 (PR #238). Where this change touches a block that #212 migrates, it uses the existing classes.
- No change to the four tutorials, to `QUICKSTART_PAGES`, to the `CtaSection` component or to its use on the tutorials and comparison pages.
- No rewrite of the documentation links or of the documentation pages.
- No new dependency, no client-side JavaScript, no animation, no carousel or tabs.
- No change to the devices page (#216), the plugins page or the log analyzer.
- No redesign of the heating-type tiles themselves beyond removing their box inside the panel.

## Options

All options keep the heating-type chooser. They differ in how much of the rest is removed or flattened.

| | A. Untint only | B. One box, quiet rest (recommended) | C. Aggressive: remove sections |
|---|---|---|---|
| Heating panel | stays, tiles stay boxed inside (nested) | stays as the only box, tiles flat | stays, tiles flat |
| Dashboard panel | tint and border removed | tint and border removed, text and screenshot stay | section removed (hero or plugins carry it) |
| Six feature cards | stay | three text rows, six links kept | one sentence and a link |
| Why / Easy install | stay as two columns | one column | removed (hero subtitle carries it) |
| Closing panel | tint removed, buttons stay | removed | removed |
| Tools and press | stay boxed | plain rows | tools removed, press behind a link |
| Quick-start Dashboard block | stays | one link line | one link line |
| Tinted panels on the home page | 1 | 1 | 1 |
| Content boxes (baseline 18 in `fr`, 16 in `en` and `de`, press section on, `details` closed) | 16 / 14 / 14 | 1 | 1 |
| Estimated page height, 390x844, `/fr/` (baseline 8,584; hero 585) | about 8,300 | about 6,630 (about 6,050 below the hero) | about 4,500 or less (not re-derived) |
| Content loss | none | closing block strings, six "Learn more" labels, rewritten feature copy | whole sections |
| Work and review size | small, 2 PRs | medium, 8 small PRs | medium, mostly deletions |
| Main risk | the page is still long and card-heavy: the issue's complaint stays | three-row copy needs owner approval in three languages | removes content nobody asked to remove |

The height estimates are arithmetic from the measured section heights, not measured on a build: see "Feature rows, measured" and "Page height after the change". They are checked in task 9.

Recommendation: **B**. It is the issue's expected result ("one boxed element, a lighter rest") and its four ideas, and it keeps every link target. A does not fix the complaint. C removes content on the author's judgment, which the issue does not ask for.

### What stays, what merges, what goes (option B)

| Section | Decision | Why |
|---|---|---|
| Heating types | **Keep as the one boxed element.** Tiles lose their white fill and border (flat tiles: icon, title, text, arrow, separated by gap, hover state kept). The panel tint and border stay. | It is the page's task (PRODUCT.md principle 1). A box inside a box is the nested-card case. |
| VTherm Dashboard | **Keep, unboxed.** Same text, same link, same screenshot (the screenshot keeps its own thin frame and shadow: an image frame is not a panel). | The Dashboard is described as the easiest way to configure the integration, and the section was added in PR #200. It does not need a box to be read. #213 may move or replace its image (Open Question 5). |
| Main features | **Six cards become three text rows**, no box, no icon chip. Each row: `h3`, one short paragraph made from the two descriptions it groups, two links to the two docs pages. Proposed grouping: *Regulation* = Self-learning TPI + Safety and failure detection; *Comfort* = Open windows + Presence and motion; *Energy and boiler* = Power shedding + Central boiler. The "See the comparisons" link stays. | The six cards are an icon, heading and text grid of identical size. Three rows give a rhythm with two levels instead of one. All six docs links stay. |
| Why / Easy install | **One column**, one `h2` ("Why use Versatile Thermostat?"), its paragraph, then an `h3` ("Easy Installation") with its paragraph, the "Configuration guide" link and the "Installation" link taken from the closing block. | Removes the two-column pair and the fourth install path. No string is lost; both texts stay. |
| Community tools | **Keep, as two plain rows** (icon, link title, text), no tint. | Both are real destinations (log analyzer, plugins). |
| Press references | **Keep, as plain rows** (logo, title, source, date), no border. The `details` for other languages stays. Only rendered when `FEATURE_PRESS_REFERENCES` is true, as today. | Evidence for the product (PRODUCT.md "Evidence on Hand"), no need for 5 boxes. |
| Closing call to action | **Remove from the home page.** `CtaSection` stays for the tutorials and comparisons. | Its two buttons duplicate the hero install action, the heating-type chooser and the install link now in the merged column. Its description makes an unsourced claim. |
| Back to top | Keep. | Not a panel. |

Section order after option B: Hero, Heating types, VTherm Dashboard, Main features, Why and install, Community tools, Press references (flag), Back to top. Six `h2` instead of eight.

Quick-start index after option B: header, four tiles, one link line to the Dashboard plugin, the mandatory-sections block unchanged, the documentation link.

## Decisions

1. **One box means one tinted, bordered panel with no card inside it.** Why: the issue's expected result, and "nested cards are always wrong" (Impeccable `craft-floor.md`). Alternative: drop the panel and keep the four tiles as the boxes (zero component change, four boxed elements instead of one): kept as Open Question 1.
2. **Flat tiles through one optional prop on `HeatingTypeCard`** (default unchanged, so `/quick-start/` keeps boxed tiles on a plain background). Alternative: a second component, or CSS overrides on the panel: rejected, more code than a prop.
3. **The Dashboard section is unboxed, not removed.** Alternative (C): remove it from the home page and keep it on the plugins and quick-start pages. Rejected for this change: the section was promoted in PR #200 and #213 decides what the hero shows.
4. **"One proof each" means one concrete behaviour and one documentation link per row, not a number.** The six existing descriptions already state behaviours ("Heating stops when a window opens, detected by a sensor or by a sudden temperature drop"). `PRODUCT.md` forbids invented testimonials, user counts and benchmarks, and the repository has no figure that supports a feature. A statistic or a screenshot per row would need the owner to supply the evidence (Open Question 2).
5. **Merged install column keeps both existing texts** and uses heading order `h2` then `h3`, so no heading text is lost and the document outline stays valid. Alternative: rewrite one new paragraph: rejected, new copy in three languages for no gain.
6. **Remove the closing block from the home page, not the component.** `CtaSection` is used by 8 pages (home, four tutorials, three comparison pages). `#212` keeps it as a call-to-action block (PR #238, D4).
7. **Quick-start index: link, not copy.** The index keeps one line that reuses the existing string `common.dashboard.more` ("See the VTherm Dashboard plugin") and links to `/plugins/#bontiv/vtherm_dashboard`. The install steps stay on the four tutorials, where the visitor follows steps. No new key.
8. **Mandatory-sections block stays as it is on the index.** It is already below the heating-type choice (measured), it is the only place that explains "Configuration not complete", and the four tutorials link to its anchor `#mandatory-sections` (`MandatoryNote`). Making it collapsible would need the anchor to open it; closed `details` do not open on a fragment in every browser and the behaviour was not checked. Open Question 7 asks whether to shorten or collapse it anyway.
9. **No new decorative element replaces a removed box.** Separation comes from spacing and headings. Section spacing may change between groups (tight inside a group, generous between groups) as a layout decision of the implementation, within the height budget of the spec.
10. **Measurements by script, not by CI.** The repo has no DOM test environment (Vitest runs in `node`). Vitest checks are added (key parity, a scan that every `t('...')` key of the page exists in `home.json`, and a text scan for panels); the numbers in the spec are measured with the script in "Measuring script" and attached to each PR. ESLint has no i18n rule, so lint cannot find a missing key: it would render as the key text.

## Impacted files

| File | Change |
|---|---|
| `app/[lng]/page.tsx` | sections 2 to 8: flat heating tiles, unboxed Dashboard, three feature rows (replacing `FEATURES` and `FeatureCard`), merged why/install column, plain tools and press rows, remove the `CtaSection` import and block, remove unused icon imports |
| `components/HeatingTypeCard.tsx` | one optional prop for the flat variant, default unchanged |
| `components/PressReferenceCard.tsx` | plain row look (no border or fill); same props |
| `app/[lng]/quick-start/page.tsx` | replace `DashboardSection` by a link line |
| `public/locales/{en,fr,de}/home.json` | add the three feature rows (title, text, two link labels each); remove `cards.*`, `learn-more`, `cta.*` once unused; keep `install-guide`. Same keys in the three files |
| `tests/` | one key-parity test for the three `home.json`, one scan that every `t('...')` key of `app/[lng]/page.tsx` exists in them, one text scan of `app/[lng]/page.tsx` for panels (see spec) |
| `components/quickstart/DashboardSection.tsx`, `components/ui/CtaSection.tsx`, `components/ui/Button.tsx`, `app/globals.css`, the four tutorial pages, `components/quickstart/MandatorySections.tsx` | not touched |

## Dependencies and conflicts

State on 2026-12-23, read from GitHub (`gh pr list`, `gh issue view`). `latest` is at 396bdfd, which already holds #234, #236, #243 and #245.

| Item | State | Overlap with this change |
|---|---|---|
| #213 Home first viewport (PR #237, spec) | open, ready for review (not draft) | **High, same file.** #213 edits the hero and the gap above the heating section in `app/[lng]/page.tsx`; this change edits everything below. Its non-goals leave the lower sections to #215 and its design says it must land before #215 or be planned with it. Its review estimates the hero at +164 px at 1280x800 (412 to 576 px) and, on mobile, puts a hero image after the heating section. This change budgets the height below the hero and excludes that image (spec "Page height budget"). It may also remove the image of the Dashboard section (its Open Question 5; ours is Q5). Order: #213 steps 3 and 4 first, then this change; or one plan. |
| #212 Unify the visual system (PR #238, spec) | open, ready for review (not draft) | **High, same blocks.** #212 task 4 migrates `MandatorySections`, `DashboardSection` and the home Dashboard block to a `Callout` and says "do not migrate a block that #215 removes" and "Run #215 first". Its tasks 2.2 and 2.3 also edit `PressReferenceCard` and the `h2` classes of the home page, and it migrates the home buttons. Both overlap with the press rows and the section headings of this change. Order: this change first, then #212 migrates what remains. #212 tasks 2.2, 2.3 and 3.2 run before this change (its own order does headings and the Button before the Callout); rebase. This change must not add a hand-written amber or blue panel. Whether the surviving heating panel becomes a `Callout` is Question 12. |
| #214 Palette (PR #241, spec, `openspec/changes/palette-logic/`) | open, draft | **Medium.** Its task 4.2 recolours `HeatingTypeCard` hover and border, task 5.1 replaces the info blue panels (`bg-blue-50 dark:bg-sky-950/60`) and the `CtaSection` gradient, task 6.2 does the home page after #213 and #215. This change removes two of the three panels and the gradient block from the home page, so there is less to recolour, and adds no colour. Whether the heating panel keeps its blue tint is Question 12. |
| #233 Brand font | open | **Heights.** A font changes text widths, so every height and budget of this change. No file overlap (`layout.tsx`, `globals.css`). Measure again after it merges; the budgets are re-checked in task 9. |
| #235 Hard-coded colours and 12 px text left after #210 | open | **Same file.** Most of its hex literals (zinc and slate values) are in `app/[lng]/page.tsx`, in blocks this change deletes or rewrites (cards, closing block, tool tiles). Run this change before the `page.tsx` part of #235, or rebase. |
| #216 Devices page support state | open | None. |
| #229 Mobile touch targets (issue #207, code PR) | open, draft | No shared file (devices and plugins tables, header, sidebar, footer, search, breadcrumbs). The feature-row links and the press rows must keep the 44 px mobile rule it sets. |
| #243 OpenSpec setup (issue #242) | merged | No file overlap: it added `openspec/config.yaml`, `openspec/specs/.gitkeep`, `openspec/changes/archive/.gitkeep` and the OpenSpec skills. `openspec validate home-reduce-panels --strict` passes with the repo config. |
| #245 Sort devices | merged | None (`devicesdb/devices.json`, `.kiro/steering/data-sort.md`). |
| #217 Design-system hygiene | closed | Done by PR #234 (merged): focus and selection colours, token rename. `components/ui/CtaSection.tsx` was touched there; this change does not touch that file. |
| PR #234, #236 (merged) and #204 to #211 accessibility issues | merged or closed | Merged before the baseline `c2e2962` of the measurements (`latest` is now 396bdfd). No overlap. |

Merge order proposed: #213 (steps 3 and 4), this change (after #212 tasks 2.2, 2.3 and 3.2, which run before it; rebase), then #212 task 4 and the `page.tsx` part of #235, then #214 recolouring. Tasks 1 to 3 of this change touch only the quick-start index and the lower part of `page.tsx` and can start before #213 lands, with a rebase before each push.

## Risks / Trade-offs

- [Three rows lose detail that six cards had] Each row merges two descriptions, which must not drop a fact (for example "valves can be driven directly by opening" in TPI). → The owner approves the three texts in English first; fr and de follow; the spec scenario "No loss of links" and a review of the diff of `home.json` check it.
- [Removing the closing block removes the last call to action of a long page] A visitor who reads to the end has no button. → The install link moves into the merged column, the chooser is above, the sidebar has "Quick start", and the footer is there. Open Question 3 offers a plain one-line closing link instead.
- [Flat tiles inside a panel look like plain text] → keep the icon, the arrow and a visible hover and focus state (focus colours are handled by #234); check keyboard focus on each tile.
- [Unboxed press rows and tool rows lose their link affordance] → keep the arrow icon and the underline or colour used for links, 44 px target on mobile.
- [German text is longer] → test `de` at 390x844 for every changed section; budgets are set from the measured `de` page.
- [Production has no press section and an older build] `.env.production` sets `FEATURE_PRESS_REFERENCES=false`, so production shows 7 `h2` and 15 content boxes at most (6 and 14 on the build it serves today), not the 8 and 20 of staging. The staging baselines are staging-only, and task 7.2 changes a section production does not show (Question 6). → The spec budgets hold with the press section on and off, and the count of content boxes is given for both.
- [`id="dashboard"` leaves the quick-start index] `DashboardSection` carries `id="dashboard"`; once the index shows one link line instead, a link from outside to `/quick-start/#dashboard` lands at the top of the page. No link in the repository uses it (`git grep` finds only the component). → Task 2.1 puts `id="dashboard"` on the link line, which costs nothing.
- [A new brand font (#233) changes every height] → measure again after it merges; the limits keep a margin of about 100 px in `fr` (below the hero) and task 9 re-checks them.
- [Conflicts with #213 and #212 on `page.tsx`] → order above, small PRs, rebase before each push.
- [No automated layout test] → measuring script, numbers in each PR body. A browser test in CI would add a dependency and is out of scope.
- [Heading order] Merging two `h2` into one `h2` plus `h3` changes the outline; the spec checks no level is skipped.

## Migration Plan

Nine small steps, one PR each, each leaving the site working (details and checks in `tasks.md`).

1. Baseline and guard tests (no visual change).
2. Quick-start index: Dashboard block becomes a link line.
3. Merge "Why" and "Easy install" into one column and move the installation guide link there.
4. Remove the closing call to action from the home page.
5. Unbox the Dashboard section.
6. Replace the six feature cards by three rows (after the owner approves the copy).
7. Plain rows for tools and press.
8. Flat heating tiles in the single panel (after #213 moved that section).
9. Final measurement against the spec.

Rollback: each step is its own PR and reverts alone. Reverting step 6 restores `cards.*` only if the keys were not deleted: the key removal is the last commit of step 6 and is skipped if the owner wants to keep them.

## Open Questions for the owner

Each one changes what is built. The recommendation is the default if you do not answer. Each requirement in the specs that follows a recommended answer ends with "Default of Qn", so that it is revised when you answer otherwise.

1. **Heating-type panel.** Keep the tinted panel as the single box and flatten the four tiles (recommended, matches "one boxed element"), or drop the panel and keep the four tiles as the boxes (no component change, but four boxed elements)?
2. **Feature rows.** Six cards to three rows grouped as Regulation, Comfort, Energy and boiler (recommended)? Or six plain items without boxes and without rewriting the copy (smaller change, page 400 to 500 px longer on a phone)? What do you mean by "one proof each": a sentence of behaviour with a docs link (recommended, nothing invented), or a figure or screenshot you supply?
3. **Closing call to action.** Remove it (recommended; also removes the unsourced "Join thousands of users who have already optimized their comfort and energy consumption"), or keep a one-line plain text link to the quick start and the installation guide?
4. **"Why use Versatile Thermostat?" paragraph.** Keep as written (recommended), shorten it, or drop it because the hero subtitle already says what the integration is?
5. **Dashboard section.** Keep it unboxed (recommended). If #213 puts the Dashboard screenshot in the hero, do you want the lower section to lose its image, keep it, or be removed?
6. **Tools and press, and production.** Tools as plain rows (recommended). `FEATURE_PRESS_REFERENCES` is `false` in `.env.production` and production has no press section (see "Production and the press section"). Is the press work (task 7.2, `PressReferenceCard` as a plain row) in scope while production hides it? Recommended: yes, as the last and separate PR, checked on staging, with the height limits measured with the flag off and on. Alternative: leave `PressReferenceCard` as it is until the flag is set; then the page has boxed press cards when the flag is on (3 in `fr`, 1 in `en` and `de`, so content boxes 3 or 1 on staging, 0 on production) and the spec's count of 1 holds with the flag off only.
7. **Quick-start index.** Replace the Dashboard block by one link line (recommended). Keep the mandatory-sections block as it is (recommended: it is already below the heating-type choice), or shorten or collapse it? The issue says it opens the page; on the current build it does not.
8. **Budgets.** Measured text heights changed the numbers of the first draft (see "Feature rows, measured" and "Page height after the change"). The feature section is about 60% of its baseline, not 40%, and the page is about 6,630 px at 390x844 in `fr`, not 5,800. Recommended: keep every fact in the three rows; the feature section at most 65% of its baseline (1,570 / 1,444 / 1,563 px in `fr` / `en` / `de`); the height below the hero (page minus hero) at most 6,150 px at 390x844 and 3,500 px at 1280x800; the quick-start index at most 5,200 px and 2,500 px (margin about 80 px in `fr` at 390x844; the home limit of 6,150 px has a margin of about 100 px in `fr`). Alternative: shorten each row to at most four lines (about 150 characters), drop the "no fact lost" scenario for rows, and set the section at most 45% (about 1,090 px in `fr`; 50% would be 1,208 px) and the height below the hero at most 5,800 px at 390x844. The limits are estimates, not targets the owner set.
9. **Order with #213 and #212.** Confirm: #213 first, then this change, then #212 task 4. Or do you prefer this change first because it is smaller?
10. **Removed strings.** Confirm that `cta.*`, `cards.*` (replaced by the three rows) and `learn-more` may leave the three `home.json` files.
11. **`PRODUCT.md` is tagged "assumed: to confirm"** for the audience and the principles. The recommendation relies on principle 1 (start from the heating system). Please confirm or correct.
12. **Surviving heating panel and #212 / #214.** Does the heating panel become a `Callout` when #212 task 4 lands, and does it keep the blue tint that #214 task 5.1 recolours? Recommended: it stays a hand-written panel until #212 and #214 land. It holds the main task of the page, not a note, so it is not a callout. #212 task 4 then lists it as "not migrated", and the panel scan of the spec is changed only if the owner decides otherwise.

## Measuring script

The numbers above come from these measurements. Implementation task 1 stores the same logic as a script outside the shipped code. Run it in the browser console or through a scripted browser at 1280x800 and 390x844, on `/en/`, `/fr/`, `/de/` and `/<lng>/quick-start/`.

- Sections: children of `main .space-y-16` (home) or of `main div[data-pagefind-body]` (quick-start), ignoring `SCRIPT` and `LINK`. For each: first `h1` or `h2` text, `top + scrollY`, `height`. The hero is the first of them.
- Page height: `document.documentElement.scrollHeight`. Height below the hero: that value minus the height of the hero and minus the height of any hero image block that `home-first-viewport` puts outside the hero on mobile.
- Tinted panel: a `section` whose computed `background-color` is not transparent or whose `background-image` is not `none`, and whose `border-radius` is at least 12 px.
- Content box: any element inside `main` and outside the hero with a border width above 0 or a non-transparent fill (or a background image), `border-radius` at least 8 px, height above 40 px, that is not an `img`, an `svg` descendant or a `button`, and that is not excluded as an icon chip (width and height both at most 48 px) or a button face (an element whose parent is an `a` with no other child). Without the two exclusions the baseline count is 26 in `fr` and 24 in `en` and `de`; with them it is 18 in `fr` and 16 in `en` and `de` on staging with the press section on and the press `details` closed (15 with the section off).
- Feature rows: `getBoundingClientRect().height` of a hidden `p` with the classes of the card paragraph, the width of the section, and the merged text of the two descriptions of a row.
- Headings: all `h1` to `h4` in document order with their level.

## Not checked

- No build, no dev server and no Lighthouse run for this change (spec only). All measurements are from the staging site (and one from production), one run each, on 2026-12-23.
- Home sections, page heights and box counts were measured on staging in `en`, `fr` and `de` at 1280x800 and 390x844; the quick-start index heights in the three languages at both sizes. Production was measured in `fr` only (6 `h2`, 14 content boxes, 6,933 and 3,556 px).
- The press section was measured with the flag on (staging). The heights with the flag off are derived by subtracting it.
- The estimated heights after the change (feature rows, flat tiles, plain rows, merged install column) are arithmetic, not renders. The padding saved by flat tiles and plain rows is an assumption of about 40 to 50 px per item.
- The behaviour of a closed `details` element on fragment navigation in Firefox and Safari was not tested.
- Contrast and focus of the proposed flat tiles and rows were not measured.
