---
topics: [private-memory]
plans: [2026-12-19-bind-each-chat-once-and-protect-automatic-updates-e717cfd8a3.md]
issue: 'https://github.com/jfusco/project-memory/issues/70'
issues: ['https://github.com/jfusco/project-memory/issues/70']
---

# Bind one task and limit autosaves

The approved primary chooses once. Starting fresh persists no task until its first committed update. A continuation binds before reading one checkpoint. Autosave uses the observed version and a single-use receipt. Topic closure rejects queued requests and the same chat cannot bind again after reconnect.

Synthetic chats covered the one-task negative control in both directions, competition, edits, rollback, authorization loss, recovery and viewer exclusion. They establish service behavior only. Live client intent and first-answer use remain unverified.
