---
topics: [architecture]
plans: [2026-12-24-guard-handoffs-eb9271761e.md]
issue: 'https://github.com/jfusco/project-memory/issues/407'
issues: ['https://github.com/jfusco/project-memory/issues/407']
---
# Keep the approved task current

[Issue 407](https://github.com/JFusco/project-memory/issues/407) distinguishes an up-to-date writer from an approved correction. A changed automatic proposal keeps the current version and returns a fresh receipt for further work. The [replacement regression](../../tests/unit/sessions/replacement.test.ts) checks omission, contradiction, replay, deliberate removal and a competing writer. A proposal cannot refresh a stale checkpoint for lesson evaluation.
