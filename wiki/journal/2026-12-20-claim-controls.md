---
date: 2026-12-20
topics: [private-memory]
plans: [2026-12-20-check-claim-denials-precisely-9a9dc56327.md]
issue: 'https://github.com/jfusco/project-memory/issues/158'
issues: ['https://github.com/jfusco/project-memory/issues/158']
---
# Check claim denials precisely

The [claim tests](../../tests/unit/handoffs/claim.test.ts) check the task, checkout, unconfigured project and configured project separately. They also check the winning claim, generic public refusal and persisted state. Replacing a missing checkpoint refusal with an unrelated error in a disposable copy passed the old test and failed the revised check.

[Issue 158](https://github.com/JFusco/project-memory/issues/158) · [Topic](../topics/private-memory.md)
