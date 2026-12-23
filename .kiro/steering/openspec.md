---
inclusion: always
---

# Specs: use OpenSpec, not Kiro specs

This repository uses OpenSpec for specs and change proposals. Only Kiro agents load `.kiro/steering/`. Other tools do not read this file.

## When someone asks for a spec

This covers a spec, a requirements/design/tasks document, a feature proposal or a change plan. Use the OpenSpec skills from `.agents/skills/`:

- `openspec-propose`: propose a change (proposal, design, specs, tasks).
- `openspec-explore`: think an idea through first.
- `openspec-apply-change`: implement the tasks of a change.
- `openspec-update-change`: revise the artifacts of a change.
- `openspec-sync-specs`: merge delta specs into `openspec/specs/`.
- `openspec-archive-change`: archive a finished change.

Write under `openspec/changes/<name>/`. Do not use Kiro's native spec workflow. Do not create `.kiro/specs/`.

Run `openspec validate --strict` on a change before you publish it.

## When no spec is needed

A small change that is exact and testable (a typo, a one-line bug fix) needs no spec. Make the change directly.
