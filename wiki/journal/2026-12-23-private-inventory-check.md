---
date: 2026-12-23
topics: [architecture, lessons]
plans: [2026-12-23-check-saved-test-file-selection-independently-30eb1a521e.md]
issue: 'https://github.com/jfusco/project-memory/issues/332'
issues: ['https://github.com/jfusco/project-memory/issues/332']
---

# Separate a search comparison from a verified change

[Issue 332](https://github.com/JFusco/project-memory/issues/332) adds an optional check for missing test files. An accurate recursive search can correct a count even when the test script never changed. Only a matching failure in the parent and a pass over the same tracked paths on the saved revision establish a repair.

The [reader](../topics/architecture.md#inspect-private-lessons) rechecks permissions and the [saved association](../topics/lessons.md#check-test-file-selection) on open. [Disposable checks](../../tests/unit/agents/mac-measurement.test.ts) exercise both results and the loss of permission between inspection and display.
