---
topics: [architecture]
plans: [2026-12-25-retain-private-lesson-reports-under-one-confirmed-selection-c193bd668c.md]
issue: 'https://github.com/jfusco/project-memory/issues/500'
issues: ['https://github.com/jfusco/project-memory/issues/500']
---

# Save private reports under a confirmed selection

The [group tests](../../tests/unit/projects/retention-selection.test.ts) exercise a held member, a narrower confirmation, repeated approval, revocation and rollback. The [recovery test](../../tests/unit/store/rehearsal/retention-recovery.test.ts) preserves prior approvals and pending work across a coordinated restore. The [signed predecessor test](../../tests/mac/roster-predecessor.mjs) checks that a reader with intake support refuses both pending and active groups.

[First reports](../../tests/unit/lessons/inbox/first-report.test.ts) use existing inbox transitions and store the origin in the transaction that saves the card. [Admission tests](../../tests/unit/lessons/inbox/report.test.ts) cover private fields, pending and edited copies, dismissal and capacity. Desktop admission, preview, staging and review now use the same [card validation](../../server/lessons/inbox/submission-card.ts) formerly in Desktop staging. The existing review-first submission and the internal report share the [dismissal check](../../server/lessons/inbox/dismiss.ts). No client can request retention through the existing tools.

## Reuse record

Adapted the retry and changed-content inputs from [Engram's observation save tests, lines 12–81](https://github.com/Gentleman-Programming/engram/blob/1d0a41d66a0c74658fb677c8064f1891cb1d7e12/internal/store/observation_save_operation_test.go#L12-L81) under the [MIT license](../../THIRD_PARTY_NOTICES.md). The [TypeScript tests](../../tests/unit/lessons/inbox/report-replay.test.ts) and [child writer](../../tests/unit/lessons/inbox/report-replay-writer.ts) exercise simultaneous submissions and loss of a committed reply. Project Memory uses the scoped content key across writers. A new wording receives independent validation. No client operation ID, replay result or additional ledger is needed. The Go toolchain was unavailable, so the upstream tests were inspected only. The local checks run the adapted cases against disposable Project Memory stores.
