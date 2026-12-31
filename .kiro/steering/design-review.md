---
inclusion: fileMatch
fileMatchPattern: "**/*.tsx"
---

# Design review before publishing a pull request

This rule applies to every Kiro agent that publishes work on this repository. Kiro loads it when a `*.tsx` file is in context.

## When it applies

The change touches at least one `*.tsx` file. Check with:

```sh
git fetch origin latest
git diff --name-only origin/latest...HEAD -- '*.tsx'
```

If the list is empty, the rule does not apply. The rule also applies to a later fix commit pushed to an existing pull request.

## What to do

Do these steps BEFORE `git push` for a pull request, `gh pr create` and `gh pr ready`.

1. Run the Impeccable skill (`impeccable`) on the touched `*.tsx` files. Use narrow targets, not the whole site. Run at least `critique` and `audit`, and run `detect` on the touched `*.tsx` paths only. Invoke the skill with `/impeccable critique <target>` in Kiro and Claude, and `$impeccable` in Codex.
2. Run `detect` twice, on the source and on the rendered pages.
   - On the touched `*.tsx` files, with the pinned launcher: `.kiro/skills/impeccable/scripts/impeccable detect --json <tsx paths>`. If the launcher is not installed, use `npx impeccable@4.13.20 detect --json <tsx paths>`. Never use an unpinned `npx impeccable`. This is a text-pattern scan only: it never sees contrast, tiny text, line length or layout, so `[]` is not evidence that the design is fine. Exit 2 means findings. Exit 1 means the target was not scanned: report it, never call it clean.
   - On the rendered pages, whenever a `*.tsx` file changes (mandatory): start the site (`GITHUB_TOKEN=$(gh auth token) npm run dev -- -p 3100`, never print the token) or use a staging URL, then run `npm run design:detect -- --base <http://localhost:3100 or staging URL> --baseline https://staging.versatile-thermostat.org`. Add the pages your PR touches to `scripts/impeccable-pages.json`. Each finding is labelled `new` or `already on baseline`. Pages that are not in the list, the debugger notes (they need a loaded log) and dark mode are not covered: say so.
3. Fix every P0 and P1 finding, every file-mode `detect` finding and every `new` finding of the rendered run. If a fix is out of scope, do not fix it and list it in the PR body.
4. Add an `Impeccable review` section to the PR body with: the commands run, the targets, a result summary, what was fixed, and what was left and why. Quote BOTH results: the file-mode `detect` output and the table of the rendered run. Each `new` finding is fixed or listed with the reason.
5. If the skill is not installed in this checkout (for example the branch was created before it was merged), write that in the `Impeccable review` section. Do not skip it silently.
6. If `PRODUCT.md` is missing at the repository root, still run `detect` and any command the skill accepts. Never run `init`. Write in the `Impeccable review` section what could not run.
7. Never run `live` mode against a deployed site. Never enable the Impeccable design hook. Do not commit the `.impeccable/` output.
