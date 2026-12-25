---
topics: [architecture]
plans: [2026-12-24-recover-private-progress-drafts-1f9ee95468.md]
issue: 'https://github.com/jfusco/project-memory/issues/411'
issues: ['https://github.com/jfusco/project-memory/issues/411']
---
# Recover a proposed handoff without interrupting the chat

[Issue 411](https://github.com/JFusco/project-memory/issues/411) keeps an automatic replacement in private storage while leaving the approved instructions current. The [Ask checks](../../tests/unit/agents/ask/drafts.test.ts) cover reopening, exact review, competing proposals and withdrawal. The [storage checks](../../tests/unit/sessions/pending.test.ts) exercise filtering, bounded capacity, expiry and removal. The optional layout requires compatible engines until the last draft is removed.
