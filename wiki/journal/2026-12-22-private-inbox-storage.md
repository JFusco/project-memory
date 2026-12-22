---
topics: [architecture, lessons]
plans: [2026-12-22-private-lesson-inbox-storage-and-lifecycle-ee6638f3a5.md]
issue: 'https://github.com/jfusco/project-memory/issues/319'
issues: ['https://github.com/jfusco/project-memory/issues/319']
---

# Store draft lessons for private review

Review drafts have separate permissions so an agent can suggest a fix without receiving saved tasks. The first accepted proposal and the initial writer approvals share a transaction with the optional layout upgrade. Keeping the inbox in the saved folder makes withdrawal atomic across pending suggestions and private saves.

[Transaction tests](../../tests/unit/store/inbox-transactions.test.ts) cover contention and failed commits. [Isolation tests](../../tests/unit/lessons/inbox/isolation.test.ts) check existing readers. [Dismissal tests](../../tests/unit/lessons/inbox/dismiss.test.ts) exercise multiple writers and checkouts. Client connections and activation remain separate work.
