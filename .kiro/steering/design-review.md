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
2. Run `detect` with the pinned launcher: `.kiro/skills/impeccable/scripts/impeccable detect --json <tsx paths>`. If the launcher is not installed, use `npx impeccable@4.13.20 detect --json <tsx paths>`. Never use an unpinned `npx impeccable`. Exit 2 means findings. Exit 1 means the target was not scanned: report it, never call it clean.
3. Fix every P0 and P1 finding and every `detect` finding. If a fix is out of scope, do not fix it and list it in the PR body.
4. Add an `Impeccable review` section to the PR body with: the commands run, the targets, a result summary, what was fixed, and what was left and why.
5. If the skill is not installed in this checkout (for example the branch was created before it was merged), write that in the `Impeccable review` section. Do not skip it silently.
6. If `PRODUCT.md` is missing at the repository root, still run `detect` and any command the skill accepts. Never run `init`. Write in the `Impeccable review` section what could not run.
7. Never run `live` mode against a deployed site. Never enable the Impeccable design hook. Do not commit the `.impeccable/` output.
