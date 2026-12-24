# Design

## Context and measurements

Source of truth: `latest` at `0afbbc0` (2026-12-23). Page measurements come from `https://staging.versatile-thermostat.org/fr/devices/` (browser, light mode). Items marked "unverified" were not measured; the way to measure them is in `tasks.md`.

### Data (`devicesdb/devices.json`, counted with Node)

| Fact | Value |
| --- | --- |
| Devices | 68 (28 distinct `slug`: several devices share one detail page) |
| By state | supported 13 (19.1 %), community 20 (29.4 %), partially 31 (45.6 %), unsupported 4 (5.9 %) |
| By type | trv 23, climate 21, electric 17, sensor 7 |
| Brands | 37 spellings, 36 once case is ignored (`Moes` 6 and `MOES` 2 are one brand: 8). 27 brands have one device |
| Brands with 3 devices or more | Sonoff 8, Moes 8, Aqara 6, Tuya 5, Shelly 5, Eurotronic 3 (6 brands, 35 devices) |
| Images | 42 remote (5 hosts: www.zigbee2mqtt.io, images.squarespace-cdn.com, www.domadoo.fr, sonoff.tech, www.robot-advance.com), 26 local in `public/img` (16 png, 9 jpg, 1 svg). Every device has an `img` |
| Card name | 36 devices have a `title`; 32 show "manufacturer - model" |
| Buy link | 29 devices have an `affiliate` entry |
| Order | The file is sorted: support state in the order supported, community, partially, unsupported, then a to z by card name (PR #245, `scripts/sort-devices.mjs`). `ListDevices.tsx` renders the file order with no sort of its own |

Every device already appears under one `states.*` label in `public/locales/{en,fr,de}/devices.json` (fr: Supporté, Communautaire, Partiel, Incompatible; en: Supported, Community, Partial, Unsupported; de: Unterstützt, Community, Teilweise, Inkompatibel). `status.descriptions.*` holds one sentence per state in three languages; `llms.txt` and the device detail page already use them.

### Page today (`app/[lng]/devices/ListDevices.tsx`, client component)

- Cards: `w-3xs` (256 px) wide, 337 px and 365 px high on staging (the 28 px difference was seen, its cause is not isolated). A card is one link (title bar `h3` `text-lg`, a 256x256 `next/image`, the state `<p class="badge">` absolutely placed at the bottom-left of the image area) and, for 29 devices, a second link "Buy" below.
- State pill: 14 px bold, 28 px high, 84 to 158 px wide in French, tint `color/40` over white with `gray-700` text. Measured contrast of the text on the tint: supported 7.22:1, community 6.28:1, partially 7.92:1, unsupported 5.70:1 (light mode; the card is `bg-white` in dark mode too, so the same pairs apply, dark mode unverified).
- Reading order inside the card link: title, image alt text ("manufacturer model", so the name is read twice), state.
- Controls: 4 fields (`manufacturer`, `model` free text; `state`, `type` selects), 29 to 32 px high on staging (below the 44 px of #229, which is open and ready for review). Their values live in the URL (`?manufacturer=&model=&state=&type=`), parsed by `parseFilters`, so selections can be shared. Unknown values are ignored.
- Above the first card: a notice banner "this list is not exhaustive" with the "Add a device" button.

| At | Viewport | Filters | Notice | First card top | Cards fully visible | Page height |
| --- | --- | --- | --- | --- | --- | --- |
| Mobile | 390x844 | y 149, height 146 (4 stacked fields) | y 319, height 364 | 703 | 0 (1 partly) | 23,731 px |
| Desktop | 1280 wide, 657 high in the tool | one row | above the cards | 369 | 0 (3 partly); at 800 high the first row of 3 (ends at 734) is complete, computed | 8,649 px (23 rows of 3, 68 cards) |

At 390 px the notice alone takes 43 % of the screen height and the first card starts at 83 % of it. The mobile page is 23,731 px, about 28 screens of 844 px.

## Decisions

### D1. A list of rows, not a grid of cards (Open Question Q1)

Each device is one row of about 64 px on mobile and 56 px on desktop. Reading order and visual order are the same: state, name, brand and type, photo, buy link.

```
Group heading   [icon] Supporté  · 13 appareils   (one sentence of status.descriptions.supported)
Row             [icon Supporté] Aqara W100            capteur · Aqara      [48 px photo]  [Acheter]
```

On mobile the row has two lines: state and name on the first, brand, type and the buy link on the second; the photo stays on the right.

| Option | For | Against |
| --- | --- | --- |
| **A. List of link rows (recommended)** | Rows are links, so the markup is a `ul` of `a`. About 68 x 64 + 4 x 56 = 4,576 px on mobile for the list alone (19 % of today's 23,731, computed). Page sum (computed): 4,576 + 149 shell + about 150 controls + 4 x 72 headings + 24 count + 364 notice = about 5,550 px, plus the footer (not measured); the 8,000 px cap leaves about 2,450 px. The state is the first item of each row | Not a data table: no column headers for screen readers |
| B. Real `<table>` | Column headers, sortable columns later | Tables on 390 px need horizontal scroll or a card layout in disguise; rows still need a link |
| C. Keep the cards, move the pill to the top | Smallest code change | 337 px cards stay: 0 devices in the first screen, 70 screens |

### D2. Group by support state, in the data order (Q2)

Four `section` blocks, each with an `h2` ("Supporté 13"), the description sentence and a `ul`. The order of the sections is the order of `deviceStates` in `ListDevices.tsx` and of `STATE_ORDER` in `scripts/sort-devices.mjs`. Inside a section the order is the file order (a to z by card name). The list never sorts by itself: it groups by `state` and keeps the relative order, so the file stays the single source of order. `scripts/sort-devices.mjs` runs on import and exports nothing, so the code does not reuse it; a vitest check (task 1.1) fails if the file order and the state order diverge.

A section with no device (after a filter) is not rendered. With no filter the page shows 4 sections: 13, 20, 31 and 4 rows.

### D3. The support state is an icon plus a word

One component, `SupportState`, renders the icon (`aria-hidden`), the word from `states.<state>` and nothing else. The four icons differ by shape, not only by color, so the state survives grayscale and color-vision differences (WCAG 1.4.1):

| State | Icon (Heroicons, already a dependency) | Meaning |
| --- | --- | --- |
| supported | check circle | works, maintained |
| community | user group | works, reported by users |
| partially | exclamation triangle | works with limits |
| unsupported | x circle | does not work |

Colors: today's tints (`state-color.css`, measured above) are kept until #241 maps the four states to status tokens; the component takes the color from the CSS class, so the change is in one file. The text color keeps at least 4.5:1 on its background and the icon at least 3:1. The same component replaces the badge of the device detail page (`[slug]/page.tsx` lines 102 to 107), which shares the CSS classes `badge` and `alert-box`.

### D4. Filters: state toggles with counts, brand chips, existing fields kept (Q3, Q4, Q5, Q11)

- **State toggles.** Four `button` elements with `aria-pressed`, each "word + count" (for example "Supporté 13"), replace the `state` select. They write the existing `?state=` parameter (one value at a time, as today; pressing the active one clears it). The counts are computed from the data, not typed.
- **Brand chips.** One toggle per brand with 3 devices or more (6 today: Sonoff, Moes, Aqara, Tuya, Shelly, Eurotronic), with the count. A chip writes the existing `?manufacturer=` parameter, so old links and the free-text field stay in sync (the field shows the chip's text). The list of chips is computed from the data at build time, case-insensitively (Moes and MOES count as 8). The other 30 brands are reached with the free-text field. 27 of the 36 brands have one device, so a chip for each brand would add 27 chips that each show 1 device; this is why the threshold exists (Q4).
- **Kept.** Brand and model text fields, the type select, `parseFilters`, `serializeFilters`, the 300 ms URL debounce. A shared URL keeps working; no new parameter is introduced.
- **Sizes.** Every control is at least 44 px high on coarse pointers (`pointer-coarse:`, #207, #229, #250) and at least 24 px high otherwise (WCAG 2.2 SC 2.5.8).
- **Mobile.** The state toggles are always visible (2 x 2 grid). The brand chips, the two text fields and the type select sit behind a "Filters" disclosure `button` (`aria-expanded`) that is open by default from `md` up and closed below it, with the number of active filters in its label (Q11). Without the disclosure the filters would take about 216 px at 44 px per field (4 x 44 + 3 x 8 + 16, computed), 25 % of the screen.
- **Empty and count.** A `role="status"` line states the number of devices shown ("31 appareils"). When no device matches, it says so and offers a reset button that clears the four parameters. Today an empty filter shows an empty page.

### D5. Photos are secondary, in a reserved box (Q7)

- The image sits in a 48 x 48 px box (56 px from `md`) with a neutral background, `object-contain`, `width` and `height` attributes equal to the box, `loading="lazy"` kept. The box exists before the image loads and stays if the image fails, so there is no blank card and no layout shift.
- `alt=""`: the name is in the same row, so a screen reader no longer reads it twice. The image is decorative here; the detail page keeps its own images.
- The photo is not the link target on its own: the row has one main link whose name is "state, device name"; the buy link is a separate 44 px target at the row end (an `a` cannot contain an `a`).
- Limit (shortcut): the site uses `images.unoptimized: true`, so a 48 px thumbnail still downloads the original file (256 px class for most). The download size of the 68 images was not measured. Update 2026-12-24 (owner decision): the 42 remote photos (40 distinct files) are now copied unchanged into `public/img/devices` (2.49 MB, largest 219 KB, none re-encoded); the origin of each is in `devicesdb/image-sources.json`. Still not thumbnails: a further size reduction stays open.

### D6. Accessibility rules (from #204 to #211, #229, #234, #236, #241)

- Heading outline: the page `h1` (visually hidden today), then four `h2` (the states), no `h3` in rows. The existing `<h2 className="sr-only">{t('all-devices')}</h2>` (`ListDevices.tsx:146`) is removed (task 3.1), otherwise the outline gets a fifth `h2`. This also removes the `ListDevices.tsx:37` `h3` that the heading work of #238 would have to migrate.
- Row link name: state word, device name, brand and type, in that order.
- Keyboard: Tab order equals visual order; toggles and chips are native buttons (Space and Enter); the focus ring is the `--focus-ring` of #234, at least 3:1.
- Contrast: text 4.5:1, icons and control borders 3:1, in light and dark mode, measured in the browser.
- Motion: no animation on the list; nothing to add for `prefers-reduced-motion`.
- Color is never the only carrier of the state (D3).

### D7. Translations (Q8)

`public/locales/de/devices.json` lacks `contributing` today (en and fr have it; the other 72 keys match). Task 1.2 adds it ("Gerät hinzufügen") before the parity test of 1.3, so the test passes on day one. New keys in the three language files, same key set in each (checked by that test): `list.group_count` (plural: one and other), `list.results` (plural), `list.empty`, `list.reset`, `filters.toggle`, `filters.active`, `filters.brands`, `filters.states`. Existing keys are reused: `states.*`, `status.descriptions.*`, `manufacturer`, `model`, `type_label`, `types.*`, `all-types`, `notice`, `contributing`, `buy`. Wording of the four states is not changed (Q8).

## Dependencies and conflicts

State read from GitHub on 2026-12-23. `latest` is at `0afbbc0`.

| PR | State | Files shared with this change | What to do |
| --- | --- | --- | --- |
| #243 OpenSpec init | merged | None | The base of this change (`openspec/config.yaml`, `.kiro/steering/openspec.md`) |
| #245 Sort devices | merged | `devicesdb/devices.json` is read, not changed | The list relies on the file order; rule `.kiro/steering/data-sort.md` applies if a later step edits the file |
| #237 Home first viewport | merged (spec only) | None (home page) | None |
| #238 Unify visual system | merged (spec only; code not started) | `ListDevices.tsx`: heading `:37`, `Button` `:144`, banner callout `:139` | Its task 3.2 says "after #216 or in the same PR": this change rewrites the file, so the `Button` and `Callout` migration of this file happens in step 3 and 4 here if `Button` and `Callout` exist by then, else #238 migrates it afterwards. The `h3` disappears here |
| #229 Touch targets (#207) | open, ready for review | `ListDevices.tsx` (inputs, select, buy link, contribute button) | Merge #229 first. This change then keeps its 44 px rule (`pointer-coarse:min-h-11`, #250) on every new control. If #229 is still open when step 3 starts, rebase on it and take this change's markup for the lines it touches |
| #241 Palette logic | open, ready for review | `state-color.css`, 49 non-slate classes in `app/[lng]/devices/**`, the banner at `ListDevices.tsx:139` | Its question 3 maps the four states to status tokens and says #216 decides the states and wording. Default: this change decides (D3: four states, icon and word, wording unchanged); #241 provides the colors. Whichever lands second rebases; the `SupportState` component is the only place that names a color |
| #240 Home reduce panels | open, ready for review | None (home and quick-start) | None |
| #246 Plugin modal black background | open, ready for review | None (plugins) | None |

Order that avoids conflicts: #229, then step 1 and 2 of `tasks.md` (no overlap with #241), then step 3 and 4. Open issues #233 (font) and #235 (hard-coded colors) touch fonts and colors, not the markup.

## Verification plan

Run on staging before step 1 (the "before" values) and after each step:

1. Count the devices fully visible in the first screen: at 390x844 and at 1280x800, `[...document.querySelectorAll('li a')]` rows with `getBoundingClientRect()` inside the viewport. Today: 0 and 0 (cards; 3 are complete at 800 px high, computed). Target: at least 4 rows at 390x844 (owner decision, 2026-12-24: the mobile row stacks state, name and brand, about 92 px) and at least 5 at 1280x800.
2. Lighthouse (CLI, mobile and desktop, `/fr/devices/`): CLS, LCP, total byte weight. No baseline exists yet; step 0 records it.
3. `getComputedStyle` of each state mark: text and icon contrast in light and dark mode.
4. Keyboard walk: Tab through toggles, chips, fields, 5 rows; screen reader order read once (NVDA or VoiceOver).
5. Grayscale screenshot at 390 and 1280 px (`filter: grayscale(1)`): each state is still readable from its icon and word.
6. URL compatibility: `?state=partially&type=trv`, `?manufacturer=moes`, `?model=trv`, and an unknown value still give a valid page.
7. fr, en and de at both sizes: the longest label ("Communautaire", "Unterstützt") does not wrap the toggles into 3 lines.

### D6. One markup, rows on mobile and tiles from md (owner feedback on #266)

Critique of the previous rows at 1280 px (written review, nothing rendered by Impeccable): the photo was a 56 px box at the far right of a row 970 px wide, so it moved with the width of the text and the buy link, and most of the row was empty; one column left the middle of the page empty. Decision: below 768 px keep a compact row (photo left, 72 px, text right, buy icon at the right edge); from 768 px a grid of tiles (2, 3, 4 then 5 columns) with the photo on top in a 4:3 box (205x153 at 1280 px), `object-contain`, then title, brand and type, and the buy link. The `li` and the link are subgrids over four rows, so photos, titles and buy links line up in a grid row and an unused row has no height (CSS subgrid: Chrome 117, Safari 16, Firefox 71; `package.json` has no `browserslist`, so Tailwind 4 defaults apply, Safari 16.4 and Chrome 111; Chrome 111 to 116 would stack the rows without alignment, accepted). The state is a round icon mark on the photo from `md` with the word `sr-only` after the name (the group heading already says it); the full badge stays below `md` and on the detail page. One markup works because CSS flex switches direction at `md`; no second DOM, no duplicate links. Rejected: a table (photos need width), photos hidden on mobile (the owner wants recognition), two markups (duplicate links, double tab stops).

Cost: a tile is 247 to 307 px high at 1280 px (the height of its grid row), so the first screen at 1280x800 shows one row of 4 tiles (measured), not the 5 rows promised for the thin rows. Below 768 px a row is 97 to 141 px, so 3 rows fit at 390x844 (measured) and the page is 8,418 px at 390x844 (classic scrollbar of 15 px present, clientWidth 375; 8,638 px under touch emulation, where the 44 px buy icon makes rows taller). Owner decisions 2026-12-24: keep 3 rows with the 72 px photo on mobile (decision 1) and keep 5 columns at 1920 px (decision 2, photo 259x194, page 6,187 px). History, first version only (head `c518b91`, superseded): 334 px tiles, a 205x128 photo and 7,402 px at 1280 px; the Impeccable critique (C1 to C3) led to this version. Five columns from 1536 px: tiles of 285 px at 1920 px (floor 220 px), page 6,187 px instead of 8,035 px with four, photo 259x194 instead of 334x251.

## Open Questions

Each has a default; the work does not wait for an answer, except where noted.

- **Q1. List or table?** Default A, a list of link rows (D1). Gates step 3. Alternatives: B (table), C (cards kept). Revised 2026-12-24 (owner feedback on #266, decided by the worker as delegated): rows below 768 px, image-first tiles in a grid from 768 px, one markup. See D6.
- **Q2. Group by state with headings, or one flat list with a state column?** Default: grouped (D2); the first thing a visitor reads is "Supporté 13". Gates step 3. Flat list: the state word on every row is then the only state cue.
- **Q3. Do the state toggles replace the state select?** Default: yes (D4). Gates step 4. Alternative: keep the select and add the counts to the group headings only.
- **Q4. Brand chips: which brands?** Default: brands with 3 devices or more, computed (6 today). Gates step 4. Alternatives: no chips (text field only), or all 36.
- **Q5. Moes and MOES.** Default: treat as one brand in code, no data change. Alternative: normalize the spelling in `devicesdb/devices.json` (then `npm run sort-devices` runs and the sort result goes in its own commit, per `.kiro/steering/data-sort.md`). Gates step 4.
- **Q6. Where does the "list is not exhaustive" notice go?** Default: below the list, with its button. Gates step 3 and the mobile first-screen target. Alternative: a one-line text above the list with a link "Add a device".
- **Q7. Photo size and mobile.** Decided by the owner 2026-12-24: keep 3 rows with the 72 px photo on the first mobile screen, and keep 5 columns at 1920 px (photo 259x194). Revised 2026-12-24: 72 px below `md`, from `md` a 4:3 slot as wide as the tile. Original default: 48 px (56 px from `md`), shown on mobile. Alternatives: 96 px, or hide photos below `md`. Gates step 3.
- **Q8. State wording and the count of states.** Default: no change of wording (fr "Communautaire", the issue quotes "Communauté"), four states. Shared with #241 question 3. Gates step 2.
- **Q9. The buy links (29 devices).** Revised 2026-12-24: kept; icon only below `md` (name kept for screen readers), icon and word under the tile from `md`. Default: keep them in the row, as a 44 px target. Alternative: move them to the detail page only. This changes affiliate visibility; the owner decides. Gates step 3.
- **Q10. Sort control?** Default: none (YAGNI); order is state, then name. Alternative: a "sort by brand" toggle later.
- **Q11. Mobile filter disclosure.** Default: state toggles visible, the rest behind a "Filters" button. Alternative: everything visible (about 216 px). Gates step 4 and the first-screen target.
- **Q12. Row repeats the state word under a state heading.** Revised 2026-12-24 (Impeccable C2): below `md` the badge stays; from `md` the tile shows a round icon mark (colour and shape, so not colour alone) and keeps the word `sr-only` after the name, because the heading says it and the badge cost 36 px in 68 tiles. Original default: keep the badge. Gates step 3.

## Risks

- Update 2026-12-24: the arithmetic below was for thin rows. Measured on this branch (`next dev`, Kiro headless browser): 390x844 shows 3 rows (first row at y 454, rows 97 to 141 px), page 8,418 px at 390x844 (classic scrollbar of 15 px present, clientWidth 375; 8,638 px under touch emulation, where the 44 px buy icon makes rows taller); 1280x800 shows 4 tiles (first at y 441, 307 px high, photo 205x153, 18 grid rows aligned), page 6,495 px; 1390 px: tiles 258x328, page 6,842 px; 1920x1080 shows 5 tiles of 285x324 (photo 259x194, 15 grid rows aligned), page 6,187 px. Dark mode measured with `getComputedStyle` (see the spec, contrast scenario); the state mark has a `slate-900` backing from md in dark mode. Touch emulation measured at 390 px (44 px targets). Not measured: en and de, production build, Lighthouse of the page.

- Remote photos can disappear: solved by the owner decision of 2026-12-24 (the 42 remote photos are copied into `public/img/devices`; `devicesdb/image-sources.json` keeps their origin). Remaining risk: the rights of the vendor and shop photos (Domadoo, Sonoff, Robot-Advance, Squarespace CDN) are not verified; the PR body says so.
- The first-screen counts for the new layout are computed, not measured; step 3 measures them. Mobile (390x844): the list starts near y 450 (149 px of shell, 2 x 2 toggles, the filter button, the count line and the first heading), and (844 - 450) / 64 = 6.2, so about 6 rows if a row were 64 px. That 64 px is too low for the mobile layout: the row stacks the state badge (about 28 px), a 4 px gap, the name (24), the brand line (20) and 16 px of padding, about 92 px (estimate, not rendered), which gives (844 - 450) / 92 = 4.3, so about 4 rows. The mobile target is 4 rows (owner decision, 2026-12-24); putting the state beside the name (a row of about 64 px) would give about 6 and was not chosen. Not measured. Desktop (1280x800), where rows are 56 px: the shell ends at y 205 (where the notice starts today). Above the first row: filter row 58, state toggles 44, brand chips 44, 3 gaps of 8 = 24, count line 24, `h2` 32, description 24, gap 8. Sum: 205 + 58 + 44 + 44 + 24 + 24 + 32 + 24 + 8 = 463. (800 - 463) / 56 = 6.0, but 6 rows end at 463 + 336 = 799, a 1 px margin on estimated heights, so the target is 5 rows (57 px margin). 8 rows would need the first row at y 352 or less, that is 147 px above it for 146 px of controls alone: not reachable with this layout. Alternative not taken: all controls in one row (about 58 px), which would give about 8 rows; it does not fit 4 fields, 4 toggles and 6 chips in 1280 px (unverified), so it is not the default.
- The client-side filter rewrite touches the code that keeps URLs shareable. Mitigation: `parseFilters` and `serializeFilters` are not changed, and verification step 6 checks old links.
- Impeccable: `.kiro/steering/design-review.md` applies to every implementation PR (`critique`, `audit`, pinned `detect`, both run with a real browser on this branch, see the PR body; section "Impeccable review" in the body). The pull request that implements steps 2 to 5 changes `.tsx` files, so its body carries that section.
