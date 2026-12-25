---
topics: [architecture]
plans: [2026-12-25-rehearse-one-consistent-recovery-generation-0be3cff702.md]
issue: 'https://github.com/jfusco/project-memory/issues/463'
issues: ['https://github.com/jfusco/project-memory/issues/463']
---

# Compare restored records before reconciling access

A project database, Desktop queue and approval roster can each be intact but describe different points in time. The store rehearsal reserves them together and uses disposable copies to exercise interruption, expiry and permission checks. It compares the original records before any reconciliation because removing a stale writer can also remove pending drafts. The layout tests cover the 35 currently accepted catalogs. No production storage format or client setup changes.
