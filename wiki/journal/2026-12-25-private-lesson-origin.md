---
topics: [lessons, architecture]
plans: [2026-12-25-preserve-private-lesson-origin-separately-from-evidence-cc8555782c.md]
issue: 'https://github.com/jfusco/project-memory/issues/468'
issues: ['https://github.com/jfusco/project-memory/issues/468']
---

# Distinguish who saved a lesson from who checked it

A saved report can describe a useful check without proving that a fix worked. The native panel separates the origin from independent evidence. A receipt follows one private report until Forget. The [recovery rehearsal](../../tests/unit/store/rehearsal/origin-recovery.test.ts) checks restored receipts and exact repeat suppression. The [private wording checks](../../tests/unit/lessons/inbox/private-text.test.ts) cover harmless descriptions, sensitive values and the stricter rules outside the inbox. No client automatically retains a report in this change.
