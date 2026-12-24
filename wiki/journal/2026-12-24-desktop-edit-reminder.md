---
topics: [automatic, architecture, lessons]
plans: [2026-12-24-remind-an-opted-in-desktop-chat-after-an-edit-c23712f325.md]
issue: 'https://github.com/jfusco/project-memory/issues/374'
issues: ['https://github.com/jfusco/project-memory/issues/374']
---

# A reminder in the current Desktop turn

A project instruction can be missed during a repair. The [optional reminder](../topics/automatic.md#optional-desktop-draft-reminder) directs attention back to the rule after an edit. It has no authority to submit or save a lesson.

[Generated command tests](../../tests/unit/agents/codex/reminder-settings.test.ts) cover a Desktop launch without inherited settings. [Concurrent edit tests](../../tests/unit/agents/codex/draft-reminder.test.ts) and [transaction tests](../../tests/unit/agents/codex/reminder-transaction.test.ts) separate the activity record from the reminder. A real composer trial is still needed to observe model selection.
