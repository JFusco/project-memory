---
issue: 'https://github.com/jfusco/project-memory/issues/14'
issues: ['https://github.com/jfusco/project-memory/issues/14']
topics: [private-memory]
plans: [2026-12-13-retain-safe-topics-from-longer-prompts-9a9ffda35c.md]
---
# Retain safe topics from longer prompts

A short ceiling dropped useful topics whenever a prompt included a long plan. The [collector](../../docs/automatic.md) now checks all supported input before sampling approved terms. Context labels describe mentions only. Sensitive endings reject the whole summary.

The daily counters preserve no exact length or rejected text. Missing days from older versions cannot be reconstructed. [Boundary tests](../../tests/unit/capture/activity.test.ts) cover isolation, upgrades and expiry.
