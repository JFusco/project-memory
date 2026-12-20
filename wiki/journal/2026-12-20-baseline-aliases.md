---
date: 2026-12-20
topics: [private-memory]
plans: [2026-12-20-retire-unused-baseline-aliases-a0ec5050f2.md]
issue: 'https://github.com/jfusco/project-memory/issues/154'
issues: ['https://github.com/jfusco/project-memory/issues/154']
---
# Retire unused baseline aliases

The private package has no public type entry. Approval, review and read operations use the functions and section list from [the baseline note module](../../server/baseline/note.ts) directly. No current consumer used either type alias. The [approval checks](../../tests/unit/baseline/approval.test.ts) exercise the retained contract.

[Issue 154](https://github.com/JFusco/project-memory/issues/154) · [Topic](../topics/private-memory.md)
