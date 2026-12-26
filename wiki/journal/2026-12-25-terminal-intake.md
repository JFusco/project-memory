---
topics: [architecture]
plans: [2026-12-25-pause-terminal-lesson-intake-independently-of-retention-c1db036510.md]
issue: 'https://github.com/jfusco/project-memory/issues/495'
issues: ['https://github.com/jfusco/project-memory/issues/495']
---

# Retire terminal writers without deleting their drafts

A terminal intake pause now rotates the connection generation while leaving the writer stamp in place. The [pause tests](../../tests/unit/projects/terminal-pause.test.ts) cover queued delivery, delayed confirmation, review, inventory recall and destructive withdrawal. A separate [retention check](../../tests/unit/lessons/inbox/retention.test.ts) verifies current recipient and publication evidence at reservation and commit. It has no external endpoint.

The [coordinated recovery test](../../tests/unit/store/rehearsal/intake-recovery.test.ts) checks pending and saved content after an unrelated writer change and restart. A restored copy cannot grant access. The [predecessor check](../../tests/mac/roster-predecessor.mjs) exercises refusal of the new records by a writer-only version 1 reader.
