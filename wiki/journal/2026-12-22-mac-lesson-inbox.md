---
topics: [architecture, lessons]
plans: [2026-12-22-review-and-save-private-lesson-suggestions-on-mac-59c75a0344.md, 2026-12-22-review-private-drafts-inside-project-memory-for-mac-fe68409e55.md]
issue: 'https://github.com/jfusco/project-memory/issues/322'
issues: ['https://github.com/jfusco/project-memory/issues/322']
---

# Review private suggestions in the Mac app

A suggestion needs an explicit local decision before it becomes a private save. [Lessons](../topics/lessons.md#private-review-inbox) separates that choice from checking evidence on a task report. The [native application](../topics/architecture.md#inspect-private-lessons) owns the selected checkout and the editor. Only a displayed card can be opened from the page.

The revised plan replaces the original separate review window with a native editor inside the dashboard. The page can request a card by its position. Only the running Mac app can respond to the private engine challenge with a choice. The signed test dashboard exercises that same protocol on disposable data.

[Operator tests](../../tests/unit/agents/mac-review.test.ts) cover delayed decisions, corrections and changed selections. [Store tests](../../tests/unit/store/inbox-transactions.test.ts) cover contention and rollback. The [Mac probe](../../tests/mac/window.mjs) uses disposable projects. Person-operated checks and deployed capture require separate evidence. No live producer or new permission ships with this change.
