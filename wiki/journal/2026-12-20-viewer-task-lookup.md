---
date: 2026-12-20
topics: [private-memory]
plans: [2026-12-20-separate-selected-task-lookup-a6122d4906.md]
issue: 'https://github.com/jfusco/project-memory/issues/149'
issues: ['https://github.com/jfusco/project-memory/issues/149']
---
# Separate selected task lookup

The [viewer](../../server/viewer/request.ts) checks project access before selecting a task. [Task lookup](../../server/viewer/selected-task.ts) still allows a missing checkout to show history with a changed revision or forget a record. A claim needs a current checkout. The [boundary tests](../../tests/unit/viewer/selected-task.test.ts) also exercise a different repository at the same path.

[Issue 149](https://github.com/JFusco/project-memory/issues/149) · [Topic](../topics/private-memory.md)
