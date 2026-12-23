---
inclusion: always
---

# Design review before publishing a pull request

This rule applies to every AI agent (Kiro, Claude, Codex, and the owner's assistants) that publishes work on this repository.

## When it applies

Check the paths changed against `origin/latest` (`git diff --name-only origin/latest...HEAD`).

| Changed path | Rule applies |
|---|---|
| `app/**` (pages, layouts, `globals.css`, `*.css`, icons) | yes |
| `components/**` | yes |
| `public/img/**`, `public/press/**`, any image or font in `public/` | yes |
| `public/locales/**` (copy shown on pages) | yes |
| `postcss.config.mjs`, Tailwind or CSS config | yes |
| `next.config.ts`, only if the change affects `images` or fonts | yes |
| `lib/**`, `scripts/**`, `devicesdb/**`, `pluginsdb/**`, `tests/**`, `.github/**`, `*.md`, `package*.json`, other config | no |

If at least one changed path is "yes", follow the steps below. A change with only "no" paths is exempt.

## What to do

Do these steps BEFORE `git push` for a pull request, `gh pr create` and `gh pr ready`.

1. Run the Impeccable skill (`impeccable`) on the touched pages or components. Use narrow targets, not the whole site. Run at least `critique` and `audit`, and run `npx impeccable detect <changed paths>`.
2. Fix every P0 and P1 finding and every `detect` finding. If a fix is out of scope, do not fix it and list it in the PR body.
3. Add an `Impeccable review` section to the PR body with: the commands run, the targets, a result summary, what was fixed, and what was left and why.
4. If the skill is not installed in this checkout (for example the branch was created before it was merged), write that in the `Impeccable review` section. Do not skip it silently.
5. The commands need `PRODUCT.md` at the repository root. If it is missing, write that in the `Impeccable review` section. Do not run `init` unattended.
6. Never run `live` mode against a deployed site. Never enable the Impeccable design hook.
