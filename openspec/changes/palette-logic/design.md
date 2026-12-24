# Design

Issue: #214 "Give the color palette a logic and fix the dark-mode header" (P2). This is a specification only. No code is written by this change.

## Context

### How color is set up today

Source: `origin/latest` at 396bdfd (2026-12-23). Next.js static export, Tailwind v4. Dark mode is switched only by the `prefers-color-scheme` media query (Tailwind v4 default `dark` variant; there is no `@custom-variant`, no `.dark` class and no theme switch).

`app/globals.css`, `@theme` and the dark block:

| Token | Light | Dark | Notes |
|---|---|---|---|
| `--color-vtherm-primary` | `#800000` | same | maroon, not in the logo |
| `--color-vtherm-secondary` | `#B9471E` | `#E67249` | rust orange, redder than the logo orange |
| `--color-vtherm-tertiary` | `#306BE5` | same | royal blue, close to the logo blue |
| `--color-vtherm-quaternary` | `#3EB0F2` | same | sky blue, close to the logo top blue |
| `--color-vtherm-light` | `#E7EFF9` | same | blue tint |
| `--color-vtherm-dark` | `#121214` | same | near black |
| `--color-primary` | `var(--color-vtherm-tertiary)` | `var(--color-vtherm-primary)` (`#800000`) | swapped in dark |
| `--color-secondary` | `var(--color-vtherm-secondary)` | `var(--color-sky-500)` | swapped in dark |
| `--color-background` / `--color-foreground` | white / slate-800 | `#0d1117` / `#f0f6fc` | |
| `--focus-ring` (PR #234) | `#306BE5` | `#3EB0F2` | surfaces below 3:1 override it, e.g. header `[--focus-ring:var(--color-vtherm-dark)]` |

The `h1` rule is maroon (`vtherm-primary`) in light and rust (`vtherm-secondary`) in dark. `h2` is rust. `h3` is blue. Links in `.main-content` are blue and turn maroon on hover.

### The cause of the dark red header (differs from the issue text)

The issue says the red comes from the swap of `--color-primary` and `--color-secondary`. That swap has almost no effect: `--color-secondary` has no user outside its own definition, and `--color-primary` is read in six lines, all in `app/[lng]/plugins/table.tsx` (l.218, 316, 331, 341, 402, 434).

The header is red because of a class on the element. `components/layout/Header.tsx` l.45:

```
bg-vtherm-quaternary text-vtherm-dark dark:bg-vtherm-primary dark:text-slate-50 ... dark:border-vtherm-secondary/60
```

`dark:bg-vtherm-primary` is `#800000`. The language button, its list and its option states use `dark:bg-vtherm-primary/60` and `dark:...vtherm-secondary` too (5 lines of `Header.tsx` match `dark:...vtherm-(primary|secondary)`). Fixing the `--color-primary` swap alone would not change the header. The fix is in the classes (and in the token set, so the class cannot come back).

A real side effect of the swap, measured: the two "reset filters" buttons of the plugins page (`table.tsx` l.316 and l.341, `text-(--color-primary)`, no dark override) are `#800000` text on the dark page `#0d1117`: 1.73:1.

Measured on staging on 2026-12-23 (1280x800, dark appearance set in the browser, `/en/`, by screenshot): the header is solid dark red, the sidebar is dark blue (`sky-950`), the page is near black, the heating panel title is orange and its border is blue, and the "coffee" button is yellow. The light-mode colors in this section (header sky blue, footer blue-400, sidebar charcoal) are read from the code, not from a light-mode screenshot.

### Counts (re-counted, with the method)

Scope `app`, `components`, `lib` (`.ts`, `.tsx`, `.css`), at 396bdfd. The numbers in the issue (832, 123, 135) were counted with another pattern; these are the ones this spec uses and later steps must re-run with the same commands.

| Measure | Command (run from the repository root) | Count |
|---|---|---|
| Palette classes | `git grep -ohE "\b(slate\|gray\|zinc\|neutral\|stone\|red\|orange\|amber\|yellow\|lime\|green\|emerald\|teal\|cyan\|sky\|blue\|indigo\|violet\|purple\|fuchsia\|pink\|rose)-(50\|100\|200\|300\|400\|500\|600\|700\|800\|900\|950)\b" -- app components lib \| wc -l` | **787** on 342 lines in 50 files |
| of which `slate` | same, family `slate` only | 441 (100 outside the debugger) |
| of which not `slate` | same, the other families | **346** |
| Hex literals | `git grep -I -ohE "#([0-9a-fA-F]{8}\|[0-9a-fA-F]{6}\|[0-9a-fA-F]{3})\b" -- app components lib \| wc -l` | **134** on 83 lines; 13 in `app/globals.css` (token definitions), **121** elsewhere, 3 lines are comments. `-I` skips binary files: without it `git grep -o` also prints `Binary file app/icon1.png matches` and the count is 135 (122 elsewhere) |
| `rgb()`, `hsl()`, `oklch()` | `git grep -ohE "(^\|[^a-z])(rgba?\|hsla?\|oklch)\(" -- app components lib \| wc -l` | 14 (none in `app/globals.css`; the pattern has no `\b` because `\b` misses `_rgba(` inside a Tailwind class) |
| `vtherm-*` utility uses | `git grep -ohE "vtherm-(primary\|secondary\|tertiary\|quaternary\|light\|dark)" -- app components lib ':!app/globals.css' \| wc -l` | **139** outside `globals.css` (165 with it; with it, per token: primary 23, secondary 38, tertiary 38, quaternary 21, light 27, dark 18) |
| `white` and `black` classes | `git grep -ohE "\b(bg\|text\|border\|ring\|fill\|stroke\|from\|to\|via)-(white\|black)\b" -- app components lib \| wc -l` | 94 |
| `dark:` palette classes | `git grep -ohE "dark:[a-z-]*-?(<families>)-[0-9]+" -- app components lib \| wc -l` | 263, in 39 files with a `dark:` variant |

Palette families used (non-exhaustive, from the same pattern): slate 441, blue 127, amber 45, cyan 38, orange 31, sky 23, gray 19, red 19, green 12, zinc 7, neutral 6, yellow 4, and ten families with 1 or 2 uses (fuchsia, teal, indigo, emerald, pink, lime, violet, stone).

By file group (palette = all families; non-slate = the rest; hex = literals, including 13 in `globals.css`):

| Group | Palette | Non-slate | Hex | `vtherm-*` uses |
|---|---|---|---|---|
| `app/[lng]/debugger/**` (log analyzer, charts) | 476 | 135 | 36 | 0 |
| `app/[lng]/plugins/**` | 94 | 11 | 0 | 0 |
| `app/[lng]/devices/**` | 58 | 49 | 0 | 8 |
| `app/[lng]/quick-start/**` | 36 | 36 | 0 | 8 |
| `components/layout/*` (Header, Sidebar, Footer, LanguageLinks) | 30 | 25 | 16 | 20 |
| `components/quickstart/*` | 18 | 18 | 0 | 5 |
| `components/NotFoundContent`, `PressReferenceCard`, `HacsDownloadAlert`, `HeatingTypeCard` | 17 | 17 | 5 | 35 |
| `app/[lng]/page.tsx` (home) | 14 | 14 | 12 | 22 |
| `components/ui/*` | 12 | 12 | 20 | 21 |
| `components/versus/*`, `app/[lng]/versus/**` | 13 | 13 | 0 | 18 |
| `components/navigation/*` | 6 | 6 | 5 (all in one comment) | 2 |
| `components/search/*` (incl. `pagefind.css`) | 4 | 2 | 10 | 0 |
| `app/(nolang)/**` (stats) | 4 | 4 | 5 | 0 |
| `app/globals.css` | 5 | 4 | 13 | 26 |
| `lib/*` (`plugindb.ts` plugin and certification colors) | 0 | 0 | 11 | 0 |
| `components/CoffeeWidget.tsx` (Buy Me a Coffee `data-color`) | 0 | 0 | 1 | 0 |
| Total | 787 | 346 | 134 | 165 (139 without `globals.css`) |

Findings:

- 60% of the palette classes (476 of 787) and 39% of the non-slate ones (135 of 346) are in the log analyzer (`app/[lng]/debugger/**`), an Operate-mode tool with chart colors. It is the largest block and the least visible one.
- `slate` is 56% of all palette classes. It is already a cool blue-gray (hue about 215 degrees, like the logo blue), so it can stay as the neutral scale. The inconsistent part is the 346 uses of other families.
- Hex literals outside tokens repeat a few values: `#a1a1aa` 13, `#7cfc00` 11 (6 of them in a comment and a hover), `#3a3a3a` 10, `#52525b` 8, `#71717a` 6. Several equal a token value written as hex (`#306be5` 3, `#e67249` 2, `#3eb0f2` 1, outside `app/globals.css`).
- `#7CFC00` (lawn green) appears as a hover color in `components/layout/Footer.tsx` (4 occurrences), `components/layout/LanguageLinks.tsx:27` (1, the footer language links), a commented line in `components/navigation/NavAccordion.tsx` and `components/ui/Button.tsx` (`outline` variant, no caller). On the blue-400 footer it is 1.91:1.
- Dead or unused: the `outline` button variant, `Input.tsx` (not used), `Construction.tsx` (imported nowhere, per #233).

### Colors seen in the interface today (measured examples)

| Where | Color | Role it plays | Problem |
|---|---|---|---|
| Header, light | `#3EB0F2` (`vtherm-quaternary`) + `#121214` | chrome | fine (7.75:1) |
| Header, dark | `#800000` + `#F8FAFC` | chrome | red, reads as an error; 10.47:1 text but 1.73:1 against the page |
| Footer, light | `blue-400` `#60A5FA` | chrome | a third blue |
| Sidebar | `vtherm-dark/90` charcoal (light), `sky-950` (dark) | chrome | unrelated to the header in light mode |
| h1 | `#800000` (light), `#E67249` (dark) | heading | maroon is not a brand color |
| h2 | `#B9471E` | heading | orange headings, redder than the logo orange |
| h3 and links | `#306BE5` (light), `#3EB0F2` (dark) | link | `#306BE5` on `#E7EFF9` is 4.15:1 (below 4.5:1) |
| Header link hover | `orange-200` `#FED7AA` on `#3EB0F2` | hover | 1.78:1 |
| Footer link hover | `#7CFC00` on `#60A5FA` | hover | 1.91:1 |
| Plugins orange (type color) | `#F97316` / `orange-500` | accent | 2.80:1 on white |
| Callouts | `amber-50` panel, `blue-50 dark:sky-950` panel, blue-to-sky gradient | status and decoration | the same blue means "info", "brand" and "decoration" |
| Coffee button | `#FFDD00` (third-party script, `data-color`) | support | yellow, 1.35:1 against white |
| Plugin type colors (`lib/plugindb.ts`) | `#306BE5`, `#E67249`, `#0EA5E9`, `#9F7EEA` | categories | violet `#9F7EEA` is in no other place |

### The logo

Read from `public/logo.webp` (820x820, transparent) with a script (Pillow, opaque pixels sampled along the two halves and the word mark). The logo is a circle split in two halves with a thermometer: a blue half and an orange half, plus the word mark "V" in orange and "herm" in blue.

| Part | Top | Middle | Bottom |
|---|---|---|---|
| Blue half (cold) | `#4BBFF8` | `#368BEC` | `#3055E1` |
| Orange half (heat) | `#FF9918` | `#FF7C14` | `#FD5314` |
| Word mark | "V" `#FF7313` | "herm" `#3489E5` | |

Hues: blue 202 to 220 degrees, orange 16 to 34 degrees. The existing tokens `#3EB0F2` and `#306BE5` already sit on the logo blue gradient. The orange tokens (`#B9471E`, hue 16; `#E67249`, hue 16) are redder and duller than the logo orange. The maroon `#800000` (hue 0) is in neither half.

### Product and design references

- `PRODUCT.md` (several statements are tagged "assumed: to confirm"): users evaluate, set up and troubleshoot Home Assistant integrations; principle 2 "be accurate and factual", principle 4 "easy to scan, copy from and return to"; accessibility working assumption WCAG 2.1 AA; "Visual identity is not recorded here" (brand section). The color logic below is therefore a proposal for the owner to confirm, not a recorded decision.
- Impeccable references in `.kiro/skills/impeccable/reference/`: `colorize.md` ("Build roles, not a bag of swatches": canvas and elevated surfaces, primary and secondary text, action, focus and selection, borders, success, warning, error and information, data categories; preserve confirmed brand colors; in Operate and Read modes color encodes action, selection, status and wayfinding, and rarity gives an accent its force; "use the project's existing color space" for an existing palette) and `new-work.md` (color strategies: Restrained is neutrals tinted from the brand plus one accent, common on screens people operate or read). Applied here: a Restrained strategy (slate neutrals, blue chrome, one orange accent for heat), roles listed as in `colorize.md`, hex values kept because the project defines its tokens in hex (a move to OKLCH is not proposed). The site is mostly Read and Operate mode (docs, devices, plugins, debugger); the home page and call-to-action blocks are the Persuade surfaces (same reading as #212).
- PR #234 (merged): `--focus-ring` token, selection colors, rename `--color-forground` to `--color-foreground`. This change builds on it and keeps its ratios.

## Goals / Non-Goals

**Goals**

- One color per job: blue for chrome and links, blue for the action; orange for heat, four status colors, slate neutrals. Each role has a token, a light value, a dark value and a measured contrast.
- A palette taken from the logo, so the logo does not look unrelated to the site.
- A dark-mode header that stays in the blue family of the light header.
- Every pair of text and background reaches WCAG 2.1 AA in both modes, with the ratio written down and tested.
- A migration in small steps that never leaves the site half-themed, and a CI guard that stops new off-token colors.

**Non-Goals**

- No rebrand: the logo does not change. The brand colors are derived from it, not redesigned.
- No manual dark/light switch and no change to how dark mode is chosen (`prefers-color-scheme` stays).
- No change to typography, spacing, component shapes or copy (issues #212, #213, #215, #233). This change only changes color values and the class names that carry them.
- No new dependency (no color library, no design-token tool).
- No change to third-party content: the Buy Me a Coffee widget's own look, shields.io images, the Home Assistant "open repository" badge image, and the documentation markdown rendered from the integration repository (open question 9).
- No new chart library or chart redesign. Chart series colors are moved to one file, not redesigned.

## Proposed palette

All values are proposals derived from the logo. Final brand values are the owner's decision (open question 1). Ratios are WCAG 2.1 relative-luminance contrast, computed with a script from the hex values (the script is described in `tasks.md` step 1 and becomes the Vitest test).

### Brand scales

| Token | Value | Source |
|---|---|---|
| `chrome-50` | `#F3F7FC` | new, lightest tint |
| `chrome-100` | `#E7EFF9` | existing `vtherm-light` |
| `chrome-200` | `#CFDDF0` | new, borders on tints |
| `chrome-400` | `#3EB0F2` | existing `vtherm-quaternary`; logo blue top `#4BBFF8` |
| `chrome-600` | `#306BE5` | existing `vtherm-tertiary`; logo blue mid-bottom |
| `chrome-700` | `#2757C7` | new, link color on tints (hue 222) |
| `chrome-800` | `#17305C` | new, dark header (hue 218) |
| `chrome-900` | `#0F1E3D` | new, sidebar (hue 220) |
| `heat-400` | `#FF9918` | logo orange top |
| `heat-500` | `#FF7C14` | logo orange middle |
| `heat-600` | `#FD5314` | logo orange bottom |
| `heat-700` | `#AD4C0B` | new, orange text on light (hue 24) |
| `ink` | `#121214` | existing `vtherm-dark` |

Names `chrome-*` and `heat-*` are proposed so they do not collide with the Tailwind families `blue` and `orange`. The final names are an implementation detail, as long as #212 and this change use the same ones (see Dependencies).

### Roles and pairs, light mode

| Pair | Foreground | Background | Ratio | Needs |
|---|---|---|---|---|
| Body text | `#1E293B` (slate-800, `foreground`) | `#FFFFFF` | 14.63 | 4.5 |
| Body text on tint | `#1E293B` | `#F3F7FC` | 13.60 | 4.5 |
| Muted text | `#475569` (slate-600) | `#FFFFFF` | 7.58 | 4.5 |
| Muted text on tint | `#475569` | `#E7EFF9` | 6.54 | 4.5 |
| Link | `#2757C7` (chrome-700) | `#FFFFFF` | 6.41 | 4.5 |
| Link on tint | `#2757C7` | `#E7EFF9` | 5.53 | 4.5 |
| (today) link `#306BE5` on tint | `#306BE5` | `#E7EFF9` | 4.15 | fails |
| Orange text | `#AD4C0B` (heat-700) | `#FFFFFF` | 5.50 | 4.5 |
| Orange text on tint | `#AD4C0B` | `#E7EFF9` | 4.75 | 4.5 |
| Primary button (owner Q5, 2026-12-24) | `#FFFFFF` | `#306BE5` (chrome-600) | 4.82 | 4.5 |
| Primary button hover | `#FFFFFF` | `#2757C7` (chrome-700) | 6.41 | 4.5 |
| Primary button pressed | `#FFFFFF` | `#17305C` (chrome-800) | 13.01 | 4.5 |
| (replaced) ink on orange button | `#121214` | `#FF7C14` (heat-500) | 7.26 | 4.5 |
| (rejected) white text on orange | `#FFFFFF` | `#FF7C14` | 2.58 | fails |
| Header | `#121214` | `#3EB0F2` (chrome-400) | 7.75 | 4.5 |
| Sidebar text | `#E2E8F0` | `#0F1E3D` (chrome-900) | 13.38 | 4.5 |
| Sidebar muted text | `#A9B7CB` | `#0F1E3D` | 8.11 | 4.5 |
| Sidebar active item | `#3EB0F2` | `#0F1E3D` | 6.83 | 4.5 |
| Success | `#166534` | `#F0FDF4` | 6.81 | 4.5 |
| Warning | `#92400E` | `#FFFBEB` | 6.84 | 4.5 |
| Danger | `#B91C1C` | `#FEF2F2` | 5.91 | 4.5 |
| Info | `#1E40AF` | `#EFF6FF` | 8.01 | 4.5 |
| Focus ring (default) | `#306BE5` | `#FFFFFF` | 4.82 | 3 |
| Focus ring on header | `#121214` | `#3EB0F2` | 7.75 | 3 |
| Focus ring on sidebar | `#FFFFFF` | `#0F1E3D` | 16.49 | 3 |
| Focus ring on footer (footer uses the header tokens) | `#121214` | `#3EB0F2` | 7.75 | 3 |
| Focus ring on CTA block (default of question 13) | `#306BE5` | `#E7EFF9` | 4.15 | 3 |
| Focus ring on info banner | `#306BE5` | `#EFF6FF` | 4.43 | 3 |
| Secondary button on CTA block | `#2757C7` | `#E7EFF9` | 5.53 | 4.5 |
| Header bottom border against the page | `#17305C` (chrome-800) | `#FFFFFF` | 13.01 | 3 |
| Header bottom border against the header | `#17305C` | `#3EB0F2` | 5.39 | 3 |
| Sidebar against the page (no border needed) | `#0F1E3D` | `#FFFFFF` | 16.49 | 3 |
| Input border | `#6B7C95` | `#FFFFFF` | 4.25 | 3 |

### Roles and pairs, dark mode

Page background `#0D1117` and text `#F0F6FC` are kept (already in `app/globals.css`). The new dark surface for panels, cards and modals is `#131A26` (open question 10).

| Pair | Foreground | Background | Ratio | Needs |
|---|---|---|---|---|
| Body text | `#F0F6FC` | `#0D1117` | 17.39 | 4.5 |
| Body text on surface | `#F0F6FC` | `#131A26` | 16.03 | 4.5 |
| Muted text | `#9FB0C6` | `#0D1117` | 8.56 | 4.5 |
| Muted text on surface | `#9FB0C6` | `#131A26` | 7.89 | 4.5 |
| Link | `#3EB0F2` (chrome-400) | `#0D1117` | 7.84 | 4.5 |
| Link on surface | `#3EB0F2` | `#131A26` | 7.23 | 4.5 |
| Orange text | `#FF7C14` (heat-500) | `#0D1117` | 7.34 | 4.5 |
| Orange text on surface | `#FF7C14` | `#131A26` | 6.77 | 4.5 |
| Primary button | `#FFFFFF` | `#306BE5` | 4.82 | 4.5 (same as light; fill 3.93:1 on the page, 3.62:1 on `surface`) |
| Header, recommended option B | `#F0F6FC` | `#17305C` (chrome-800) | 11.96 | 4.5 |
| Header link or icon, option B | `#3EB0F2` | `#17305C` | 5.39 | 3 |
| Header border, option B | `#3EB0F2` | `#0D1117` | 7.84 | 3 |
| Header against page, option B (fill only) | `#17305C` | `#0D1117` | 1.45 | border needed |
| Sidebar | same as light (`#0F1E3D`) | | | |
| Success | `#86EFAC` | `#052E16` | 10.62 | 4.5 |
| Warning | `#FCD34D` | `#451A03` | 10.39 | 4.5 |
| Danger | `#FCA5A5` | `#450A0A` | 8.51 | 4.5 |
| Info | `#93C5FD` | `#172554` | 8.15 | 4.5 |
| Focus ring | `#3EB0F2` | `#0D1117` | 7.84 | 3 |
| Focus ring on header, option B | `#3EB0F2` | `#17305C` | 5.39 | 3 |
| Footer text, default of question 12 | `#F0F6FC` | `#17305C` | 11.96 | 4.5 |
| Focus ring on footer, default of question 12 | `#3EB0F2` | `#17305C` | 5.39 | 3 |
| Focus ring on sidebar | `#FFFFFF` | `#0F1E3D` | 16.49 | 3 |
| Focus ring on CTA block (default of question 13) | `#3EB0F2` | `#131A26` | 7.23 | 3 |
| Focus ring on info banner | `#3EB0F2` | `#172554` | 6.09 | 3 |
| Secondary button on CTA block | `#3EB0F2` | `#131A26` | 7.23 | 4.5 |
| Sidebar against the page (fill only) | `#0F1E3D` | `#0D1117` | 1.15 | border needed |
| Sidebar border against the page | `#306BE5` (chrome-600) | `#0D1117` | 3.93 | 3 |
| Sidebar border against the sidebar | `#306BE5` | `#0F1E3D` | 3.42 | 3 |
| (rejected) ink focus ring on the dark page | `#121214` | `#0D1117` | 1.01 | fails |
| (rejected) ink focus ring on the dark header or footer | `#121214` | `#17305C` | 1.44 | fails |
| (today) maroon on page | `#800000` | `#0D1117` | 1.73 | fails |
| (today) dark header text | `#F8FAFC` | `#800000` | 10.47 | passes, but red |

**Focus ring rule.** `app/globals.css` draws the ring as `outline: 2px solid var(--focus-ring)` with `outline-offset: 2px` (merged #234), so the ring sits on the surface behind the control, not on the control. Its contrast (3:1) is measured against that surface. The default is `--focus-ring: #306BE5` on the white page and `#3EB0F2` on the dark page, and a surface where the default is under 3:1 sets its own value. The earlier text "ink focus ring on the orange button, 7.26:1" measured ink against the button fill; that is not the pair the user sees (ink on the white page is 18.71:1, but ink on the dark page is 1.01:1). The primary button therefore keeps the default ring of the surface it stands on. The per-surface values are the ring rows of the two tables above: page (default), header, footer (ink on `chrome-400` in light, `chrome-400` on `#17305C` in dark), sidebar (white), CTA block and info banner (default, no override: the CTA gradient and the dark `vtherm-tertiary` banner are the reasons their overrides exist today), and the primary button (default of its surface). The footer today uses ink with no dark variant (`[--focus-ring:var(--color-vtherm-dark)]`): on the dark footer that is 1.44:1.

A button fill need not reach 3:1 against its surface when its label identifies it (the blue action fill is above 3:1 on white, so it needs no such exception; the rejected orange fill was 2.58:1 on white and 2.22:1 on `chrome-100`, with an ink label at 7.26:1) (WCAG 1.4.11 asks for 3:1 only for the parts a user needs to identify the control). It is recorded as a risk below.

The status values equal Tailwind green, amber, red and blue shades (800 on 50 in light; 300 on 950 in dark), so they are standard values, not new hues.

### Roles, in one table

| Role | Used for | Light | Dark | Tokens (proposed) |
|---|---|---|---|---|
| Neutral | page, text, panels, borders | white, slate-800, chrome-50, chrome-200 | `#0D1117`, `#F0F6FC`, `#131A26` | `background`, `foreground`, `foreground-muted`, `surface`, `border` (existing names kept where they exist) |
| Chrome (cool blue) | header, footer, sidebar, links, focus, selection | chrome-400, chrome-900, chrome-700 (links) | chrome-800 (header), chrome-900 (sidebar), chrome-400 (links) | `chrome-*`, `link`, `header`, `on-header`, `sidebar` |
| Action (brand blue, owner Q5 2026-12-24) | the primary button, its hover | chrome-600 + white | same | `action`, `on-action` |
| Heat (warm orange) | heating-related accents: heating-type icons, temperature or heat badges, one accent line per page | heat-700 text, heat-500 fill | heat-500 | `heat-*` |
| Status | success, warning, danger, info (state badges, callouts) | text and tint pairs above | pairs above | `success`, `success-bg`, ... (8 tokens) |
| Chart series | graph lines and bars (debugger, stats) | `CHART_COLORS_LIGHT`: 11 colors, each at least 3:1 on white | `CHART_COLORS_DARK`: 11 colors, each at least 3:1 on `#0D1117` | one file, `lib/chart-colors.ts` (ApexCharts needs hex, so these are not CSS tokens) |

Headings are `foreground` (neutral), as #212 proposes as its default (its open question O2). Orange and blue are not used for headings.

## The dark-mode header

### Options

| | A. Same sky blue as light | B. Deep blue of the same hue (recommended) | C. Neutral dark surface |
|---|---|---|---|
| Header fill, dark | `#3EB0F2` | `#17305C` (chrome-800) | `#131A26` |
| Text | `#121214`, 7.75 | `#F0F6FC`, 11.96 | `#F0F6FC`, 16.03 |
| Link or icon hover | ink + underline | `#3EB0F2`, 5.39 | `#3EB0F2`, 7.23 |
| Focus ring | `#121214` (as light) | `#3EB0F2`, 5.39 | `#3EB0F2`, 7.23 |
| Against the page `#0D1117` | 7.84, strong edge | 1.45, needs a 1 px chrome-400 border (7.84) | 1.08, needs a border |
| Reads as the light header | identical | same hue (218 vs 202 degrees), lower lightness | no, neutral |
| Glare in a dark room | high: a bright bar on a dark page | low | lowest |
| Brand | strongest | strong | weakest |
| Class changes | remove 5 `dark:` classes in Header | same, plus new `header` and `on-header` tokens | same |
| Risk | bar may be too bright next to the `sky-950` sidebar | two blues (header and sidebar) close in value: chrome-800 `#17305C` vs chrome-900 `#0F1E3D` | loses the "matches the light one" goal of the issue |

Recommendation: **B**. The issue asks that the dark header match the light one. A matches literally but is the brightest object on a dark page. B keeps the hue and drops the lightness, which is how the rest of the dark theme is built (the dark page is the light page's neutral with lower lightness). The header border (chrome-400, 1 px) gives the edge that the fill alone does not. The final choice is the owner's (open question 2).

Other shell changes in the same step: the footer uses the header tokens (no `blue-400`); the sidebar is chrome-900 in both modes (no charcoal and no `sky-950`); hover colors in header and footer are underline plus ink or foreground (no `orange-200`, no `#7CFC00`); the dark scrollbar uses chrome tokens (it is maroon today, `app/globals.css` `nav.vtherm-navigation`).

Borders that separate the chrome from the page (the fill alone is not enough):

| Edge | Fill against the page | Border | Border against the page / the fill |
|---|---|---|---|
| Header, light | 2.41 (`#3EB0F2` on white) | 1 px `chrome-800` bottom | 13.01 / 5.39 |
| Header, dark (option B) | 1.45 | 1 px `chrome-400` bottom | 7.84 / 5.39 |
| Footer, dark (default of question 12) | 1.45 | 1 px `chrome-400` top | 7.84 / 5.39 |
| Sidebar, light | 16.49 | none | |
| Sidebar, dark | 1.15 | 1 px `chrome-600` on the edge facing the page | 3.93 / 3.42 |

The dark footer color is open question 12. The header (`#17305C`) and the sidebar (`#0F1E3D`) differ by 1.27:1; the borders above and their position separate them.

### Other things the same step touches

- `components/layout/Header.tsx`: 18 non-slate palette classes, the 5 `dark:vtherm-*` lines, the language listbox colors.
- `components/layout/Sidebar.tsx`: 5 non-slate classes, 10 hex literals (`#3a3a3a` 6, `#71717a` 2, `#2b2b2b`, `#ffffff`).
- `components/layout/Footer.tsx`: 2 non-slate classes, 4 `#7CFC00` occurrences (link hovers), one `#3a3a3a` border (5 hex literals in the file).
- `components/layout/LanguageLinks.tsx`: 1 `#7CFC00` hover (line 27); it renders the footer language links.
- PR #229 (open, draft) edits these three files (touch targets). This step starts after #229 merges or is rebased on it.

## Options for the whole palette

| | 1. Minimum: fix the header and remove maroon only | 2. Roles on top of the existing scale, migrate by role (recommended) | 3. New design tokens from scratch, replace Tailwind palette entirely |
|---|---|---|---|
| What changes | Header classes, `#800000`, `--color-primary` aliases | Add role tokens, keep `slate` as the neutral scale, move the other 346 palette uses and 121 hex literals to roles | Add a full custom scale for every role, ban every Tailwind palette class including `slate` |
| Work | 1 small PR | 9 small PRs | about 10 PRs, 787 class edits |
| Fixes the dark header | yes | yes | yes |
| Gives color a logic | no (346 non-slate palette classes and 121 hex literals stay) | yes | yes |
| Guard against drift | none | test with a shrinking allowlist | test with an empty allowlist |
| Visible change | header only | header, footer, sidebar, buttons, callouts, accents | everything, including the debugger's neutrals |
| Risk | low | medium: touches many files, conflicts with #212 and #215 | high: churn on 441 `slate` classes, little visible gain |
| Reversibility | trivial | one PR per step | hard |

Recommendation: **2**. Option 1 could be extracted as the first deliverable if the owner wants the P2 bug closed quickly (step 2 of the migration is exactly option 1 plus the shell). Option 3 gives little: `slate` is already cool blue and is 56% of all palette uses.

## Decisions

1. **Roles as tokens, in `@theme`, with dark values in the existing `:root { @variant dark }` block.** The site already uses this pattern for `background` and `foreground`. Tailwind v4 generates utilities from `@theme` colors (`bg-header`, `text-on-header`), so components do not need `dark:` classes for role colors.
2. **`slate` stays as the neutral scale.** It is already cool blue and used 441 times. It is allowed in code as a neutral; the guard bans the other families.
3. **Heat orange is for heat accents, and `heat-700` is the text orange.** White on the logo orange fails (2.58:1), so the primary button is brand blue with white text (4.82:1; owner decision on Q5, 2026-12-24), not orange.
4. **Blue links, blue actions; orange for heat.** The link color is chrome-700 in light (5.53:1 on the tint) because the current `#306BE5` is 4.15:1 on `vtherm-light`.
5. **Headings are neutral.** Matches #212's default. The maroon h1 and the rust h2 go away; the orange appears as an accent, not as heading color.
6. **Old tokens stay as aliases until their last use is migrated, then are removed.** `vtherm-tertiary`, `vtherm-quaternary`, `vtherm-light`, `vtherm-dark` map to chrome tokens and ink; `vtherm-primary` (maroon) has no alias and is removed at once in step 2 where it is in the shell, and in step 3 elsewhere; `vtherm-secondary` maps to `heat-700` in light and `heat-500` in dark (its current dark value is `#E67249`, hue 16; the new one is closer to the logo).
7. **`--color-primary` and `--color-secondary` are removed.** Their 6 users in `app/[lng]/plugins/table.tsx` move to `link` or `chrome-600`. The names `primary` and `secondary` mean "button variant" in `Button.tsx` and "brand" in `@theme`, which is confusing.
8. **The guard is a Vitest file**, like the planned `tests/design/visual-system.test.ts` of #212 (`tests/` already holds Vitest tests for the debugger, llms and markdown). It reads files, so it needs no browser and no build. It has two parts: token contrast (reads `app/globals.css`) and the off-token scan with an allowlist that only shrinks.
9. **Chart colors are data, not brand.** ApexCharts takes hex strings, and `LogGraph.tsx` already picks its colors in JS from two sets (`LIGHT_COLORS`, `DARK_COLORS`, 11 colors each). Chart series colors therefore move to one file, `lib/chart-colors.ts`, as two exported index-aligned sets of 11 colors, one per mode, each color at least 3:1 against the chart background of its mode. The dark set already passes (5.06 to 11.77); five of the 11 light colors fail on white (`#FEB019` 1.84, `#00E396` 1.69, `#33b2df` 2.45, `#A5978B` 2.84, `#4ecdc4` 1.93) and are replaced by darker values (proposed in `tasks.md` 7.3). Series stay distinguishable by more than hue (name, legend, line style, already present in the debugger). Scope in open question 7.
10. **Spec stays at behavior level.** Class names are in this design and `tasks.md`, not in the spec requirements, except the header class check used as a regression test.

## Impacted files

| File or group | Change |
|---|---|
| `app/globals.css` | add chrome, heat, status, surface and role tokens (light and dark); remove `vtherm-primary`, `--color-primary`, `--color-secondary`; scrollbar and heading and link rules read role tokens |
| `components/layout/Header.tsx`, `Footer.tsx`, `Sidebar.tsx`, `LanguageLinks.tsx` | chrome tokens; remove `dark:vtherm-primary/secondary`, `blue-400`, `sky-950`, `#7CFC00`, `#3a3a3a`; hover = underline |
| `components/ui/Button.tsx`, `CtaSection.tsx`, `Input.tsx`, `SearchBar.tsx`, `Breadcrumbs.tsx`, `PageHeader.tsx` | action and chrome tokens; remove the 20 hex literals (`#3a3a3a`, `#7CFC00`, `#00D9FF`, `#71717a`, `#1f1f23`) (coordinate with #212, which rewrites `Button` and adds `Callout`) |
| `components/HeatingTypeCard.tsx`, `NotFoundContent.tsx`, `PressReferenceCard.tsx`, `HacsDownloadAlert.tsx` | heat and status tokens |
| `components/quickstart/*`, `app/[lng]/quick-start/**` | 54 non-slate classes: callouts become status/info, accents become heat |
| `components/versus/*`, `app/[lng]/versus/**` | 13 non-slate classes: strengths and weaknesses become status tokens |
| `app/[lng]/devices/**` | 49 non-slate classes: device support state badges (shared with #216) and filters |
| `app/[lng]/plugins/**`, `lib/plugindb.ts` | 11 non-slate classes, 11 hex literals: type and certification colors move to `CATEGORY_COLORS` in `lib/chart-colors.ts` or to tokens (open question 8); `--color-primary` users |
| `app/[lng]/page.tsx` | 14 non-slate classes, 12 hex literals (shared with #213, #215) |
| `components/search/pagefind.css`, `PagefindSearch.tsx` | 10 hex literals into the Pagefind CSS variables, from tokens |
| `components/navigation/NavAccordion.tsx` | non-slate classes; 5 hex literals in a comment are deleted |
| `app/(nolang)/stats/*` | 4 non-slate classes, 5 hex literals (chart colors) |
| `app/[lng]/debugger/**` | 135 non-slate classes, 36 hex literals; last step |
| `lib/chart-colors.ts` (new) | chart series colors |
| `tests/design/palette.test.ts` (new) | token contrast and off-token scan |
| `app/[lng]/docs/**` markdown css, `app/[lng]/devices/[slug]/markdown.css` | checked for hard-coded colors in the step that touches the page; not counted above beyond the `.css` already scanned |
| Not touched | `devicesdb`, `pluginsdb`, locales (no text change), routes, `public/` assets |

## Dependencies and conflicts

State on 2026-12-23, read from GitHub (`origin/latest` is 396bdfd; this branch is rebased on it).

Open pull requests (#243 and #245 are merged and listed below):

| PR | State | Files that matter here | Effect on this change |
|---|---|---|---|
| #229 Enlarge mobile touch targets | open, draft (read from GitHub on 2026-12-23, not merged) | `components/layout/{Footer,Header,LanguageLinks,Sidebar}.tsx`, `components/ui/Breadcrumbs.tsx`, `app/[lng]/devices/ListDevices.tsx`, `app/[lng]/plugins/table.tsx`, search | Same files as the shell step (step 2) and the plugins step. Step 2 starts after #229 merges or is rebased on it. |
| #237 Spec: home first viewport (#213) | merged (2026-12-23) | `openspec/changes/home-first-viewport/**` | No file conflict (this PR adds only `openspec/changes/palette-logic/`). Its design says it uses existing tokens only and adds none. |
| #238 Spec: unify the visual system (#212) | merged (2026-12-23) | `openspec/changes/unify-visual-system/**` | No file conflict. Its design says #214 owns color values and that it adds token names first. Token names are not reconciled: see below. |
| #240 Spec: reduce stacked panels on home (#215) | open, draft | `openspec/changes/home-reduce-panels/**` | No file conflict. It removes the home call-to-action block and decides how many tinted panels a page has, so it gates step 6 (home page) and the home blocks of step 5. The quick-start and versus CTA blocks stay (see #238 D4), so the CTA decision of question 13 still applies. |

Merged and relevant: #234 (`--focus-ring`, selection, `foreground`), #236 (placeholder contrast), #243 (OpenSpec initialized: `openspec/config.yaml`, `.kiro/steering/openspec.md`; this PR adds only `openspec/changes/palette-logic/`, no file overlap; `openspec validate palette-logic --strict` passes with that config) and #245 (devices sort, data and steering only, no overlap). All four are in this branch.

### Token names against #238

#238 task 1.1 adds "semantic tokens in `@theme` for heading color, callout tones (`info`, `warning`: background, border, text, icon) and button (`primary`, `secondary`)", and its design D3 names the callout tokens `--color-callout-info-*` and `--color-callout-warning-*`. This spec names the same roles differently and removes `--color-primary` and `--color-secondary`. Proposed mapping, to be agreed by both PRs; until then the naming is open for #238 and for this change, and the values never conflict (#238 changes no rendered color, this spec owns the values):

| #238 | This spec | Note |
|---|---|---|
| heading color = `--color-foreground` (exists since #234) | `foreground` | same name |
| callout `info` / `warning`: background, border, text, icon (`--color-callout-{info,warning}-{bg,border,text,icon}`, 8 tokens) | `info-bg`, `info`, `warning-bg`, `warning` (4 tokens, 2 of the 8 status tokens) | border and icon take the text token; if #238 needs a distinct border, add `info-border` and `warning-border` here |
| button `primary` (fill, label) | `action`, `on-action` (hover `chrome-700`, pressed `chrome-800`) | |
| button `secondary` (outline, label) | `link` (`chrome-700` light, `chrome-400` dark) for label and border | no `secondary` token here |
| gradient stop tokens (only if O3 keeps a gradient) | none | flat colors, the default of #238 O3 |
| existing `--color-primary`, `--color-secondary` | removed in step 3 | #238 adds no reader of them |

Open issues:

| Issue | Overlap | Resolution proposed |
|---|---|---|
| #212 Unify the visual system | Same tokens (`globals.css`), `Button.tsx`, callouts, headings. Its design takes "task 1: token names with current values", then #214 changes values. | Agree on one token naming before either starts. The names are **not reconciled yet** (mapping in "Token names against #238" above, still a proposal): both PRs mark the names open. Proposed: #212 task 1 adds tokens under the names of the mapping, still with today's values; #214 step 1 then fills in the logo-derived values. If #212 lands first, step 1 here is smaller. If this lands first, #212 uses the names defined here. Whoever lands second rebases. |
| #213 Home first viewport, #215 Reduce stacked tinted panels | `app/[lng]/page.tsx` (14 non-slate classes, 12 hex) and the panel colors | The home page color step (step 6) waits for #213 and #215 to land, so the same lines are not edited three times. |
| #216 Devices: lead with the support state | state badge colors (`supported`, `community`, `partially`, `unsupported`) | Those four states map to status tokens (success, info, warning, danger or neutral). #216 decides the states and wording; this change provides the colors. Open question 3. |
| #217 (closed), #234 (merged) design-system hygiene | `--focus-ring`, selection, `foreground` | Built on, not changed. The focus ring values in this spec equal #234's. |
| #233 Choose and load a brand font | `@theme` in `globals.css` (one `--font-sans` line) | No conflict in meaning. Possible textual merge conflict in `@theme`: keep the font line in a separate block. |
| #235 Replace hard-coded colors and 12 px text | Its first bullet is "120 hex colors ... move them to design tokens in a dedicated change; some values have no token yet" | Step 7 here is that work. The owner decides whether #235's color part is closed by #214 (recommended) or stays separate. 12 px text is not in this change. Open question 9. |
| #239 Plugin modal README black in dark | dark surface color | Fix with the `surface` token (open question 10). If #239 is fixed first with a one-off color, step 5 replaces it. |
| #204 to #211 accessibility | contrast | #210 (closed, placeholders and small text) and #234 are the base. This change keeps those ratios. |

Merge order: (1) #229 (the only open code PR; #234 and #236 are merged); (2) agree token names with #212 (mapping above); (3) steps 1 to 5 here; (4) step 6 after #213 and #215 are implemented (their specs are #237 and #240); (5) steps 7 and 8 last. #243 and #245 are merged and do not constrain the order.

## Risks / Trade-offs

- [Resolved 2026-12-24: the owner chose the blue fill with white text] [Dark text on orange buttons looks unusual] Most orange buttons use white text. → Dark text is required by the ratio (7.26:1 against 2.58:1 for white). Show a screenshot to the owner in step 4 before the other buttons move. Alternative: darker orange `#C2410C`-like fill with white text, less like the logo.
- [Warning amber and action orange are close in hue] Amber `#92400E`/`#FFFBEB` and heat `#FF7C14` can look alike in a callout next to a button. → Warnings always carry an icon and the word; orange is never used as a status color; check in screenshots. Open question 3 asks whether the warning color stays.
- [Header B and sidebar are both deep blue] `#17305C` and `#0F1E3D` differ little. → They are separated by the sidebar's border and by position; check at 1280 px dark. If it looks heavy, use `#163563` or option A/C.
- [Visible change on almost every page] Colors are the most visible layer. → 9 small PRs, one area each, screenshots before and after at two sizes and two modes, each step revertible alone.
- [Conflicts with #212, #215, #229] Same files and same lines. → Order above; each step rebases onto `latest` before the push; step 6 waits.
- [Token names differ from #238] #238 plans `primary`/`secondary` button and callout `info`/`warning` tokens; this spec uses `action`, `chrome-*`, `success`... → The mapping in "Token names against #238" is a proposal; both PRs keep the naming open until one lands or the owner decides.
- [Resolved 2026-12-24: the primary button is blue] The orange fill was under 3:1 against its surface (2.58:1 on white, 2.22:1 on `chrome-100`). The blue action fill avoids this.
- [No visual test in CI] The repo has Vitest only. → Contrast is tested from token values; the layout and the look are checked by screenshots in the PR body (scripted browser, same method as the #213 measurements). A Playwright suite is out of scope.
- [Debugger migration is large and low visibility] 476 palette classes, charts. → Last step, separate PR, can be cut from this change (open question 7).
- [Tailwind arbitrary classes hide colors from grep] Values written as `text-[#ffffff]` are counted as hex, values built from template strings may not be. → The guard test scans source text; template strings with color names are listed in the allowlist review.
- [The numbers will drift] Counts here are at 396bdfd. → Each step re-runs the commands above and quotes the numbers.
- [Not a legal or brand decision] Brand colors are a design decision. → The values are proposals from the logo, listed in open question 1.

## Migration Plan

Small steps, one pull request each, each leaves the site working and each ends with the counts and screenshots quoted in its body. Details and checks are in `tasks.md`.

1. Tokens and tests: add the role tokens with their values, aliases for old tokens, the contrast test, the off-token scan with the full current allowlist. No visible change.
2. Shell and dark header: Header, Footer, Sidebar, scrollbar. Removes `dark:vtherm-primary` and the red header. Closes the P2 bug.
3. Text roles and removal of maroon: headings, links, `--color-primary`/`--color-secondary` users, `vtherm-primary` everywhere.
4. Action role: `Button`, `CtaSection`, hover states (with #212's `Button`).
5. Status roles: callouts, badges, device states, versus strengths, `HacsDownloadAlert`, plugin modal surface (with #212's `Callout`, #216, #239).
6. Pages: quick-start, versus, devices, plugins, home (home after #213 and #215), 404.
7. Hex literals: `Sidebar`, `Button`, `pagefind.css`, `plugindb.ts`, stats, `lib/chart-colors.ts`.
8. Debugger (can be a separate issue).
9. Final measurement and removal of the allowlist and of the old aliases.

Rollback: each step is its own pull request and can be reverted alone. Reverting step 2 restores the red header; reverting step 1 removes the tokens only if no later step is merged.

## Open Questions for the owner

Each is a decision the author cannot make. Each has a default: if the owner does not answer, the step that needs the question uses the default and says so in its pull request. The specs state these defaults as defaults ("unless the owner answers Qn otherwise"), not as settled decisions.

Questions each step needs: step 1 Q1, Q10, Q11; step 2 Q2, Q4, Q12; step 3 Q6; step 4 Q5, Q13; step 5 Q3; step 6 none beyond steps 1 to 5; step 7 Q8, Q9, Q14; step 8 Q7.

1. **Final brand colors.** Do you accept the logo-derived values (blue `#3EB0F2` and `#306BE5`, orange `#FF7C14` with `#AD4C0B` for text), or do you have official brand hex values? Everything else is computed from these. Default: the logo-derived values.
2. **Dark header.** A (same sky blue as light), B (deep blue `#17305C`) or C (neutral dark `#131A26`)? Default: B. The 1 px `chrome-400` border exists for B and C only.
3. **Do status colors stay, and which?** Proposed: success, warning, danger, info (four), each with an icon or word. Alternatives: drop warning amber and use orange (heat) for it; or reduce to info and danger only. Do the device support states (`supported`, `community`, `partially`, `unsupported`) use them (with #216)? Default: four status colors; the four device states use them, each with its text label.
4. **Sidebar.** Navy chrome-900 in both modes, or keep the charcoal in light mode? Default: navy in both modes.
5. **Primary button color.** Orange fill with dark text ("warm orange for actions", as the issue says), blue fill with white text, or keep the blue-to-orange gradient? Same question as O3 of #212. Default: orange fill with dark text. **Answer (owner, 2026-12-24): blue fill (chrome-600) with white text**, after seeing the orange button rendered (R6 review).
6. **Headings.** Neutral `foreground` for all headings, or a brand accent for h1 only? O2 of #212. Default: neutral.
7. **Debugger scope.** Include the log analyzer (476 palette classes, 36 hex) as step 8 of this change, or leave it to a separate issue, keeping the guard allowlist for `app/[lng]/debugger/**` until then? Default: include it as step 8, the last pull request.
8. **Plugin type and certification colors** (`lib/plugindb.ts`, 4 type colors, 3 certification colors). Keep four categorical hues (the violet `#9F7EEA` appears nowhere else), or reduce them to brand colors plus neutrals with an icon per type? Default: keep the categorical hues, exported from `lib/chart-colors.ts` as `CATEGORY_COLORS`, each at least 3:1 in both modes (the violet may need a darker value).
9. **Scope edges**, three separate questions:
   - **9a.** Is #235's hex-color work closed by this change? Default: yes, step 7 is that work; #235 keeps only the 12 px text.
   - **9b.** Should the Buy Me a Coffee button (third-party script, `data-color="#FFDD00"` in `CoffeeWidget.tsx`) take a brand color, or stay yellow? Default: stays yellow, as the one named exception in the guard test (not in the shrinking allowlist).
   - **9c.** Should the markdown rendered from the integration repository (documentation pages) be restyled to the new tokens? Default: not in this change; a later issue.
10. **Dark surface.** Introduce `#131A26` for dark panels, cards and modals (also addresses #239), or keep the current mix of `slate-800`, `slate-900` and `sky-950`? Default: introduce `#131A26` as the `surface` token. Step 1 needs this answer because `surface` is one of its tokens.
11. **`PRODUCT.md`.** It records no visual identity. Should the roles and values you confirm be written into it as the brand colors? Default: yes, in step 9 (task 9.5).
12. **Footer color in dark mode.** Today the footer is `blue-400` in both modes. Default: the dark `header` token (`#17305C` under B) with a 1 px `chrome-400` top border, text 11.96:1, focus ring `#3EB0F2` 5.39:1. Alternatives: `surface` `#131A26` (text 16.03:1, needs a border: 1.08:1 against the page), or the sidebar `chrome-900` (1.15:1 against the page).
13. **Call-to-action block: background, and the button on it.** `CtaSection` is a blue gradient (`blue-300` to `sky-200`; `#306BE5` to `#3EB0F2` at 80% in dark) today, and its buttons fail AA there (#238 D2). Default: a flat `chrome-100` background in light and `surface` (`#131A26`) in dark; primary button `action` blue with white text (4.82:1); secondary button a chrome outline and label (`chrome-700` 5.53:1 in light, `chrome-400` 7.23:1 in dark); default focus ring (4.15:1 and 7.23:1). Alternatives: keep a gradient made of chrome tokens (each end must be measured), or a flat `chrome-800` block with light text in both modes.
14. **Functional color notations** (`rgb()`, `rgba()`, `hsl()`, `oklch()`). The issue asks to remove hex literals; 14 lines outside `app/globals.css` use a functional notation (8 `bgColor: 'rgba(...)'` tints in `lib/plugindb.ts`, 1 in `app/[lng]/plugins/modal.tsx`, 2 in `app/[lng]/devices/Construction.tsx` (one is a comment), 1 shadow in `components/search/pagefind.css`, 2 `focus:shadow-[0_0_0_3px_rgba(0,217,255,0.1)]` classes in `components/ui/Input.tsx:32` and `components/ui/SearchBar.tsx:39`). Default: the ban covers hex literals only; the 8 plugin tints move with the category colors (task 7.2) and the other 6 lines stay as shadows and borders. Alternative: ban them too, add a counter R and an allowlist entry per file, and give each a token.

## Not checked

- No `next build`, no dev server, no Lighthouse and no unit test run (spec only). The staging check is one screenshot of `/en/` in dark appearance at 1280x800.
- The logo gradient values come from sampling pixels of `public/logo.webp`; they are close to, not necessarily equal to, the designer's source values.
- Contrast ratios are computed from hex values (WCAG 2.1 formula). Colors with opacity (`/60`, `/50`, `/10`) in the current code were not computed; the new tokens avoid opacity on text.
- The 787, 346, 134 and 139 counts use the commands above. A tool that parses Tailwind class names could count differently (the issue says 832, 123 and 135; the hex count here is 134 with `-I`, 121 outside `globals.css`).
- The Pagefind widget, the Home Assistant badge image and the documentation markdown styles were not inspected for their own colors beyond `components/search/pagefind.css`.
- Which pages use the dark `surface` color today was not mapped page by page.
- The estimate "9 steps" and the order depend on the owner's answers and on when #212, #213, #215 and #229 land.
