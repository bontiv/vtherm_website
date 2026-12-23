---
inclusion: fileMatch
fileMatchPattern: ["devicesdb/devices.json", "pluginsdb/plugins.json"]
---

# Sort the data files before publishing a pull request

This rule applies to every Kiro agent that publishes work on this repository. Kiro loads it when `devicesdb/devices.json` or `pluginsdb/plugins.json` is in context. These are the only two files the sort commands rewrite.

## When it applies

| The change touches | Run |
| --- | --- |
| `devicesdb/devices.json` | `npm run sort-devices` |
| `pluginsdb/plugins.json` | `npm run sort-plugins` |

Check with:

```sh
git fetch origin latest
git diff --name-only origin/latest...HEAD -- devicesdb/devices.json pluginsdb/plugins.json
```

If the list is empty, the rule does not apply. It also applies to a later fix commit pushed to an existing pull request.

## What to do

Do these steps BEFORE `git push` for a pull request, `gh pr create` and `gh pr ready`.

1. Always run the matching sort command, even when you think the order is already right. Never edit the order by hand.
2. Commit the result in the same pull request.
3. Say in the PR body that the sort was run, with the command.
4. If the sort changes entries your change did not touch, do not hide it. Keep the sort result in its own commit and list those entries in the PR body.

## Limits

`fileMatch` loads this rule only when a matching file is in context. It does not run the sort for you. Only Kiro agents load `.kiro/steering/`, so other tools and human contributors must run the command themselves.
