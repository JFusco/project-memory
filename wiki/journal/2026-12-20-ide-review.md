---
topics: [private-memory]
plans: [2026-12-20-review-handoffs-from-a-local-ide-ab864d61f5.md]
issue: 'https://github.com/jfusco/project-memory/issues/117'
issues: ['https://github.com/jfusco/project-memory/issues/117']
---

# Review handoffs from a local IDE

The [IDE workflow](../../docs/ask-me.md) uses the [local operator](../../server/sessions/operator.ts) for a separate selection on open and save. A desktop skill requests the panel and can propose an update on standard input. The user chooses whether to paste a reviewed handoff and whether to save the filtered replacement. A changed selection or version requires a new review. Shared tool connections still lack a private automatic return path.

The [disposable demo](../../scripts/mac/demo.mjs) generates only a new fixture. The synthetic checks cover cancellation, a single existing task, conflicting updates and isolated storage. Keep the demo separate from client installation and real projects.
