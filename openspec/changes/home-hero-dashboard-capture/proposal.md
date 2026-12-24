# Proposal

## Purpose

Show the real VTherm Dashboard overview in the hero of the home page, and a thermostat configuration card in the VTherm Dashboard section, as the owner asked, and make the `home-first-viewport` spec say so.

## Why

Owner request (bontiv, 2026-12-25): the hero image `/img/vtherm-hero-<lng>.png`, a 372x136 crop of the Thermostats card, "is not representative". The owner asked to use `assets/screenshots/en/dashboard.png` of `bontiv/vtherm_dashboard` in the hero, and `assets/screenshots/en/thermostat.png` for the image of the VTherm Dashboard section. This answers Open Question 1 of the archived change `home-first-viewport` (which image the hero shows; its default was a crop).

The main spec `home-first-viewport` still describes the hero image as a crop drawn at about 1:1 ("file width between 1.5 and 2 times its rendered CSS width", "smallest text at least 10 CSS px"). A full 1440x900 capture drawn in a half-width column cannot meet those two rules, so the requirement changes.

## What Changes

- The hero image is the full 1440x900 `dashboard.png` capture of the page language (`en`, `fr`, `de`), saved as `public/img/vtherm-hero-<lng>.png`. It is fluid in its column (no 372 px cap), keeps `width`/`height` for the reserved space, `loading="eager"` and `fetchPriority="high"`.
- The VTherm Dashboard section image is the 1440x900 `thermostat.png` capture of the page language, saved as `public/img/vtherm-dashboard-<lng>.png`.
- `hero.alt` and `dashboard.alt` describe the new images in the three languages.
- The legibility scenario of the requirement "Product image in the first viewport on desktop" now asks for the whole capture, uncropped, drawn at the width of its column, instead of a 1:1 crop.

## Capabilities

### Modified Capabilities

- `home-first-viewport`: the hero image is the uncropped Dashboard overview capture.

## Impact

- `app/[lng]/page.tsx`, `public/img/vtherm-hero-*.png`, `public/img/vtherm-dashboard-*.png`, `public/locales/*/home.json`, `tests/home/hero-image.test.ts`.
- Overlaps with the open change `home-reduce-panels` (task 5.1 edits the Dashboard section markup, not its image).
