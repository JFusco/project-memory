---
topics: [architecture, lessons]
plans: [2026-12-23-confirm-a-private-lesson-on-this-mac-9438fc7bad.md]
issue: 'https://github.com/jfusco/project-memory/issues/340'
issues: ['https://github.com/jfusco/project-memory/issues/340']
---

# Confirm a private lesson on this Mac

A shared host can have several open projects. The [internal review](../../server/agents/unassigned-review.ts) binds the decision to one checkout, store and learning period. The [decision tests](../../tests/unit/agents/unassigned-reservation.test.ts) cover cancellation, a changed revision and duplicate wording. The [rollback test](../../tests/unit/lessons/inbox/confirm.test.ts) checks that a failed final approval leaves the original layout and writer permissions intact. This change adds no client command or screen.
