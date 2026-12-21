---
topics: [architecture]
plans: [2026-12-21-inspect-activity-and-install-project-memory-4e899e7c3e.md]
issue: 'https://github.com/jfusco/project-memory/issues/252'
issues: ['https://github.com/jfusco/project-memory/issues/252']
---

# Inspect project activity on the Mac

The [window](../../scripts/mac/dashboard/Web/activity.js) shows the worktree, task and clients for retained events. [Timeline filters](../../scripts/mac/dashboard/Web/filters.js) limit record selection. The [native bridge](../../scripts/mac/dashboard/Native/Activity.swift) checks requests before reading the selected source. Opening the app never starts a recording.

The [installer](../../scripts/mac/InstallDashboard.swift) keeps its ownership record separate from both databases. [Temporary installation checks](../../tests/mac/InstallCheck.swift) cover refusal and recovery. The [window checks](../../tests/mac/window.mjs) use synthetic records and selections. Verify the exact signed build and both launch paths on the target Mac before delivery.
