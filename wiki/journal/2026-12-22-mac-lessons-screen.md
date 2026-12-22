---
topics: [architecture]
plans: [2026-12-22-inspect-private-lessons-in-the-mac-app-379f7e52c5.md]
issue: 'https://github.com/JFusco/project-memory/issues/301'
---

# Inspect private lessons in the Mac app

The [Lessons screen](../../scripts/mac/dashboard/Web/lessons.js) shows the reported problem, fix and check separately from independent proof, commit match and retained approvals. [Native validation](../../scripts/mac/dashboard/Native/Lessons.swift) rejects unexpected fields. The [rendering tests](../../tests/unit/viewer/mac-lessons.test.ts) check hostile text and missing or withheld reports. The [window test](../../tests/mac/NavigationCheck.swift) exercises both themes with disposable data.
