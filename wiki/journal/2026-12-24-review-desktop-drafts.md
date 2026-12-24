---
topics: [architecture, lessons]
plans: [2026-12-24-review-unassigned-desktop-drafts-on-this-mac-684700ce60.md]
issue: 'https://github.com/jfusco/project-memory/issues/347'
issues: ['https://github.com/jfusco/project-memory/issues/347']
---

# Review Desktop drafts in the Mac app

A person can [open an unassigned draft](../topics/lessons.md#review-a-desktop-draft) before choosing a project. The app confirms the destination and wording together. The [decision](../../server/agents/desktop-review.ts) holds no database lock while the person edits. The [transaction](../../server/store/lesson-transaction.ts) keeps the saved lesson and the retirement of the draft together.

The [signed Mac exercise](../../tests/mac/UnassignedCheck.swift) covers selection and private editing. [Decision tests](../../tests/unit/agents/desktop-decision.test.ts) cover competing editors and lost replies. [Recovery tests](../../tests/unit/store/lesson-recovery.test.ts) exercise interruption before and after commit. Client registration and live delivery require separate checks.
