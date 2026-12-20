---
topics: [private-memory]
plans: [2026-12-20-review-one-handoff-locally-2155d51ca5.md]
issue: 'https://github.com/jfusco/project-memory/issues/113'
issues: ['https://github.com/jfusco/project-memory/issues/113']
---

# Review one handoff locally

A separate manual task name could not update the handoff selected by another approved client. [Local review](../../server/sessions/operator.ts) now uses the same choices and version checks while reserving a separate local session. No chat receives a permission or a copy of the note.

The [round trip](../../tests/unit/sessions/operator.test.ts) covers continuation and separate new work. The [approval tests](../../tests/unit/sessions/operator-approval.test.ts) cover conflicts, revocation and the first approved save. The [local contract](../../docs/task-discovery.md) is independent of a desktop interface.
