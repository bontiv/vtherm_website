# Proposal

## Why

The devices page answers "will my device work?" with a 28 px pill pinned to the bottom-left corner of a 256 px photo. A visitor sees photos first and has to find the pill on each card. Source: issue #216 (P3, Impeccable design critique). Measurements are in `design.md`.

- `/fr/devices/` shows 68 cards of 256 px width and 337 to 365 px height. At 390x844 the first card starts 703 px down (the 364 px "list is not exhaustive" notice sits above it) and no card is fully visible in the first screen. At 1280 px width the cards form a 3-column grid; the first card starts 369 px down. The page is 23,731 px high on mobile and 8,649 px on desktop.
- The state is shown only as a pill with a colored tint. The word is on the pill, but the pill is the last element of the card in reading order (title, photo alt text, state).
- The 68 devices are not evenly spread: 13 supported, 20 community, 31 partially, 4 unsupported. 33 of 68 (48.5 %) work; 31 (45.6 %) work with limits. The page does not group or count them, so a visitor cannot see these numbers.
- All 68 images are lazy-loaded. 42 of them were remote (5 hosts, zigbee2mqtt.io for most); they are now copied into `public/img/devices` (owner decision 2026-12-24). While an image loads, the card shows a white area. The `<img>` has `width` and `height` 256, so the box is reserved today; the blank look is a visual problem, not a layout shift (to be confirmed with the Lighthouse CLS measure in `tasks.md`).
- The issue says the filters are "two free-text fields". `latest` has four fields: manufacturer and model (free text), support state and device type (selects). The state filter already exists and is stored in the URL (`?state=`); it is a drop-down, not the entry point of the page.

Issue: #216. This change is the specification. No code is written here.

## What Changes

- Replace the card grid by a list of rows grouped under four headings in the data order (supported, community, partially, unsupported). Each heading shows the state word, an icon, the device count and the one-line description that the site already has (`status.descriptions.*`).
- Each row starts with the state (icon and word, never color alone), then the device name, the brand and the type. The photo becomes a 48 px thumbnail in a reserved box, at the row end, with an empty `alt` (the name is next to it).
- Replace the state drop-down by four toggle buttons that show the counts (same `?state=` URL parameter). Add brand chips for the brands with 3 devices or more (6 chips today), same `?manufacturer=` parameter. Keep the free-text brand and model fields and the type select.
- Move the notice about missing devices below the list, with its "Add a device" button.
- Add an empty-result message with a reset button and a polite result count.
- Share one `SupportState` component between the list and the device detail page, so the label, the icon and the colors exist once.
- Add tests: `devices.json` order follows the data-sort rule, and the three language files have the same keys.
- Choices that belong to the owner (list or table, grouping, chips threshold, notice placement, buy link, mobile filters) are Open Questions in `design.md` with a default; the spec does not fix them.
- **No code in this change.** Implementation follows in the PR-sized steps of `tasks.md`. The last implementation PR closes the issue by its own body; this spec PR only refers to it.

## Capabilities

### New Capabilities

- `devices-list`: what the devices page shows first (the support state), how the devices are grouped and ordered, the filters, the photo box, the accessibility rules of the list, and the translations.

### Modified Capabilities

None. `openspec/specs/` is empty, so there is no existing capability to modify.

## Impact

- Code: `app/[lng]/devices/ListDevices.tsx` (rewritten), `app/[lng]/devices/state-color.css` (kept or replaced by tokens), one new component for the state (for example `components/devices/SupportState.tsx`), `app/[lng]/devices/[slug]/page.tsx` (uses the new component, lines 102 to 107).
- Content: `public/locales/{en,fr,de}/devices.json` (new keys, three languages).
- Tests: new `tests/devices/*.test.ts` (vitest, node environment, like `tests/llms`).
- Data: `devicesdb/devices.json` is NOT changed. If a later step changes it, `npm run sort-devices` runs first (rule `.kiro/steering/data-sort.md`).
- Overlap (read from GitHub on 2026-12-23, `latest` at `0afbbc0`): #229 (touch targets, open, ready for review, edits `ListDevices.tsx`: high), #238 (merged; its tasks 2.3, 3.2 and 4.2 touch `ListDevices.tsx`), #241 (palette, open, ready for review; maps the four states to status tokens), #237 (merged, home only), #240 (open, ready for review, home only; no shared file). #243 (OpenSpec init) and #245 (devices sort) are merged. Details in `design.md`, section "Dependencies and conflicts".
- Not affected: `devicesdb`, home page, documentation rendering, the device detail content, `llms.txt` (it already groups by state), the search index.
