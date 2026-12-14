---
issue: 'https://github.com/jfusco/project-memory/issues/36'
issues: ['https://github.com/jfusco/project-memory/issues/36']
topics: [private-memory]
plans: [2026-12-13-provide-private-project-activity-and-baseline-review-07863edca3.md]
---
# Explore retained project memory

The [companion](../../server/viewer/explorer.ts) groups retained records by worktree, task and agent. The graph pages whole tasks so a shared task keeps all its participants. Record totals span the project. Lifetime skip counts have a separate denominator.

[Review](../../docs/baseline.md#review-in-the-paired-viewer) requires explicit selection and confirmation. A version check and the existing approval guard protect against stale decisions. Normal reads omit withheld text. [Synthetic tests](../../tests/unit/baseline/review.test.ts) cover changed sources and filtered evidence.
