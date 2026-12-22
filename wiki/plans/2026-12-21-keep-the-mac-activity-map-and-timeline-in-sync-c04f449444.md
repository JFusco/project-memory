---
status: "implemented"
executed: true
evidence: ["JFusco/project-memory#295 · Mac activity filters and search checks"]
source_tool: "codex"
source: "JFusco/project-memory#295"
topics: ["architecture"]
digest: "c04f4494444a8bc739f214731a7a03000bec0b63740aa442ef576531cd59b22c"
---

# Keep the Mac activity map and timeline in sync

## Scope

The number on a client badge belongs to one task in one worktree. The timeline should open at exactly that selection. Keep the existing engine, project-wide counts and read permissions.

## Steps

1. Preserve worktree, task and client when opening a badge. Keep the selection visible when opening a record, going back or changing pages.
2. Identify daily totals as covering all clients for the selected task.
3. Keep the existing results if someone enters only punctuation. Explain how to repair the search next to the field. Keep the existing engine validation for a real request.
4. Correct the Brain viewer guide and distinguish reviewed handoffs from activity.
5. Check identically named tasks on two worktrees, another task and another client. Confirm counts, search, keyboard entry, clearing, error handling, paging and scope with isolated data in unit tests and the Mac window.
