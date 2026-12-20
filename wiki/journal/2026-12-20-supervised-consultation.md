---
topics: [lessons, architecture]
plans: [2026-12-20-measure-consultation-during-a-supervised-chat-03f3f6344b.md]
issue: 'https://github.com/jfusco/project-memory/issues/194'
issues: ['https://github.com/jfusco/project-memory/issues/194']
---

# Measure a lookup during a supervised chat

[Issue 194](https://github.com/JFusco/project-memory/issues/194) adds a host adapter that starts observation when an eligible task actually has a checkpoint. This removes the need for a person to decide when to start counting. The host still has to identify the end of the work while the connection is live.

The [shared task instructions](../topics/first-message.md) cover meaningful design decisions without file edits. The lesson guidance includes first discoveries and read-only lookups on saved tasks. These instructions confer no access.

The [contract tests](../../tests/unit/agents/consultation.test.ts) cover new and resumed tasks, missed and empty lookups, repeat calls and withdrawal. The [operating procedure](../topics/lessons.md#supervised-cli-pilot) explains what the counters can establish. No client configuration, chat data or pilot results ship with this change.
