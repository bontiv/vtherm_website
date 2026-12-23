# Design

Issue: #215 "Home page: reduce stacked tinted panels and repeated blocks" (P2). This is a specification only. No code is written by this change.

## Context

### What the home page is today

Source: `app/[lng]/page.tsx` at `origin/latest` (c2e2962). The section structure and class names below match what staging serves (checked with the measurements below). The page is a statically exported Next.js route. Sections sit in `<div className="space-y-16">` (64 px between sections). The order, with what each section looks like and where its text comes from:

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

- Panels 1 and 2 are 64 px apart and both have the same shape (`rounded-2xl`, tint, thin border). Between them and the third panel there is no calm stretch longer than the feature grid. At 390 px the three panels plus the six feature cards take 5,053 of 8,584 px (59%) on `/fr/`.
- Boxed content on `/fr/`: counting every element with a visible border or fill, radius of at least 8 px and height over 40 px (images excluded): 28 raw. That is 3 panels, 4 heating tiles, 6 feature cards, 2 tool tiles, 5 press cards (20 content boxes) plus 6 feature icon chips and 2 button wrappers of the closing block. The measuring script is in "Measuring script" below.
- Eight `h2` on one page (heating, dashboard, features, why, easy install, tools, press, closing block).
- The issue says no section reads as the main message. On the page, the first `h2` ("What is your heating system?") is the only one that leads to a task, and the Dashboard panel directly under it has the same size and the same visual weight.

**Quick-start index `/fr/quick-start/`**

| Block | 1280x800 | 390x844 |
|---|---|---|
| Page header | y 141, 257 px | y 141, 370 px |
| Four heating-type tiles | y 446, 278 px | y 559, 982 px |
| Dashboard panel | y 772, 514 px | y 1,589, 1,124 px |
| "Sections obligatoires" panel | y 1,335, 1,277 px | y 2,761, 2,950 px |
| Link to the documentation | y 2,660, 24 px | y 5,760, 96 px |
| **Page height** | **2,893** | **6,217** |

Findings that differ from the wording of the issue:

- The issue says the quick-start index opens with a long "Sections obligatoires" block before the visitor has chosen a heating type. On the current build, the four heating-type tiles come first (y 446) and the mandatory block comes last (y 1,335). Moving it "below the heating-type choice" is already true. What remains is its size: 1,277 px at 1280x800 and 2,950 px at 390x844, which is 47% of the page on a phone.
- The issue says the quick-start index repeats the Dashboard block. That is true: `DashboardSection` is rendered on the index and on each of the four tutorials, so the same block exists on five quick-start pages, and a sixth, shorter version on the home page (`home.dashboard.*`).
- The "quiz" is not a form. It is four links (`HeatingTypeCard`). The same four destinations are offered on the home page and on the quick-start index, with different copy (`home.heating.*` and `quickstart.<key>.tagline`).

### Repeated content on the home page

| Repeated thing | Where | Count |
|---|---|---|
| Install path | HACS badge (hero); "Easy Installation" paragraph + "Configuration guide" link; closing "Quick start" button; closing "Installation" button | 4 |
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
| Content boxes (baseline 20) | 18 | 1 | 1 |
| Estimated page height, 390x844, `/fr/` (baseline 8,584) | about 8,300 | about 5,800 | about 4,500 |
| Content loss | none | closing block strings, six "Learn more" labels, rewritten feature copy | whole sections |
| Work and review size | small, 2 PRs | medium, 8 small PRs | medium, mostly deletions |
| Main risk | the page is still long and card-heavy: the issue's complaint stays | three-row copy needs owner approval in three languages | removes content nobody asked to remove |

The height estimates are arithmetic from the measured section heights (remove the closing block 514 px plus 64 px gap; six cards 2,416 px replaced by three rows of about 220 px plus the heading; and so on), not measured on a build. They are checked in task 9.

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
10. **Measurements by script, not by CI.** The repo has no DOM test environment (Vitest runs in `node`). Two Vitest checks are added (key parity, text scan); the numbers in the spec are measured with the script in "Measuring script" and attached to each PR.

## Impacted files

| File | Change |
|---|---|
| `app/[lng]/page.tsx` | sections 2 to 8: flat heating tiles, unboxed Dashboard, three feature rows (replacing `FEATURES` and `FeatureCard`), merged why/install column, plain tools and press rows, remove the `CtaSection` import and block, remove unused icon imports |
| `components/HeatingTypeCard.tsx` | one optional prop for the flat variant, default unchanged |
| `components/PressReferenceCard.tsx` | plain row look (no border or fill); same props |
| `app/[lng]/quick-start/page.tsx` | replace `DashboardSection` by a link line |
| `public/locales/{en,fr,de}/home.json` | add the three feature rows (title, text, two link labels each); remove `cards.*`, `learn-more`, `cta.*` once unused; keep `install-guide`. Same keys in the three files |
| `tests/` | one key-parity test for the three `home.json`, one text scan of `app/[lng]/page.tsx` (see spec) |
| `components/quickstart/DashboardSection.tsx`, `components/ui/CtaSection.tsx`, `components/ui/Button.tsx`, `app/globals.css`, the four tutorial pages, `components/quickstart/MandatorySections.tsx` | not touched |

## Dependencies and conflicts

State on 2026-12-23, read from GitHub.

| Item | State | Overlap with this change |
|---|---|---|
| #213 Home first viewport (PR #237, spec) | open, draft | **High, same file.** #213 edits the hero and the gap above the heating section in `app/[lng]/page.tsx`; this change edits everything below. #213's non-goals leave the lower sections to #215 and its design says it must land before #215 or be planned with it. It may also remove the image of the Dashboard section if the hero uses the same screenshot (its Open Question 5). Order: #213 steps 3 and 4 first, then this change; or one plan. |
| #212 Unify the visual system (PR #238, spec) | open, draft | **High, same blocks.** #212 task 4 migrates the home Dashboard and quiz panels, `DashboardSection` and `MandatorySections` to a `Callout` component and says "do not migrate a block that #215 removes", and "Run #215 first". It also migrates the home buttons and the h2 classes in `page.tsx`. Order: this change first, then #212 migrates what remains. This change must not add a hand-written amber or blue panel. |
| #214 Palette (spec in progress, `openspec/changes/palette-logic/`) | open | **Medium.** It recolours `bg-blue-50 dark:bg-sky-950/60`, `bg-vtherm-quaternary/30` and the `CtaSection` gradient. This change removes two of the three panels and the gradient block from the home page, so there is less to recolour. This change adds no colour: it uses existing tokens only. |
| #216 Devices page support state | open | None. |
| #217 Design-system hygiene (PR #234) | open PR | `components/ui/CtaSection.tsx` is touched by #234; this change does not touch that file. |
| PR #229 (mobile touch targets), #236 (placeholder contrast) | open | No shared file. The new feature-row links and the press rows must keep the 44 px mobile target rule #229 sets. |
| #204 to #211 accessibility issues | handled by #227 to #236 | No overlap. |

Merge order proposed: #213 (steps 3 and 4), this change, #212 task 4, #214 recolouring. The first steps of this change (tasks 1 to 3) touch only the quick-start index and the lower part of `page.tsx` and can start before #213 lands, with a rebase before each push.

## Risks / Trade-offs

- [Three rows lose detail that six cards had] Each row merges two descriptions, which must not drop a fact (for example "valves can be driven directly by opening" in TPI). → The owner approves the three texts in English first; fr and de follow; the spec scenario "No loss of links" and a review of the diff of `home.json` check it.
- [Removing the closing block removes the last call to action of a long page] A visitor who reads to the end has no button. → The install link moves into the merged column, the chooser is above, the sidebar has "Quick start", and the footer is there. Open Question 3 offers a plain one-line closing link instead.
- [Flat tiles inside a panel look like plain text] → keep the icon, the arrow and a visible hover and focus state (focus colours are handled by #234); check keyboard focus on each tile.
- [Unboxed press rows and tool rows lose their link affordance] → keep the arrow icon and the underline or colour used for links, 44 px target on mobile.
- [German text is longer] → test `de` at 390x844 for every changed section; budgets are set from the measured `de` page.
- [Staging and production differ on the press section] `FEATURE_PRESS_REFERENCES` is set on staging (the section is there); its value in production was not checked. → The spec budgets hold with and without the press section.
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

Each one changes what is built. The recommendation is the default if you do not answer.

1. **Heating-type panel.** Keep the tinted panel as the single box and flatten the four tiles (recommended, matches "one boxed element"), or drop the panel and keep the four tiles as the boxes (no component change, but four boxed elements)?
2. **Feature rows.** Six cards to three rows grouped as Regulation, Comfort, Energy and boiler (recommended)? Or six plain items without boxes and without rewriting the copy (smaller change, page 400 to 500 px longer on a phone)? What do you mean by "one proof each": a sentence of behaviour with a docs link (recommended, nothing invented), or a figure or screenshot you supply?
3. **Closing call to action.** Remove it (recommended; also removes the unsourced "Join thousands of users who have already optimized their comfort and energy consumption"), or keep a one-line plain text link to the quick start and the installation guide?
4. **"Why use Versatile Thermostat?" paragraph.** Keep as written (recommended), shorten it, or drop it because the hero subtitle already says what the integration is?
5. **Dashboard section.** Keep it unboxed (recommended). If #213 puts the Dashboard screenshot in the hero, do you want the lower section to lose its image, keep it, or be removed?
6. **Tools and press.** Plain rows (recommended)? Is `FEATURE_PRESS_REFERENCES` true in production, or only on staging?
7. **Quick-start index.** Replace the Dashboard block by one link line (recommended). Keep the mandatory-sections block as it is (recommended: it is already below the heating-type choice), or shorten or collapse it? The issue says it opens the page; on the current build it does not.
8. **Budgets.** Are at most 6,000 px (390x844) and at most 3,800 px (1280x800) the right page-height limits, and at most 5,200 px and 2,500 px for the quick-start index? They come from the measured baseline minus the estimate of option B, with some margin, not from a target the owner set.
9. **Order with #213 and #212.** Confirm: #213 first, then this change, then #212 task 4. Or do you prefer this change first because it is smaller?
10. **Removed strings.** Confirm that `cta.*`, `cards.*` (replaced by the three rows) and `learn-more` may leave the three `home.json` files.
11. **`PRODUCT.md` is tagged "assumed: to confirm"** for the audience and the principles. The recommendation relies on principle 1 (start from the heating system). Please confirm or correct.

## Measuring script

The numbers above come from these measurements. Implementation task 1 stores the same logic as a script outside the shipped code. Run it in the browser console or through a scripted browser at 1280x800 and 390x844, on `/en/`, `/fr/`, `/de/` and `/<lng>/quick-start/`.

- Sections: children of `main .space-y-16` (home) or of `main div[data-pagefind-body]` (quick-start), ignoring `SCRIPT` and `LINK`. For each: first `h1` or `h2` text, `top + scrollY`, `height`.
- Page height: `document.documentElement.scrollHeight`.
- Tinted panel: a `section` whose computed `background-color` is not transparent or whose `background-image` is not `none`, and whose `border-radius` is at least 12 px.
- Content box: any element inside `main` with a border width above 0 or a non-transparent fill (or a background image), `border-radius` at least 8 px, height above 40 px, that is not an `img`, an `svg` descendant or a `button`.
- Headings: all `h1` to `h4` in document order with their level.

## Not checked

- No build, no dev server and no Lighthouse run for this change (spec only). All measurements are from the staging site, one run each.
- The measurement of `/de/` and `/en/` desktop is taken from section lists only; the box count (28 raw, 20 content boxes) was taken on `/fr/` and is assumed equal in `en` and `de` because the markup is the same.
- Production was not measured. Whether `FEATURE_PRESS_REFERENCES` is true there was not checked.
- The behaviour of a closed `details` element on fragment navigation in Firefox and Safari was not tested.
- The estimated heights after the change are arithmetic, not renders.
- Contrast and focus of the proposed flat tiles and rows were not measured.
