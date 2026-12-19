---
status: "implemented"
executed: true
evidence: ["tests/unit/handoffs/resume.test.ts", "tests/unit/handoffs/save.test.ts", "tests/unit/store/selection.test.ts"]
source_tool: "codex"
source: "First-message plan, current-handoff"
topics: ["private-memory"]
digest: "e37f744c3c892a56ca0355f683117febdee96ed06a24ef7db2e4d852b9d1e7d5"
---

# Select a current checkpoint per task

Keep one version and nullable checkpoint reference per worktree and task. Leave ordinary history independent. Read a single scoped checkpoint without claiming it. Warn on interruption and uncertain checkout state.

Save only against the observed version. Use the existing filtered writer in the same transaction and suppress identical content on the same revision. Test contention, invalid references, rollback and format compatibility. Keep the operations internal pending mutation and adapter work.
