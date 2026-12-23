# Proposal

## Why

No section of the home page reads as the main message. On `/fr/` the page stacks three tinted, bordered panels (heating-type chooser, VTherm Dashboard, closing call to action) and, between and after them, 17 more bordered or filled boxes: six feature cards, two tool tiles, the press cards of the page language (3 in `fr`) and the four heating-type cards inside the first panel. Measured on staging, with the press section on: 8 `h2` and 18 content boxes in `fr` (16 in `en` and `de`) on one page, 4,566 px tall at 1280x800 and 8,584 px tall at 390x844, of which the feature section (heading, description, six cards, comparison link) alone takes 994 px and 2,416 px. Production hides the press section (`FEATURE_PRESS_REFERENCES=false`), so it has 7 `h2` and 15 content boxes on the same code; the numbers in `design.md` say which baseline they use. The VTherm Dashboard block is repeated: the home page has its own shorter version (`home.dashboard.*`), and `/quick-start/` and the four tutorials share a longer one. The home page also offers three calls to start or install (HACS badge, closing "Quick start" and "Installation" buttons; "Quick start" leads to the heating tutorials, not to the install guide), next to the "Easy Installation" text with its configuration guide link.

Source: issue #215 (P2, Impeccable design critique). The issue asks for one boxed element on the home page (the heating-type chooser, called "the quiz") and a lighter rest of the page. Measurements and the code reading are in `design.md`.

## What Changes

- Keep exactly one boxed element on the home page: the heating-type chooser. Its four tiles lose their own box so that no card sits inside a card.
- Remove the box of the VTherm Dashboard section (text and screenshot stay).
- Replace the six bordered feature cards by three plain text rows, each keeping the links of the two features it groups.
- Merge "Why use Versatile Thermostat?" and "Easy Installation" into one column, and keep the installation guide link there.
- Remove the closing call-to-action panel from the home page (the `CtaSection` component stays for the pages that use it elsewhere).
- Turn the two tool tiles and the press cards into plain rows.
- On `/quick-start/`, replace the repeated Dashboard block by one link line. The install steps stay on the four tutorials.
- Keep every string and link in `en`, `fr` and `de`, except the closing-call-to-action strings and the six `learn-more` links, which the owner decides on (see Open Questions in `design.md`).
- **No code in this change.** This change is the specification. Implementation follows in the PR-sized steps of `tasks.md`, after the owner answers the open questions.

## Capabilities

### New Capabilities

- `home-page-structure`: how many boxed elements the home page has, the order of its sections, its heading order, a height budget at 1280x800 and 390x844, and what must stay reachable in `en`, `fr` and `de`.
- `quick-start-index`: what the `/quick-start/` index shows before and after the heating-type choice, and that the Dashboard block is a link there, not a copy.

### Modified Capabilities

None. The repository has no `openspec/specs/` yet, so there is no existing capability to modify.

## Impact

- Code: `app/[lng]/page.tsx` (all sections below the hero), `components/HeatingTypeCard.tsx` (a flat variant for the home page), `components/PressReferenceCard.tsx`, `app/[lng]/quick-start/page.tsx`. `components/quickstart/DashboardSection.tsx` and `components/ui/CtaSection.tsx` are kept as they are.
- Content: `public/locales/{en,fr,de}/home.json` (three rows replace six cards, a few keys leave), and maybe `quickstart.json` (none expected: the link line reuses `common.dashboard.more`).
- Tests: a locale key-parity test and a small text scan, both in Vitest. No new dependency.
- Overlap with other work: issues #212, #213, #214, #233, #235, spec PRs #237, #238 and #241, and PR #229 (no shared file). #243 and #245 are merged and have no overlap. Details in `design.md`, section "Dependencies and conflicts".
- Not affected: `devicesdb`, `pluginsdb`, documentation rendering, the four tutorial pages, the search index, `llms.txt` files.
