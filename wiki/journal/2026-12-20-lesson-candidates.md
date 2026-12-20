---
topics: [private-memory]
plans: [2026-12-20-retain-private-lesson-candidates-d986c05003.md]
issue: 'https://github.com/jfusco/project-memory/issues/124'
issues: ['https://github.com/jfusco/project-memory/issues/124']
---

# Retain private lesson candidates

A [private lesson candidate](../../docs/lessons.md) references one current save in a separately opted-in project. The store checks the writer, consent period and revision and removes candidates on source edits, deletion or withdrawal. Synthetic checks cover supported layouts, expiration, capacity, rollback and retries. No client or recall path was enabled.
