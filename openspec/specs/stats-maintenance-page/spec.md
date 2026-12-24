# stats-maintenance-page Specification

## Purpose

Keep /stats/ a non-localized maintenance page outside the site shell.

## Requirements

### Requirement: Stats page is a non-localized maintenance page
`/stats/` SHALL stay at `app/(nolang)/stats/`, in French only, with the `noindex` robots meta. It SHALL NOT be moved to `app/[lng]/stats/`, SHALL NOT redirect to a language path and SHALL NOT be translated. It is a maintenance page for the maintainer, so it MAY reuse the theme, tokens and structure of the site but is not required to have the site shell (sidebar, header, footer, language links, search).

#### Scenario: Route and language
- **WHEN** the source tree and the build output are read
- **THEN** the page lives in `app/(nolang)/stats/`, no `app/[lng]/stats/` exists, and `out/stats/index.html` exists without a redirect to a language path

#### Scenario: Not indexed
- **WHEN** `out/stats/index.html` is read
- **THEN** it contains the `noindex` robots meta

#### Scenario: Shared code untouched
- **WHEN** `/stats/` needs a translation hook
- **THEN** `useT` (`app/i18n/client.ts`) is not modified to make `/stats/` work

### Requirement: Stats data path is unchanged
The client SHALL keep fetching `/stats/ha_stats.json`, and `public/llms.txt` SHALL keep linking `/stats/`.

#### Scenario: Live figures still load
- **WHEN** `/stats/` is opened on a deployed build
- **THEN** the request to `/stats/ha_stats.json` returns 200 and the live figures replace the build-time fallback
