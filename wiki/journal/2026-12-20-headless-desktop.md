---
topics: [private-memory]
plans: [2026-12-20-reject-headless-desktop-selections-3b57a87f6f.md]
issue: 'https://github.com/jfusco/project-memory/issues/107'
issues: ['https://github.com/jfusco/project-memory/issues/107']
---

# Reject headless desktop selections

An execution mode cannot identify a serving provider. The [recipient check](../../server/projects/recipient.ts) now rejects `headless` in either desktop field before a title lookup. Existing matching grants remain revocable.

The [reply tests](../../tests/unit/agents/cursor/matching.test.ts) cover both fields and the [grant tests](../../tests/unit/projects/grants.test.ts) cover creation, use and withdrawal. The [desktop verification requirements](../topics/private-memory.md#desktop-discovery-callbacks) still apply to fixed selections.
