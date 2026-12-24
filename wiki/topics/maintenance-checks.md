# Maintenance checks

## Count committed test files

Follow the [task and lesson rules](../../AGENTS.md#when-project-memory-offers-task-tools)
first. This procedure works without a memory connection.

1. Resolve the requested revision to a commit. Read its `scripts.test` in
   [package.json](../../package.json) with `git show <revision>:package.json`.
   Use the directory and filename pattern declared at that revision.
2. For `tests/unit/**/*.test.ts`, run
   `git ls-tree -r -z --name-only <revision> -- tests/unit` from the
   repository root. Split the output on NUL bytes and count paths ending
   in `.test.ts` at every depth, including the top level and nested suites.
3. Report the commit and fresh file count. Do not reuse an earlier total,
   count working-tree files or substitute the number of test cases.

## Move or retire code

- Separate mechanical moves and required path fixes from behavioral changes. Check runtime paths, child processes, commands, hooks, imports, viewer operations, build scripts and tests before removing an apparently unused file. Keep the old-to-new path mapping in the PR.
- For a removed test, name the regression it caught and the surviving check, or cite the decision retiring that behavior. Protect distinct boundaries and failure paths even if their messages look alike. Assert the intended refusal and confirm a matching allowed case. Keep uncertain coverage until its replacement is demonstrated.
- Keep project guides in `wiki/`. Link from the README and keep setup examples, consumers and checks in sync when moving a guide. Keep historical decisions and executed plans traceable. Use the existing wiki and Graphify workflows and preserve their managed sections.
- Keep experiments in isolated temporary directories. Record their purpose and owner. Keep only the minimum sanitized evidence needed to reproduce a failure or justify a decision. Verify replacement links before retiring screenshots, logs and trial outputs.

Before removing any worktree, follow the [cleanup safeguards](../../AGENTS.md#moving-or-retiring-code).

## Shared code map

GitHub publishes the six shared Graphify files through a checked pull request.
Keep local previews isolated so ordinary Git operations leave the map clean.
See the [Graphify skill](../../.agents/skills/graphify/SKILL.md) and the
[publishing decision](../journal/2026-12-24-graphify-publishing.md).
