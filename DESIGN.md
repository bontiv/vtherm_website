---
name: Versatile Thermostat website
description: Visual system of the community website of Versatile Thermostat (VTherm), read from app/globals.css and components/ui.
colors:
  action: "#306BE5"
  on-action: "#FFFFFF"
  action-hover: "#2757C7"
  action-pressed: "#17305C"
  header: "#3EB0F2"
  link: "#2757C7"
  heat-text: "#AD4C0B"
  foreground: "#1E293B"
  foreground-dark: "#F0F6FC"
  background: "#FFFFFF"
  background-dark: "#0D1117"
  surface-dark: "#131A26"
  info: "#1E40AF"
  info-bg: "#EFF6FF"
  warning: "#92400E"
  warning-bg: "#FFFBEB"
typography:
  h1:
    fontFamily: "brand font (app/fonts.ts), ui-sans-serif, system-ui, sans-serif"
    fontSize: "36px (48px from md)"
    fontWeight: 600
  h2:
    fontSize: "24px (30px from md)"
    fontWeight: 600
  h3:
    fontSize: "20px"
    fontWeight: 600
  heading-sm:
    fontSize: "16px"
    fontWeight: 600
  body:
    fontSize: "16px"
rounded:
  button: "9999px"
  note: "12px"
  section: "16px"
  compact: "8px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.button}"
  callout-info:
    backgroundColor: "{colors.info-bg}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.note}"
  callout-warning:
    backgroundColor: "{colors.warning-bg}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.note}"
---

# Design System: Versatile Thermostat website

This file records the decisions of the OpenSpec change `unify-visual-system` (issue #212). The tokens above are the ones in `app/globals.css`; if they differ, the CSS wins. The brand, users and tone are in `PRODUCT.md`. No creative direction (north star, mood) is recorded here: the owner has not stated one.

## Overview

One scale, one button and one callout for the whole site. A page does not pick its own sizes, weights or tints: it uses the global headings, `Button` and `Callout`. The guard test `tests/design/visual-system.test.ts` fails a pull request that breaks this.

## Colors

Colors are roles, not palette names. Components use the role tokens (`text-foreground`, `text-foreground-muted`, `bg-surface`, `border-border`, `bg-info-bg`, `text-warning`, `bg-action`), and the palette test `tests/design/palette.test.ts` rejects new hard-coded colors outside its allow-list. Brand blue (`action`, `chrome-600`) is the primary action with white text (4.82:1). Heat orange is for heating accents only; `heat-700` is the orange for text on light backgrounds. Dark mode has its own value for each role (page `#0D1117`, panels `#131A26`).

## Typography

Headings are styled once in `app/globals.css`: `h1` 36 px (48 px from `md`), `h2` 24 px (30 px), `h3` 20 px, all semibold, color `heading` (= `foreground`). `heading-sm` (16 px) is the one small role for card, panel and note titles; it sets the size only. There is no `h4`. A heading never carries a `text-*`, `font-*` or `leading-*` utility. Markdown documentation (`.markdown-body`, GitHub style from a CDN) keeps its own headings.

## Components

- **Button** (`components/ui/Button.tsx`): variants `primary` (flat brand blue, white text) and `secondary` (outline); sizes `sm`, `md`, `lg`; pill shape for calls to action; no gradient and no hover scale; 44 px minimum height on coarse pointers; with `href` it renders a link, without it a `<button type="button">`. Never put a `Button` inside a link.
- **Callout** (`components/ui/Callout.tsx`): `tone` is `info` or `warning`; `size` is `note` (`rounded-xl`, `p-5`, icon and short text), `section` (`rounded-2xl`, `p-6 md:p-8`, titled block with lists) or `compact` (`rounded-lg`, `p-3`, `text-sm`, the debugger notes). It takes no color prop. A `note` or `compact` callout has an icon with `aria-hidden`; a `section` callout has none, its heading says what it is. `role="alert"` is only for content that appears after load (`HacsDownloadAlert`). The two warm tints (amber and orange) are one `warning` tone.
- **CtaSection** is a call-to-action block, not a callout.

## Do's and Don'ts

- Do use `Button` and `Callout` instead of writing a tinted box or a filled `<button>`.
- Do use `heading-sm` for a small title.
- Don't add a size, weight or color utility to a heading.
- Don't add a hard-coded hex or palette color; add a role token and its dark value instead.
- `/stats/` is a non-localized maintenance page (French only, `noindex`, `app/(nolang)/stats/`). It may reuse the tokens but is not part of the site shell.
