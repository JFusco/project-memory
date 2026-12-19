---
topics: [private-memory]
plans: [2026-12-19-select-a-current-checkpoint-per-task-e37f744c3c.md]
issue: 'https://github.com/jfusco/project-memory/issues/51'
issues: ['https://github.com/jfusco/project-memory/issues/51']
---

# Keep a single selected handoff

History ordering cannot tell a reader which checkpoint should carry over. A version 3 store adds a reference and a counter for each worktree and task. The first internal save adds this metadata inside the checkpoint transaction. Normal enablement and reads of version 1 stores leave their format unchanged.

[Resume tests](../../tests/unit/handoffs/resume.test.ts) cover read-only behavior and inaccessible selections. [Save tests](../../tests/unit/handoffs/save.test.ts) exercise two concurrent writers, repeated content and rollback. The [layout checks](../../tests/unit/store/selection.test.ts) reject a reset marker and incomplete extensions.

Keep older writers away from extended stores. No CLI or MCP route selects or saves a current handoff in this increment. Correction, claim and forget need to advance the same version before those routes open.
