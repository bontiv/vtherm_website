---
inclusion: always
---

# Specs: use OpenSpec, not Kiro specs

This repository uses OpenSpec for specs and change proposals. Kiro loads `.kiro/steering/`. Custom Kiro agents load it only if their resources include `file://.kiro/steering/**/*.md`. Other tools do not read this file.

## When someone asks for a spec

This covers a spec, a requirements/design/tasks document, a feature proposal or a change plan. Use the OpenSpec skills from `.agents/skills/`:

- `openspec-propose`: propose a change (proposal, design, specs, tasks).
- `openspec-explore`: think an idea through first.
- `openspec-apply-change`: implement the tasks of a change.
- `openspec-update-change`: revise the artifacts of a change.
- `openspec-sync-specs`: merge delta specs into `openspec/specs/`.
- `openspec-archive-change`: archive a finished change.

Write under `openspec/changes/<name>/`. Do not use Kiro's native spec workflow. Do not create `.kiro/specs/`.

Run `openspec validate <name> --strict` on a change before you publish it (`<name>` is the folder name under `openspec/changes/`). Run `openspec validate --all --strict` to check every change. Always pass a name or `--all`: the bare command fails in a non-interactive shell.

## When no spec is needed

A small change that is exact and testable (a typo, a one-line bug fix) needs no spec. Make the change directly.
